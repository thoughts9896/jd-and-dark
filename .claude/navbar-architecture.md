# Navbar — Full Architecture Report

> **Files covered:** `Navbar.jsx` · `Navbar.css` · `MainLayout.jsx`
> **Last analysed:** 2026-02-22

---

## 1. Visibility & Route Control (`MainLayout.jsx`)

Before the Navbar even renders, `MainLayout.jsx` decides if it should exist at all.

```js
const hideNavbarRoutes = ['/book', '/book/details', '/session', '/payment', '/login'];
const isCarDetailPage = location.pathname.startsWith('/car/');
const shouldHideNavbar = isCarDetailPage || hideNavbarRoutes.includes(location.pathname);
```

The Navbar is **completely removed from the DOM** (not just hidden) on booking, session,
payment, login, and car detail pages. This is a hard unmount — the component, its scroll
listener, and all observers are fully destroyed on those routes.

---

## 2. State Variables — The Control Room

The Navbar has **5 pieces of state** that drive everything:

| State | Type | Default | Controls |
|:---|:---|:---|:---|
| `textTheme` | `'light'` / `'dark'` | `'light'` | Nav text/icon colour |
| `isHero` | boolean | `true` | Full-width vs. pill shape |
| `isGlass` | boolean | `false` | Liquid glass layers on/off |
| `windowWidth` | number | `window.innerWidth` | Desktop vs. mobile layout |
| `mobileMenuOpen` | boolean | `false` | "More" drawer on mobile |

Plus **2 refs** that bypass React state entirely for performance:

| Ref | Stores |
|:---|:---|
| `heroHeightRef` | Cached `offsetHeight` of the `#home` element — read once on mount/resize, never inside scroll handler |
| `navRef` | Direct DOM reference to the nav element for writing CSS custom properties |

---

## 3. The Pill Transformation — Step by Step

The shape change is driven by **one `useEffect`** that attaches a passive scroll listener
and gates every state update behind `requestAnimationFrame`:

```js
const handleNavigation = () => {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    rafId = null;
    // ... state updates
  });
};
window.addEventListener('scroll', handleNavigation, { passive: true });
```

### On the Home page (`/`)

```js
const isPill    = scrollY > heroHeightRef.current * 0.2;    // 20% of hero height
const hasReachedNext = scrollY > heroHeightRef.current - 100; // near hero bottom

setIsHero(!isPill);
setIsGlass(hasReachedNext);
```

| Scroll Position | `isHero` | `isGlass` | Visual Result |
|:---|:---|:---|:---|
| 0 px (top) | `true` | `false` | Full-width solid dark bar |
| > 20% of hero height | `false` | `false` | Pill shape, still solid dark background |
| > hero height − 100 px | `false` | `true` | Pill shape + liquid glass activated |

### On any other page

```js
const isPill = scrollY > 20;
setIsHero(!isPill);
setIsGlass(isPill);
```

Any scroll over 20 px instantly converts to pill **and** activates glass simultaneously.

---

## 4. How the Shape Changes — Framer Motion Springs

The shape, position, and width are animated by Framer Motion's `animate` prop:

```jsx
animate={!isMobileView ? {
  top:          isHero ? 0  : 18,
  borderRadius: isHero ? 0  : 50,
  width:        isHero ? '100vw' : 'min(90vw, 1100px)',
} : {}}
```

Each property runs its own **independent spring**:

| Property | Stiffness | Damping | Feel |
|:---|:---|:---|:---|
| `top` | 280 | 28 | Snappy with a soft settle |
| `borderRadius` | 260 | 24 | Slightly more bounce |
| `width` | 240 | 26 | Smoothest, widest sweep |

The three springs run in parallel and settle at slightly different times, giving an organic
"squishing" feel rather than a mechanical slide. On mobile (`< 642 px`), `animate={}` is
empty and `transition={{ duration: 0 }}` — no physics, no jitter.

---

## 5. The Liquid Glass Effect — Three Layered Divs

When `isGlass` is `true`, three absolutely-positioned divs appear inside the nav:

```jsx
{isGlass && (
  <>
    <div className="liquidGlass-effect" />   // Layer 1: backdrop blur + parallax
    <div className="liquidGlass-tint" />     // Layer 2: gradient diffusion
    <div className="liquidGlass-shine" />    // Layer 3: edge refraction
  </>
)}
```

| Layer | CSS Technique | Visual Effect |
|:---|:---|:---|
| `liquidGlass-effect` | `backdrop-filter: blur()` + `translateY(--glass-shift)` | Blurs content behind the nav |
| `liquidGlass-tint` | `linear-gradient` top-left bright → bottom-right dim | Simulates curved glass diffusing light |
| `liquidGlass-shine` | Five layered `inset box-shadow` | Bright top edge + dark bottom edge = refraction illusion |

### Glass Depth — Real-time CSS Custom Properties

Blur depth and parallax shift are written directly to the DOM via the `navRef`, bypassing
React re-renders entirely:

```js
const progress = Math.min(1, Math.max(0, (scrollY - (heroHeight - 100)) / 300));
navRef.current.style.setProperty('--glass-blur',  `${(14 + progress * 6).toFixed(1)}px`);
navRef.current.style.setProperty('--glass-shift', `${(progress * 2).toFixed(2)}px`);
```

| `progress` value | `--glass-blur` | `--glass-shift` | Result |
|:---|:---|:---|:---|
| 0.0 (just entered pill zone) | 14 px | 0 px | Light frosted blur |
| 0.5 (mid-scroll) | 17 px | 1 px | Moderate blur, subtle parallax |
| 1.0 (fully past hero) | 20 px | 2 px | Maximum blur + parallax shift |

### Theme-Aware Tint

When `textTheme` is `'dark'` (white-background sections like About Us), the tint gradient
flips from white to smoky-dark so the glass reads correctly against any background.

---

## 6. Text Theme — IntersectionObserver

Text colour is **not handled in the scroll listener**. It runs on a separate
`IntersectionObserver`, entirely off the scroll thread:

```js
const observer = new IntersectionObserver((entries) => {
  const intersecting = entries
    .filter(e => e.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

  if (intersecting.length > 0) {
    const brightness = intersecting[0].target.getAttribute('data-content-brightness');
    setTextTheme(brightness === 'light' ? 'dark' : 'light');
  }
}, { threshold: 0.4 }); // fires when section is 40% visible
```

Every section in `HomePage.jsx` carries a `data-content-brightness` attribute. The most-
visible intersecting section at any moment wins and sets the theme.

| Section | `data-content-brightness` | Nav text becomes |
|:---|:---|:---|
| Hero (`#home`) | `dark` | White |
| Services | `dark` | White |
| Our Work | `light` | Black |
| About Us | `light` | Black |
| Contact | `light` | Black |

On non-home routes the observer is skipped and theme is set once via simple conditionals:
- `/book`, `/session`, `/payment`, `/car/*` → `'light'` (white text)
- All other routes → `'dark'` (black text)

---

## 7. Brand Logo — Animated Unmount

The "Vintage Car" brand text **only exists in hero state** on desktop:

```jsx
<AnimatePresence>
  {!isMobileView && isHero && (
    <motion.div
      key="brand"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
    >
      Vintage Car
    </motion.div>
  )}
</AnimatePresence>
```

When the nav collapses to a pill, the brand slides out to the left and fades.
The nav links then switch from `justify-content: space-between` to `justify-content: center`
to fill the space symmetrically.

The brand is also hidden via CSS below 1054 px regardless of scroll state:
```css
@media (max-width: 1054px) { .nav-brand { display: none; } }
```

---

## 8. Desktop Icon ↔ Text Toggle

At `< 1200 px` in morphed (pill) state, nav labels switch from text to Lucide icons:

```js
const showIcon = morphed && windowWidth < 1200;
```

Swapping uses `AnimatePresence mode="wait"` so the old element fades/scales out before
the new one animates in. A tooltip with the label appears on hover (hidden on tablets
via `display: none`).

---

## 9. Mobile Architecture (`< 642px`) — Bottom Tab Bar

Below 642 px the navbar moves from **top to bottom** of the screen and becomes a
rounded tab bar:

```css
.nav.nav-mobile-bottom {
  top: auto !important;
  bottom: 20px !important;
  width: 90vw !important;
  border-radius: 30px !important;
  transition: none !important;   /* prevents jitter */
}
```

Key differences from the desktop nav:

- All Framer Motion layout animations are disabled (`animate={}`, `layout={false}`)
- Only **3 primary items** visible: Home · Our Work · Book Online (icons only)
- A **hamburger / close toggle** opens a drawer above the bar showing the remaining items
- The drawer uses `AnimatePresence` with `y: 20 → 0` slide-up entry/exit
- The drawer closes automatically on every route change:
  ```js
  useEffect(() => { setMobileMenuOpen(false); }, [location.pathname]);
  ```

### Mobile Item Split

```js
const mobilePrimaryIds = ['home', 'past_work', 'book'];
const mobilePrimaryItems = NAV_ITEMS.filter(item => mobilePrimaryIds.includes(item.id));
const mobileMoreItems   = NAV_ITEMS.filter(item => !mobilePrimaryIds.includes(item.id));
```

`mobilePrimaryItems` go in the fixed bar. `mobileMoreItems` go in the drawer.

---

## 10. Navigation — `goToSection` Logic

```js
const goToSection = (sectionId) => {
  if (location.pathname === '/') {
    // Already on home — smooth scroll via Lenis
    window.__lenis.scrollTo(el, { offset: -80, duration: 1.4 });
  } else {
    // On another page — navigate to /#sectionId
    navigate('/#' + sectionId);
  }
};
```

- **On Home**: Uses Lenis for smooth inertial scrolling with a −80 px offset to
  account for the navbar height.
- **Off Home**: React Router navigation pushes `/#sectionId`. `HomePage.jsx` picks up
  the hash in its own `useEffect` on `location` and triggers the scroll there.

`BOOK ONLINE` always navigates to `/book` (a full route). `LOG IN` navigates to `/login`.

---

## 11. CSS Breakpoint Summary

| Breakpoint | Behaviour |
|:---|:---|
| `> 1200px` | Larger padding, larger text, more breathing room |
| `1021px – 1199px` | Normal desktop layout, slightly tighter |
| `651px – 1199px` | Pill max-width capped at `min(80vw, 800px)` |
| `≤ 1054px` | Brand logo hidden via CSS |
| `≤ 1020px` | Tablet: tighter padding, tooltips hidden |
| `≤ 900px` | Further padding reduction |
| `≤ 768px` | Minimum height reduced, smaller buttons |
| `< 642px` | **Full bottom tab bar mode** — position, layout, transitions all overridden |

---

## 12. Full State Machine Diagram

```
Page Load (route = /)
        │
        ▼
  isHero=true
  Full-width · Solid dark · Brand visible · Text labels
        │
        │  scroll > 20% of hero height
        ▼
  isHero=false
  Pill shape · Solid dark · Brand fades out · Links centred
        │
        │  scroll > hero height − 100px
        ▼
  isGlass=true
  Pill shape · Liquid glass · Blur ramps 14px → 20px · Parallax shift
        │
        │  User navigates to /book, /session, /payment, /car/:id, /login
        ▼
  Navbar UNMOUNTED entirely (MainLayout decision)
```

---

## 13. Performance Choices Summary

| Concern | Solution |
|:---|:---|
| Scroll handler causing layout thrashing | `heroHeightRef` caches height — no `offsetHeight` reads inside scroll loop |
| Scroll handler firing every pixel | Gated behind `requestAnimationFrame` |
| Text colour causing scroll jitter | Moved to `IntersectionObserver`, runs off scroll thread |
| Glass blur writing to DOM every frame | CSS custom property via `navRef.style.setProperty` — no React re-render |
| Mobile layout transitions causing jitter | `transition: none !important` on bottom bar, Framer Motion disabled |
| `background-color`, `box-shadow` transitions | Explicit property list, no `transition: all` |

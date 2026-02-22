# Smoothness & Flickering — Root Cause Report

> **Analysed:** 2026-02-22
> **Scope:** Page transitions, scroll behaviour, navbar animations, CSS compositing

---

## Summary

Nine distinct issues contribute to inconsistent smoothness, flickering during
transitions, and scroll-time jank. They fall into three categories:

| Category | Issue Count | Severity |
|:---|:---|:---|
| Page Transitions | 3 | 🔴 High — most visible to the user |
| Navbar / Glass | 3 | 🟡 Medium — intermittent flickers |
| CSS & Compositing | 3 | 🟠 Medium — cumulative drain on GPU budget |

---

## 🔴 1. White Flash Between Page Transitions

**File:** [App.css](file:///c:/garage/vintage-car-react/src/App.css#L46)

```css
.page-transition-wrapper {
  background-color: white;  /* ← This is the problem */
}
```

**What happens:** When navigating from any page, the **exiting** page fades to
`opacity: 0` while the **entering** page fades in at `opacity: 0`. For the
brief window (150–200ms) where both are near-transparent, the user sees the
wrapper's white `background-color` bleed through — a jarring white flash against
the dark theme.

**Fix:** Change `background-color` to match the site's dominant background:
```css
background-color: #0f0f0f;  /* matches the dark theme */
```

---

## 🔴 2. Exit Transition Uses 3D `rotateY` While Entry Uses Fade/Scale

**File:** [PageTransition.jsx](file:///c:/garage/vintage-car-react/src/components/PageTransition/PageTransition.jsx#L16-L51)

```js
// Home entry: smooth fade + subtle scale
initial: { opacity: 0, scale: 1.02, filter: 'blur(4px)' }

// ALL exits (including Home): aggressive 3D cube rotation
exit:    { opacity: 0, rotateY: -90, transformOrigin: 'right' }
```

**What happens:** The entry animation is a gentle cinematic reveal, but every
exit uses a heavy `rotateY: -90` 3D rotation. This creates:

1. **Visual mismatch** — the exit and entry don't feel related
2. **GPU spike** — 3D transforms with `perspective: 1200px` on both the container
   AND the wrapper (double perspective) cause the browser to create extra
   compositing layers
3. **Filter stacking** — `willChange: 'filter, transform, opacity'` promotes the
   wrapper to its own layer permanently, even when it's not animating

**Fix suggestion:** Unify exit to match the entry style, or at minimum remove
the `rotateY` from the Home exit and replace with a matching fade/scale.

---

## 🔴 3. Double `perspective` — Container AND Wrapper Both Set It

**Files:**
- [App.css:34](file:///c:/garage/vintage-car-react/src/App.css#L34) → `perspective: 1200px`
- [PageTransition.jsx:58](file:///c:/garage/vintage-car-react/src/components/PageTransition/PageTransition.jsx#L58) → `perspective: '1200px'` (inline)

Both the `.page-transition-container` and the `.page-transition-wrapper` inside
it define `perspective: 1200px`. This creates a **nested perspective context** —
the 3D rotation is perspective-corrected twice, doubling the GPU compositing
cost and producing a slightly distorted, "wobbling" look during the cube
transition.

**Fix:** Remove the inline `perspective` from `PageTransition.jsx` and keep only
the container-level one in `App.css`.

---

## 🟡 4. Glass Layers Mount/Unmount Instead of Toggling Visibility

**File:** [Navbar.jsx:265-271](file:///c:/garage/vintage-car-react/src/components/Navbar/Navbar.jsx#L265-L271)

```jsx
{isGlass && (
  <>
    <div className="liquidGlass-effect" />
    <div className="liquidGlass-tint" />
    <div className="liquidGlass-shine" />
  </>
)}
```

**What happens:** Every time `isGlass` flips, React **creates then mounts** three
new DOM nodes. This triggers:

1. Style recalculation for the newly inserted elements
2. A `backdrop-filter` paint on the very first frame (expensive)
3. Brief 1-frame flicker where the elements exist but haven't painted yet

**Fix suggestion:** Always render the three divs. Control visibility with
`opacity: 0 / 1` and `pointer-events: none`. This keeps the compositing layers
warm, and the GPU only needs to toggle opacity (a compositor-only operation):

```jsx
<div className="liquidGlass-effect" style={{ opacity: isGlass ? 1 : 0 }} />
```

---

## 🟡 5. Navbar Brand `layout` Prop Triggers Layout Recalculation

**File:** [Navbar.jsx:303](file:///c:/garage/vintage-car-react/src/components/Navbar/Navbar.jsx#L303)

```jsx
<motion.div key="brand" className="nav-brand" layout ...>
```

The brand text and the `nav-links` container both have Framer Motion's `layout`
prop. When the brand mounts/unmounts, `layout` measures the element's
`getBoundingClientRect()` on every animation frame to interpolate layout
properties — this is a **forced synchronous layout** (layout thrashing) that
runs alongside the width spring animation.

**Fix suggestion:** Remove `layout` from the brand and from `nav-links`. The
brand already has `AnimatePresence` handling its enter/exit, and the nav-links
centering can be handled purely via CSS `justify-content` changes.

---

## 🟡 6. Navbar Scroll Handler Fires Double `setState` Per Tick

**File:** [Navbar.jsx:142-200](file:///c:/garage/vintage-car-react/src/components/Navbar/Navbar.jsx#L142-L200)

Inside each `requestAnimationFrame` tick:
```js
setIsHero(!isPill);      // setState #1
setIsGlass(hasReachedNext); // setState #2
```

Each `setState` schedules a re-render. In React 18 these are automatically
batched within event handlers, but **within a `requestAnimationFrame` callback
they may not be batched** in all React versions, leading to two separate
re-renders per scroll frame. This doubles the work during fast scrolling on the
Home page.

> [!NOTE]
> React 18+ does batch `setState` calls inside rAF, but if the app uses
> `ReactDOM.render()` instead of `createRoot()`, batching is NOT automatic.
> **Check your `main.jsx` to confirm you're using `createRoot`.**

---

## 🟠 7. Permanent `willChange` on Page Transition Wrapper

**File:** [PageTransition.jsx:62](file:///c:/garage/vintage-car-react/src/components/PageTransition/PageTransition.jsx#L62)

```jsx
willChange: 'filter, transform, opacity'
```

This is set as an **inline style**, meaning it persists for the entire lifetime
of every page — not just during transitions. `willChange: filter` is
particularly expensive because it forces the browser to allocate a full
compositing layer and pre-rasterize the entire page at full resolution.

On a heavy page like `HomePage` with canvas, lazy images, and scroll reveals,
this single `willChange` declaration can:

- Double VRAM usage (backing store for the compositing layer)
- Cause micro-stutter during scroll (GPU can't evict the layer, memory pressure)
- Conflict with other `will-change` hints in child elements

**Fix:** Remove the inline `willChange` entirely. Framer Motion already promotes
elements to GPU layers during active animation via `transform: translateZ(0)`.

---

## 🟠 8. `transform-style: preserve-3d` on Every Page Wrapper

**File:** [App.css:52](file:///c:/garage/vintage-car-react/src/App.css#L52)

```css
.page-transition-wrapper {
  transform-style: preserve-3d;
}
```

This forces every child of the wrapper into a 3D rendering context. Any child
with `transform`, `opacity`, or `will-change` becomes its own 3D layer. On the
`HomePage`, this means the hero canvas, the overlay, service icons, car cards,
and the contact section are **all** promoted to separate 3D layers — a massive
GPU memory and compositing cost.

**Fix:** Only needed for the cube transition. Apply `preserve-3d` conditionally
during exit animation only, or remove it entirely if you switch to a non-3D
transition style.

---

## 🟠 9. `max-height` Transition in ServiceDetails (Layout Jank)

**File:** [ServiceDetails.css:41](file:///c:/garage/vintage-car-react/src/components/ServiceDetails/ServiceDetails.css#L41)

```css
transition: opacity 0.4s ease, max-height 0.4s ease;
```

Animating `max-height` triggers **layout recalculation on every frame** of the
transition. This is a non-compositor property — the browser must reflow the
entire document subtree below this element 60 times per second.

**Fix:** Use `transform: scaleY()` with `transform-origin: top` for
collapse/expand, or use `grid-template-rows: 0fr → 1fr` which is compositor-
friendly in modern browsers.

---

## Priority Fix Order

If addressing these in order of user-visible impact:

| Priority | Issue | Effort | Impact |
|:---|:---|:---|:---|
| 1 | White flash (`background-color: white`) | 1 line CSS | Eliminates the most noticeable flicker |
| 2 | Remove inline `willChange` from PageTransition | 1 line delete | Frees GPU memory on every page |
| 3 | Remove double `perspective` | 1 line delete | Fixes distorted 3D exit |
| 4 | Always-render glass layers (opacity toggle) | Small JSX + CSS | Removes navbar flicker |
| 5 | Remove `layout` from brand + nav-links | 2 prop deletes | Stops forced layout during morph |
| 6 | Unify exit transition style | Design decision | Smooths the page-leave feel |
| 7 | Remove `preserve-3d` from wrapper | Design decision | Reduces GPU layer count dramatically |
| 8 | Replace `max-height` animation | Small CSS refactor | Fixes jank in ServiceDetails expand |
| 9 | Verify `createRoot` batching | Quick check | Ensures scroll state is auto-batched |

# Navbar Responsiveness Adjustments

## Goal Description
Refine the Navbar's responsiveness based on specific user breakpoints.
1. Hide the "VINTAGE CAR" brand text on screens narrower than 1054px.
2. For the Pill-shaped navbar (non-hero state), between 651px and 1199px:
    - Increase spacing between icons.
    - Reduce the overall width of the navbar.

## User Review Required
None.

## Proposed Changes
### src/components/Navbar
#### [MODIFY] [Navbar.css](file:///c:/garage/vintage-car-react/src/components/Navbar/Navbar.css)
- Add `@media (max-width: 1054px)` block:
    - Set `.nav-brand` to `display: none`.
- Add `@media (max-width: 1199px) and (min-width: 651px)` block for `.nav.nav-morphed`:
    - Override `width` with `min(80vw, 800px) !important` (or similar comfortable width).
    - Increase `gap` in `.nav-links` to `1rem` or `1.5rem`.

## Verification Plan
### Manual Verification
- Resize browser window.
- Verify "VINTAGE CAR" disappears below 1054px.
- Scroll down to trigger pill navbar.
- Resize between 651px and 1199px.
- Verify navbar width is reduced and icons are more spaced out.

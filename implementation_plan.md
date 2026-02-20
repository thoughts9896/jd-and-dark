# Implementation Plan - Responsibility and Performance Fixes

## Feature Objective
Improve responsiveness and performance by adjusting animation offsets on small screens, removing expensive CSS properties, and fixing layout issues related to `100vw`.

## Affected Systems
- **Frontend Hooks**: `src/hooks/useScrollReveal.js`
- **Frontend Components**: `src/components/CarCard/CarCard.jsx`
- **Frontend Styles**: `src/pages/HomePage/HomePage.css`, `src/App.css`

## Task Breakdown

### 1. Update `useScrollReveal.js`
- Add `const isNarrowViewport = window.innerWidth <= 1240;`
- Update `fadeLeft` and `fadeRight` variants to use `0` offset if `isNarrowViewport` is true.

### 2. Update `CarCard.jsx`
- Replace `window.innerWidth < 642 ? 0 : scatter.x` with `window.innerWidth <= 1240 ? 0 : scatter.x`.

### 3. Update `HomePage.css`
- Replace `width: 100vw` or `max-width: 100vw` with `100%` where applicable.
- Remove `content-visibility: auto;` and `contain-intrinsic-size` from `.services`, `.past_work`, `.about-us`, and `.scene`.
- Add `overflow-x: hidden` to `.cars_collection` and `.cont-dtls`.

### 4. Update `App.css`
- Modify `.page-transition-container` and `.page-transition-wrapper`:
  - `overflow-x: clip;`
  - `overflow-y: visible;`

## Risk Assessment
- **Medium Screens**: Screens between 642px and 1240px will see animated elements moving from 0 instead of 60px. This is safer for narrow viewports to avoid horizontal scrollbars.
- **Performance**: Removing `content-visibility` is generally safer for layout stability, though it might increase initial paint time for very large pages.

## Rollback Strategy
- Revert the commits if layout regressions occur.

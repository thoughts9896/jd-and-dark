# Implementation Plan - Navbar Label Change

## Feature Objective
Update the "LOG OUT" label in the navbar to "LOG IN" to reflect the login functionality correctly.

## Affected Systems
- **Frontend Components**: `src/components/Navbar/Navbar.jsx`

## Task Breakdown

### 1. Update `NAV_ITEMS`
- Change the `label` of the `logout` item from `'LOG OUT'` to `'LOG IN'`.
- Update the `icon` to `LogIn` from `lucide-react` for better visual consistency.

### 2. Update Import
- Import `LogIn` instead of `LogOut` from `lucide-react`.

### 3. Update Item `id` (Optional but recommended for consistency)
- Change the `id` from `logout` to `login` and update the handler to match.

## Risk Assessment
- **Breaking Nav Logic**: The `handleNavClick` relies on the `id`. I will ensure the `id` change is reflected in the handler or keep the `id` if there's no immediate logic change needed beyond the label.

## Rollback Strategy
- Revert changes to `Navbar.jsx`.

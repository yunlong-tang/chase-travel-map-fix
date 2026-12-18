# Changelog

## 2.2.0 - 2026-12-18

- Stop the Google Maps readiness retry once the API is available.
- Replace ongoing layout polling with ResizeObserver, MutationObserver, requestAnimationFrame and scroll/resize listeners.

## 2.1.0

- Wait for a visible map container before mounting the lock toggle.
- Remove the toggle when the map disappears, and reset the lock when the map container changes.

## 2.0.0

- Narrow the fix to `panTo()` after confirming it causes recentering in the live hotel map.
- Use the map instance's `getDiv()` to position the toggle.

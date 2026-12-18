# Chase Travel Map Fix

A lightweight Tampermonkey userscript that prevents the Chase Travel hotel map from unexpectedly panning back to its original location.

## Features

- Map Lock toggle positioned over the visible map.
- Targets only Google Maps `panTo()`; leaves other map methods unchanged.
- Detects the map container via Google Maps `getDiv()` rather than page-specific selectors.
- Uses ResizeObserver, MutationObserver and requestAnimationFrame for layout updates; the startup retry stops once Google Maps is ready.
- No external dependencies, account-data collection, or network requests.

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. [Install the latest released userscript](https://github.com/yunlong-tang/chase-travel-map-fix/releases/latest/download/chase-travel-map-fix.user.js) (available after the first successful release) and confirm installation in Tampermonkey. Alternatively, copy the [source file](./chase-travel-map-fix.user.js) into a new userscript manually.
3. Refresh [Chase Travel](https://travelsecure.chase.com/) and open a hotel map.
4. If Chrome requires it, enable **Allow User Scripts** in the extension settings.

## Usage

When the map becomes visible and makes its first `panTo()` call, the Map Lock button appears at its top-left corner. Click **Map Lock: OFF** to enable protection; click again to disable it.

Map Lock is OFF by default and resets when the map container changes or is removed. Turn it off before changing destinations or whenever you want a hotel marker or other control to reposition the map.

## How it works

The script wraps `google.maps.Map.prototype.panTo`. When unlocked, the original method is called normally; when locked, calls to that method are suppressed. The wrapper also captures the live map container for the overlay.

The initial Google Maps API retry is stopped once the method has been patched. Resize and mutation observers plus scroll and resize events handle the button's position thereafter.

## Limitations

- The lock blocks all programmatic `panTo()` calls while enabled, including intentional positioning.
- The overlay requires a `panTo()` call with a connected map container before it can appear.
- The startup retry continues if the Google Maps API never becomes available on a matched page.
- Chase may update its implementation at any time. The target-method fix was confirmed in a live Console test, but the complete observer-based version should be retested on the site before public release.

## Releases and distribution

Push a change to the userscript on `main` with a new `@version` (for example, `2.3.0`). The [release workflow](./.github/workflows/release.yml) validates JavaScript syntax, creates a matching GitHub tag and release, generates release notes, and attaches the userscript. It skips existing versions; bump the version number for every release. It can also be triggered manually from the Actions tab.

[GitHub Releases](https://github.com/yunlong-tang/chase-travel-map-fix/releases) hosts released versions. To distribute through [Greasy Fork](https://greasyfork.org/en), publish the initial script and configure its synchronization settings. A public raw file URL is available for webhook-based synchronization; a versioned release asset can also be used as a manual download source. Greasy Fork synchronization must be configured separately and is not performed by the GitHub workflow.

## License

[MIT](./LICENSE)

Unofficial independent project; not affiliated with Chase or Google.

# Chase Travel Map Fix

A lightweight Tampermonkey userscript that prevents the Chase Travel hotel map from unexpectedly panning back to its original location.

## Features

- Map Lock toggle positioned over the visible map.
- Targets only Google Maps `panTo()`; leaves other map methods unchanged.
- Detects the map container via Google Maps `getDiv()` rather than page-specific selectors.
- Uses ResizeObserver, MutationObserver and requestAnimationFrame for layout updates; the startup retry stops once Google Maps is ready.
- No external dependencies, account-data collection, or network requests.

## Installation (private development repository)

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open [chase-travel-map-fix.user.js](./chase-travel-map-fix.user.js) in this repository and copy the complete source.
3. In Tampermonkey, create a new script, paste the source, and save.
4. Refresh [Chase Travel](https://travelsecure.chase.com/) and open a hotel map.
5. If Chrome requires it, enable **Allow User Scripts** in the extension settings.

The repository is private, so unauthenticated GitHub Raw installation and auto-updates are not provided.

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

## Distribution

Development happens in this private GitHub repository. For public distribution, publish the contents of the userscript file on [Greasy Fork](https://greasyfork.org/en). Users may then discover it via [Userscript.Zone](https://www.userscript.zone/). Private GitHub URLs are not used for automatic updates; the distribution platform can provide its own public update URLs after publishing.

## License

[MIT](./LICENSE)

Unofficial independent project; not affiliated with Chase or Google.

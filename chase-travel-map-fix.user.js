// ==UserScript==
// @name         Chase Travel Map Fix
// @namespace    chase-travel-map-fix
// @version      2.2.0
// @description  Prevent unwanted map recentering on Chase Travel.
// @match        https://travelsecure.chase.com/*
// @run-at       document-idle
// @grant        none
// @license      MIT
// ==/UserScript==

(() => {
    'use strict';

    const BUTTON_ID = 'chase-map-fix';

    if (document.getElementById(BUTTON_ID)) return;

    let enabled = false;
    let installed = false;
    let mapContainer = null;
    let animationFrame = null;

    // Create the toggle button without mounting it.
    const button = document.createElement('button');

    button.id = BUTTON_ID;
    button.type = 'button';
    button.title = 'Toggle automatic map recentering protection';

    Object.assign(button.style, {
        position: 'fixed',
        zIndex: '2147483647',
        color: '#ffffff',
        border: 'none',
        borderRadius: '8px',
        padding: '10px 14px',
        font: '600 13px system-ui, sans-serif',
        cursor: 'pointer',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
    });

    function render() {
        button.textContent = enabled
            ? 'Map Lock: ON'
            : 'Map Lock: OFF';

        button.style.background = enabled
            ? '#15803d'
            : '#334155';

        button.setAttribute('aria-pressed', String(enabled));
    }

    // Coalesce layout updates into one animation frame.
    function scheduleUpdate() {
        if (animationFrame !== null) return;

        animationFrame = requestAnimationFrame(() => {
            animationFrame = null;
            updateButton();
        });
    }

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    const mutationObserver = new MutationObserver(scheduleUpdate);

    function detachMap() {
        resizeObserver.disconnect();
        mutationObserver.disconnect();

        button.remove();
        mapContainer = null;
        enabled = false;
    }

    // Mount and position the button only when the map is visible.
    function updateButton() {
        if (!mapContainer?.isConnected) {
            detachMap();
            return;
        }

        const rect = mapContainer.getBoundingClientRect();

        const visible =
            rect.width > 0 &&
            rect.height > 0 &&
            rect.bottom > 0 &&
            rect.right > 0 &&
            rect.top < window.innerHeight &&
            rect.left < window.innerWidth &&
            getComputedStyle(mapContainer).visibility !== 'hidden';

        if (!visible) {
            button.remove();
            return;
        }

        button.style.top =
            `${Math.max(0, rect.top) + 12}px`;

        button.style.left =
            `${Math.max(0, rect.left) + 12}px`;

        if (!button.isConnected) {
            render();
            document.body.appendChild(button);
        }
    }

    // Observe the map and its ancestors.
    function attachMap(container) {
        if (container === mapContainer) return;

        detachMap();

        mapContainer = container;

        resizeObserver.observe(container);

        let node = container;

        while (node && node !== document) {
            const options = { childList: true };

            if (node.nodeType === Node.ELEMENT_NODE) {
                options.attributes = true;
                options.attributeFilter = [
                    'class',
                    'style',
                    'hidden'
                ];
            }

            mutationObserver.observe(node, options);

            // Also support containers inside Shadow DOM.
            node = node.parentNode ||
                (node instanceof ShadowRoot ? node.host : null);
        }

        render();
        scheduleUpdate();
    }

    // Override only panTo().
    function install() {
        if (installed) return true;

        const proto = window.google?.maps?.Map?.prototype;

        if (!proto || typeof proto.panTo !== 'function') {
            return false;
        }

        const original = proto.panTo;

        proto.panTo = function (...args) {
            try {
                const container = this.getDiv?.();

                if (container?.isConnected) {
                    attachMap(container);
                    scheduleUpdate();
                }
            } catch (_) {}

            if (enabled) return;

            return original.apply(this, args);
        };

        installed = true;
        return true;
    }

    button.addEventListener('click', () => {
        enabled = !enabled;
        render();
    });

    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('scroll', scheduleUpdate, true);

    // Retry only until Google Maps is available.
    if (!install()) {
        const timer = setInterval(() => {
            if (install()) {
                clearInterval(timer);
            }
        }, 500);
    }

})();

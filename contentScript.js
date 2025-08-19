// More precise hiding: find placementTracking elements and only hide when they indicate an ad
(function() {
  const placementSelector = '[data-testid="placementTracking"]';
  const containerSelector = 'div.css-175oi2r';
  let enabled = true; // default until storage resolved

  function isLikelyAd(el) {
    if (!el) return false;
    try {
      const text = (el.textContent || '').toLowerCase();
      if (text.includes('promoted') || text.includes('sponsored')) return true;
      const aria = (el.getAttribute && (el.getAttribute('aria-label') || '')).toLowerCase();
      if (aria.includes('promoted') || aria.includes('sponsored')) return true;
    } catch (e) {
      // ignore
    }
    return false;
  }

  function hideForPlacement(placementEl) {
    if (!enabled) return;
    try {
      if (!isLikelyAd(placementEl)) return;
      const container = placementEl.closest(containerSelector);
      if (container) container.style.display = 'none';
    } catch (e) {
      // ignore
    }
  }

  // New: hide when a span contains exactly "Ad" (case-insensitive) and is inside a tweet/article container
  function hideForAdSpan(spanEl) {
    if (!enabled || !spanEl) return;
    try {
      const text = (spanEl.textContent || '').trim().toLowerCase();
      if (text !== 'ad') return;
      // Only act when the span is inside a known container/article
      const container = spanEl.closest('article') || spanEl.closest('[role="article"]') || spanEl.closest(containerSelector);
      if (container) container.style.display = 'none';
    } catch (e) {
      // ignore
    }
  }

  function scanRoot(root = document) {
    if (!enabled) return;
    const placements = root.querySelectorAll(placementSelector);
    placements.forEach(p => hideForPlacement(p));
    // Also scan for explicit 'Ad' spans
    try {
      const adSpans = root.querySelectorAll('span');
      adSpans.forEach(s => {
        if (s && s.textContent && s.textContent.trim().toLowerCase() === 'ad') hideForAdSpan(s);
      });
    } catch (e) {}
  }

  // Initial pass
  scanRoot(document);

  // Observe for dynamically added placement elements
  const observer = new MutationObserver(mutations => {
    if (!enabled) return;
    for (const m of mutations) {
      if (m.type === 'childList' && m.addedNodes.length) {
        m.addedNodes.forEach(n => {
          if (n.nodeType !== 1) return;
          // If the added node itself is a placement or contains placements
          if (n.matches && n.matches(placementSelector)) hideForPlacement(n);
          if (n.querySelectorAll) {
            const found = n.querySelectorAll(placementSelector);
            found.forEach(f => hideForPlacement(f));
            // Also check for ad spans within the added subtree
            const adSpans = n.querySelectorAll && n.querySelectorAll('span');
            if (adSpans && adSpans.length) {
              adSpans.forEach(s => {
                if (s && s.textContent && s.textContent.trim().toLowerCase() === 'ad') hideForAdSpan(s);
              });
            }
          }
          // If the added node itself is a span that says 'Ad'
          if (n.tagName === 'SPAN' && n.textContent && n.textContent.trim().toLowerCase() === 'ad') {
            hideForAdSpan(n);
          }
        });
      }
      if (m.type === 'characterData' && m.target) {
        // Text node changed; check parent for 'Ad'
        const parent = m.target.parentElement;
        if (parent && parent.tagName === 'SPAN' && parent.textContent && parent.textContent.trim().toLowerCase() === 'ad') {
          hideForAdSpan(parent);
        }
      }
      if (m.type === 'attributes' && m.target) {
        const t = m.target;
        if (t.matches && t.matches(placementSelector)) hideForPlacement(t);
      }
    }
  });

  observer.observe(document.documentElement || document, {
    childList: true,
    subtree: true,
    attributes: true,
    characterData: true,
    attributeFilter: ['data-testid', 'aria-label', 'class']
  });

  // Initialize enabled state from storage (if available)
  if (chrome && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get({ hideEnabled: true }, (items) => {
      enabled = !!items.hideEnabled;
      if (enabled) scanRoot(document);
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.hideEnabled) {
        enabled = !!changes.hideEnabled.newValue;
        if (enabled) scanRoot(document);
      }
    });
  } else {
    // No storage API available, run immediately
    scanRoot(document);
  }
})();

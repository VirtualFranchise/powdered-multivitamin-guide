/* CTA click tracking for pages that do not load js/main.js.
   Does not block navigation. Keeps the dataLayer/gtag guard used by main.js. */
(function () {
  var d = document;

  function ctaText(a) {
    return (a.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function isMarketAmericaShop(a) {
    var href = a.href || a.getAttribute('href') || '';
    return /(?:^|\/\/)(?:[\w-]+\.)*marketamerica\.com(?:[/:?#]|$)/i.test(href);
  }

  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var isDataCta = a.hasAttribute('data-cta');
    var shop = isMarketAmericaShop(a);
    if (!isDataCta && !shop) return;
    var payload = { event: 'cta_click', cta_location: a.getAttribute('data-cta'), link_url: a.href };
    if (isDataCta) {
      if (window.dataLayer && window.dataLayer.push) window.dataLayer.push(payload);
      if (typeof window.gtag === 'function') window.gtag('event', 'cta_click', payload);
    }
    if (shop && window.posthog && typeof window.posthog.capture === 'function') {
      window.posthog.capture('cta_click', {
        site: 'powdered-multivitamin-guide',
        page_path: window.location.pathname,
        cta_text: ctaText(a),
        cta_location: a.getAttribute('data-cta') || '',
        href: a.href
      });
    }
  });
})();

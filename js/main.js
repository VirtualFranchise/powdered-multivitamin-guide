/* Daily Essentials funnel: reveal-on-scroll, sticky mobile CTA, CTA click events.
   If a dataLayer exists (e.g. GA4/GTM added later), CTA clicks are pushed to it. */
(function () {
  var d = document;
  d.documentElement.classList.add('js');

  function ctaText(a) {
    return (a.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function isMarketAmericaShop(a) {
    var href = a.href || a.getAttribute('href') || '';
    return /(?:^|\/\/)(?:[\w-]+\.)*marketamerica\.com(?:[/:?#]|$)/i.test(href);
  }

  function trackCta(a) {
    var payload = { event: 'cta_click', cta_location: a.getAttribute('data-cta'), link_url: a.href };
    if (a.hasAttribute('data-cta')) {
      if (window.dataLayer && window.dataLayer.push) window.dataLayer.push(payload);
      if (typeof window.gtag === 'function') window.gtag('event', 'cta_click', payload);
    }
    if (isMarketAmericaShop(a) && window.posthog && typeof window.posthog.capture === 'function') {
      window.posthog.capture('cta_click', {
        site: 'powdered-multivitamin-guide',
        page_path: window.location.pathname,
        cta_text: ctaText(a),
        cta_location: a.getAttribute('data-cta') || '',
        href: a.href
      });
    }
  }

  // CTA click tracking hook (does not block navigation)
  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if (!a.hasAttribute('data-cta') && !isMarketAmericaShop(a)) return;
    trackCta(a);
  });

  if (!('IntersectionObserver' in window)) {
    d.documentElement.classList.remove('js');
    var s0 = d.querySelector('.sticky'); if (s0) s0.classList.add('show');
    return;
  }

  // Reveal
  var els = d.querySelectorAll('.card, .steps li, .glass > div, .facts > div, .imgpanel, .big-pk');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });

  // Sticky CTA: show after hero, hide over footer
  var bar = d.querySelector('.sticky'), hero = d.querySelector('.hero'), foot = d.querySelector('footer.site');
  if (bar && hero && foot) {
    var past = false, atFoot = false;
    var up = function () { bar.classList.toggle('show', past && !atFoot); };
    new IntersectionObserver(function (e) { past = !e[0].isIntersecting; up(); }).observe(hero);
    new IntersectionObserver(function (e) { atFoot = e[0].isIntersecting; up(); }).observe(foot);
  }
})();

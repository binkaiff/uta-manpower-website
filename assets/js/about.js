(() => {
  const section = document.querySelector('#identity');
  if (!section || !('IntersectionObserver' in window) ||
      !Element.prototype.animate ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      const delay = Number(el.dataset.enter);
      const timing = { duration: 760, delay, easing: 'cubic-bezier(.18,.78,.23,1)', fill: 'backwards' };
      el.animate([
        { opacity: 0, transform: 'translateY(20px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], timing);
      const image = el.querySelector('img');
      if (image) image.animate([
        { transform: 'scale(1.055)' }, { transform: 'scale(1)' }
      ], { ...timing, duration: 1450 });
      const count = el.querySelector('[data-years]');
      if (count) {
        const total = Number(count.dataset.years);
        const start = performance.now() + delay;
        function increment(now) {
          const t = Math.max(0, Math.min(1, (now - start) / 1150));
          count.textContent = Math.round(total * (1 - (1 - t) ** 3)) + '+';
          if (t < 1) requestAnimationFrame(increment);
        }
        requestAnimationFrame(increment);
      }
    }
  }, { threshold: 0, rootMargin: '0px 0px 4px 0px' });

  section.querySelectorAll('[data-enter]').forEach(el => observer.observe(el));
})();

(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      observer.unobserve(entry.target);
      if (!reduceMotion.matches) entry.target.classList.add('fs-step-emphasis');
    }
  }, { threshold: 0.55, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('main#main.fs-about .fs-process .fs-steps li h3').forEach(el => observer.observe(el));
})();

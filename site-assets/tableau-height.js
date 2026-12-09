// Match the embedded dashboard to its adjacent description on desktop.
(() => {
  const dashboard = document.querySelector('.project-dashboard');
  if (!dashboard) return;
  const detail = dashboard.parentElement.querySelector('.project-detail');
  function fitHeight() {
    dashboard.style.setProperty('--tableau-height', `${detail.offsetHeight}px`);
  }
  const observer = new ResizeObserver(fitHeight);
  observer.observe(detail);
  fitHeight();
})();

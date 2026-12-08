// Native sticky supplies the stacking; keep each reading surface below its title.
(() => {
  const sheets = [...document.querySelectorAll('#projects .project')];
  const heads = sheets.map(sheet => document.getElementById(sheet.getAttribute('aria-labelledby')).closest('.project-head'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let sizeDirty = true;
  function update() {
    frame = 0;
    if (sizeDirty) {
      sizeDirty = false;
      const heights = sheets.map(sheet => sheet.offsetHeight);
      sheets.forEach((sheet, index) => sheet.style.setProperty('--project-height', `${heights[index]}px`));
    }
    const geometry = sheets.map((sheet, index) => ({
      top:sheet.getBoundingClientRect().top,
      height:sheet.offsetHeight,
      titleBottom:heads[index].getBoundingClientRect().bottom
    }));
    sheets.forEach((sheet, index) => {
      const {top, height, titleBottom} = geometry[index];
      const inset = reduced.matches ? 0 : Math.min(height, Math.max(0, titleBottom - top));
      sheet.style.setProperty('--project-clip-top', `${inset}px`);
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function resize() {
    sizeDirty = true;
    schedule();
  }
  const observer = new ResizeObserver(resize);
  sheets.forEach(sheet => observer.observe(sheet));
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', resize);
  window.addEventListener('load', resize);
  document.addEventListener('site-language-change', resize);
  reduced.addEventListener('change', resize);
  update();
})();
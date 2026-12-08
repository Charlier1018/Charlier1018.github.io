const languageButton = document.querySelector('.language');
const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');
let language = 'zh';
let toastTimer;
const translations = [...document.querySelectorAll('[data-en]')];
translations.forEach(element => { element.dataset.zh = element.innerHTML; });

function renderNavLabels() {
  document.querySelectorAll('.nav a').forEach(link => {
    const text = language === 'zh' ? link.dataset.zh : link.dataset.en;
    const window = document.createElement('span');
    window.className = 'nav-label-window';
    const original = document.createElement('span');
    original.className = 'nav-label-original';
    original.textContent = text;
    const repeat = document.createElement('span');
    repeat.className = 'nav-label-repeat';
    repeat.textContent = text;
    repeat.setAttribute('aria-hidden', 'true');
    window.append(original, repeat);
    link.replaceChildren(window);
  });
}
renderNavLabels();
function setLanguage(next) {
  language = next;
  document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
  translations.forEach(element => { element.innerHTML = element.dataset[next]; });
  renderNavLabels();
  document.querySelectorAll('[data-alt-en]').forEach(image => {
    if (!image.dataset.altZh) image.dataset.altZh = image.alt;
    image.alt = next === 'en' ? image.dataset.altEn : image.dataset.altZh;
  });
  document.querySelector('.lang-zh').classList.toggle('active', next === 'zh');
  document.querySelector('.lang-en').classList.toggle('active', next === 'en');
  languageButton.setAttribute('aria-label', next === 'zh' ? 'Switch to English' : '切换为中文');
  document.title = next === 'zh' ? 'Reburning | Jacey — 产品 / 运营' : 'Reburning | Jacey — Product & Operations';
  menuButton.setAttribute('aria-label', next === 'zh' ? '打开导航菜单' : 'Open navigation menu');
  document.querySelector('.nav').setAttribute('aria-label', next === 'zh' ? '主导航' : 'Main navigation');
  mobileNav.setAttribute('aria-label', next === 'zh' ? '移动端导航' : 'Mobile navigation');
  document.dispatchEvent(new Event('site-language-change'));
  try { localStorage.setItem('jacey-language', next); } catch { /* Language remains available without storage. */ }
}
languageButton.addEventListener('click', () => setLanguage(language === 'zh' ? 'en' : 'zh'));
try { if (localStorage.getItem('jacey-language') === 'en') setLanguage('en'); } catch { /* Keep Chinese as the default. */ }
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', language === 'zh' ? (open ? '关闭导航菜单' : '打开导航菜单') : (open ? 'Close navigation menu' : 'Open navigation menu'));
  mobileNav.classList.toggle('open', open);
  mobileNav.inert = !open;
  document.body.classList.toggle('menu-open', open);
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => { if (event.key === 'Escape') { setMenu(false); menuButton.focus(); } });
window.matchMedia('(min-width:761px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

function notify(message) {
  const toast = document.querySelector('.toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}
document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    notify(language === 'zh' ? '微信号已复制' : 'WeChat ID copied');
  } catch {
    notify(language === 'zh' ? '请手动复制微信号：E946104' : 'Please copy manually: E946104');
  }
}));

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const cursor = document.querySelector('.cursor-ring');
const cursorTargets = 'a, button, img, picture, svg, canvas, video, [data-depth]';
let cursorPoint = null;
function hideCursor() {
  cursorPoint = null;
  cursor.classList.remove('visible', 'hovering');
  document.documentElement.classList.remove('cursor-active');
}
function updateCursorTarget(target) {
  let overContent = Boolean(target?.closest(cursorTargets));
  // Detect actual text nodes, including dates, small labels and animated letters.
  // Do not classify a layout container from all of its descendants' text.
  for (let element = target; !overContent && element && element !== document.body; element = element.parentElement) {
    overContent = [...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
  }
  cursor.classList.toggle('hovering', overContent);
}
document.addEventListener('pointermove', event => {
  if (motion.matches || !finePointer.matches || event.pointerType === 'touch') return;
  cursorPoint = {x: event.clientX, y: event.clientY};
  cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
  updateCursorTarget(event.target);
  cursor.classList.add('visible');
  document.documentElement.classList.add('cursor-active');
});
document.addEventListener('scroll', () => {
  if (cursorPoint) updateCursorTarget(document.elementFromPoint(cursorPoint.x, cursorPoint.y));
}, {passive: true});
document.addEventListener('pointerleave', hideCursor);
window.addEventListener('blur', hideCursor);
motion.addEventListener('change', hideCursor);
finePointer.addEventListener('change', hideCursor);
document.querySelectorAll('[data-depth]').forEach(art => {
  art.addEventListener('pointermove', event => {
    if (motion.matches || !finePointer.matches) return;
    const rect = art.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    art.style.setProperty('--dx', `${x * 24}px`);
    art.style.setProperty('--dy', `${y * 18}px`);
    art.style.setProperty('--tx', `${-x * 16}px`);
    art.style.setProperty('--ty', `${-y * 12}px`);
    art.style.setProperty('--rot', `${x * 5}deg`);
  });
  art.addEventListener('pointerleave', () => ['--dx', '--dy', '--tx', '--ty', '--rot'].forEach(property => art.style.removeProperty(property)));
});
const navLinks = document.querySelectorAll('.nav a');
const sections = document.querySelectorAll('[data-section]');
const header = document.querySelector('.header');
header.dataset.tone = 'light';
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => {
      if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    // The header swaps tone with the section it floats over.
    header.dataset.tone = entry.target.classList.contains('dark') ? 'dark' : 'light';
  });
}, { rootMargin: '-35% 0px -35% 0px', threshold: 0 });
sections.forEach(section => observer.observe(section));

// Scrolled state for the header, and a slow drift for the hero artwork.
const heroArt = document.querySelector('.hero-art');
const heroStage = document.querySelector('.hero-stage');
let scrollFrame = 0;
function updateScrollState() {
  scrollFrame = 0;
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 60);
  if (motion.matches || !heroArt || !heroStage) return;
  const range = heroStage.offsetHeight + window.innerHeight * .6;
  const progress = Math.min(1, Math.max(0, y / range));
  heroArt.style.setProperty('--px', (progress * 16).toFixed(2) + 'px');
  heroArt.style.setProperty('--py', (-progress * 76).toFixed(2) + 'px');
}
function requestScrollState() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(updateScrollState);
}
window.addEventListener('scroll', requestScrollState, {passive: true});
window.addEventListener('resize', requestScrollState, {passive: true});
updateScrollState();

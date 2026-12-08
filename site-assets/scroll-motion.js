// Section motion: the colour of each chapter wipes in from the edge it
// arrives from, the text joins in behind it, and the whole scene plays again
// when the reader scrolls back the other way.
const chapterMedia = window.matchMedia('(prefers-reduced-motion:no-preference)');
const chapterSections = [...document.querySelectorAll('#about, #skills, #projects, #contact')];
let lastY = window.scrollY;

function enterSection(section, direction) {
  section.dataset.dir = direction;
  // Commit the pre-state before the reveal, so the wipe starts from the edge
  // the section actually travels in from.
  void section.offsetHeight;
  section.classList.add('chapter-live', 'chapter-visible');
}

function updateChapters() {
  const y = window.scrollY;
  const direction = y > lastY ? 'down' : (y < lastY ? 'up' : null);
  if (direction) lastY = y;
  const viewport = window.innerHeight;
  chapterSections.forEach(section => {
    const rect = section.getBoundingClientRect();
    // Fully out of view in either direction: reset so it can play again.
    if (rect.bottom < 0 || rect.top >= viewport) {
      section.classList.remove('chapter-live', 'chapter-visible');
      return;
    }
    if (section.classList.contains('chapter-live')) return;
    // Coming from below, the section enters at the bottom edge; coming from
    // above, it enters the moment its lower edge dips into the viewport.
    const arrived = direction === 'up'
      ? (rect.bottom > 0 && rect.top < viewport)
      : rect.top < viewport * .92;
    if (arrived) enterSection(section, direction || 'down');
  });
}

let scrollPending = false;
function onScroll() {
  if (scrollPending) return;
  scrollPending = true;
  requestAnimationFrame(() => {
    scrollPending = false;
    updateChapters();
  });
}

function updateChapterMode() {
  document.documentElement.classList.toggle('inline-chapters', chapterMedia.matches);
  updateChapters();
}

chapterSections.forEach(section => section.addEventListener('focusin', () => enterSection(section, 'down')));
chapterMedia.addEventListener('change', updateChapterMode);
window.addEventListener('scroll', onScroll, {passive: true});
window.addEventListener('resize', onScroll, {passive: true});
updateChapterMode();

// Individual skill and recognition groups fade at either viewport edge.
(() => {
  const groups = [...document.querySelectorAll('#skills .skill-row, #skills .records-col')];
  const media = matchMedia('(prefers-reduced-motion:no-preference)');
  let frame = 0;
  function update() {
    frame = 0;
    if (!media.matches) {
      groups.forEach(group => group.style.removeProperty('--skill-visibility'));
      return;
    }
    const height = innerHeight;
    const range = Math.min(160, height * .18);
    const visibility = groups.map(group => {
      const rect = group.getBoundingClientRect();
      return Math.max(0, Math.min(1, (height - rect.top) / range, rect.bottom / range));
    });
    groups.forEach((group, index) => group.style.setProperty('--skill-visibility', visibility[index].toFixed(3)));
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  document.addEventListener('site-language-change', schedule);
  media.addEventListener('change', schedule);
  update();
})();
// Close the dock's topic disclosure without interfering with the page's existing filters.
const menu = document.querySelector('.exam-topic-menu');
const summary = menu?.querySelector('summary');
if (menu && summary) {
  menu.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    menu.open = false;
    summary.focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      summary.focus({preventScroll:true});
    }
  });
}

// Same theme and read-only progress indicators as the trainer, without loading its exercise engine.
const theme = document.getElementById('theme-toggle');
theme?.addEventListener('click', () => {
  const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = mode;
  try { localStorage.setItem('finpraktika.theme', mode); } catch {}
});
try {
  const stats = JSON.parse(localStorage.getItem('finpraktika.v3')) || {};
  document.getElementById('side-solved').textContent = Number.isFinite(stats.solved) ? stats.solved : 0;
  document.getElementById('side-accuracy').textContent = stats.total > 0 && Number.isFinite(stats.correct)
    ? Math.round(stats.correct / stats.total * 100) + '%' : 'Нет данных';
} catch {}
const more = document.getElementById('mobile-more-menu');
const moreToggle = document.getElementById('mobile-more-toggle');
function closeMore(restoreFocus = false) {
  more.hidden = true;
  moreToggle.setAttribute('aria-expanded','false');
  if (restoreFocus) moreToggle.focus();
}
moreToggle?.addEventListener('click', () => {
  if (!more.hidden) { closeMore(); return; }
  if (menu) menu.open = false;
  more.hidden = false;
  moreToggle.setAttribute('aria-expanded','true');
});
document.addEventListener('click', event => {
  if (!more.hidden && !more.contains(event.target) && !moreToggle.contains(event.target)) closeMore();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !more.hidden) closeMore(true);
});

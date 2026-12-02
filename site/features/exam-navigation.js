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

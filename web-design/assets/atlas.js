'use strict';
// Progressive enhancement: every case and guide is readable without JavaScript.
const cases = Array.from(document.querySelectorAll('.case'));
const search = document.querySelector('#search');
const kind = document.querySelector('#kind');
const count = document.querySelector('#result-count');
const empty = document.querySelector('#no-results');
const normalize = value => value.toLocaleLowerCase('ru').replace(/ё/g, 'е');
const caseText = new Map(cases.map(item => [item, normalize(item.textContent)]));
function filterCases() {
  const query = normalize(search.value.trim());
  let visible = 0;
  for (const item of cases) {
    const matches = (!query || caseText.get(item).includes(query)) &&
      (kind.value === 'all' || item.dataset.kind === kind.value);
    item.hidden = !matches;
    if (matches) visible++;
  }
  count.textContent = `Показано ${visible} из ${cases.length}`;
  empty.hidden = visible !== 0;
}
search.addEventListener('input', filterCases);
kind.addEventListener('change', filterCases);
document.querySelector('#reset').addEventListener('click', () => {
  search.value = '';
  kind.value = 'all';
  filterCases();
  search.focus();
});
// Make large reference tables keyboard-scrollable, without a page-wide overflow.
for (const table of document.querySelectorAll('.document table')) {
  if (table.parentElement.classList.contains('table-wrap')) continue;
  const wrap = document.createElement('div');
  wrap.className = 'table-wrap';
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'region');
  const heading = table.closest('section').querySelector('h2');
  wrap.setAttribute('aria-label', `Таблица: ${heading ? heading.textContent : 'исследование'}`);
  table.before(wrap);
  wrap.append(table);
}
// Index navigation must reveal a case hidden by a previous search.
function revealHash() {
  const target = document.getElementById(location.hash.slice(1));
  if (target && target.classList.contains('case') && target.hidden) {
    search.value = '';
    kind.value = 'all';
    filterCases();
    target.scrollIntoView();
  }
}
window.addEventListener('hashchange', revealHash);
revealHash();

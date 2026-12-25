import {hasLocalBookAccess,workspaceStorage} from './book-access.js';
import { units } from './a1-content.js';

const $ = selector => document.querySelector(selector);
const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const paragraphs = values => values.map(value => `<p>${escape(value)}</p>`).join('');
const list = values => `<ol>${values.map(value => `<li>${escape(value)}</li>`).join('')}</ol>`;
const block = (title, content, style = 'block') => `<section class="${style}"><h3>${escape(title)}</h3>${content}</section>`;
const box = (title, text) => block(title, paragraphs([text]), 'box');
const answerKey = (title, content) => `<details class="answers"><summary>${escape(title)}</summary>${content}</details>`;
const audio = (track, label) => `<audio controls preload="none" aria-label="${escape(label)}" src="assets/a1-audio/${track}.mp3">Your browser cannot play this recording.</audio>`;

const page = (title, label, intro, content, note = '') => ({ title, label, intro, content, note });

function exam(title, label, intro, note = '') {
  return page(title, label, intro,
    box('Assessment access', 'The director or supervisor opens each assessment in the exam center.') +
    '<a class="action" href="./?from-book=exams">Open the exam center</a>', note);
}

const plan = [
  ['Day 1', 'Vocabulary, model language, and guided conversation'],
  ['Day 2', 'New structures, reading, and information exchange'],
  ['Day 3', 'Everyday communication, speaking task, and writing'],
  ['Day 4', 'Language lab: listen, speak, record, and improve'],
  ['Day 5', 'Unit review, written test, and listening test'],
];

function buildUnit(unit, index) {
  const number = index + 1;
  const finalWeek = number === units.length;
  const pages = [
    page(unit.title, `Unit ${number} · Week ${number}`, unit.goal,
      block('This week’s plan', `<ul class="schedule">${plan.map(([day, goal], slot) =>
        `<li><strong>${day}</strong> · ${escape(unit.lessons[slot]?.title ?? (finalWeek && slot === 4 ? 'Cumulative review and final assessment (Units 1–4)' : goal))}</li>`).join('')}</ul>`) +
      (finalWeek ? box('Week 4 Final', 'The cumulative final covers Units 1–4 and counts as the Week 4 grade.') : '') +
      '<button class="button-primary" type="button" data-page="1">Start Day 1</button>',
      'Plan for five class days. Use about 60 minutes per day for the unit. In Week 4, set aside enough time for the cumulative written and listening assessment.'),
  ];

  for (const [slot, lesson] of unit.lessons.entries()) {
    const label = `Unit ${number} · Day ${slot + 1}`;
    pages.push(
      page(lesson.title, `${label} · Learn`, lesson.goal,
        block('Word bank', `<dl class="word-list">${lesson.vocabulary.map(([word, meaning]) =>
          `<div><dt>${escape(word)}</dt><dd>${escape(meaning)}</dd></div>`).join('')}</dl>`) +
        block('Language focus', paragraphs([lesson.rule]), 'box') +
        block('Model sentences', paragraphs(lesson.models)),
        `${lesson.note} Allow 5 minutes for the opening question, 10 minutes for vocabulary, and 10 minutes for the language models. Continue on the Practice page.`),
      page(`${lesson.title}: Practice`, `${label} · Apply`, 'Read the model, work through the exercises, and use the language with a partner.',
        block('Read and notice', paragraphs(lesson.reading), 'box') +
        block('Check your understanding', list(lesson.tasks)) +
        block('Partner task', paragraphs([lesson.pair]), 'box') +
        block('Write', paragraphs([lesson.writing])) +
        answerKey('Practice answers', list(lesson.key)),
        'Allow 5 minutes to read, 10 minutes for guided exercises, 12 minutes for the partner task, and 8 minutes for writing and feedback. Ask students to answer before opening the key.'),
    );
  }

  const { lab } = unit;
  pages.push(
    page('Language Lab: Listen', `Unit ${number} · Day 4 · Lab 1`, 'Listen for the main idea first, then listen for details.',
      box('Warm-up', lab.warmup) + block('Lab recording', audio(`unit-${number}-lab`, 'Lab recording')) +
      block('Listening tasks', list(lab.tasks)) + answerKey('Lab transcript and answers', paragraphs(lab.transcript) + list(lab.key)),
      'Use 8 minutes for the warm-up and prediction, 12 minutes for listening in stages, and 5 minutes for pair checking. Keep the transcript closed while listening.'),
    page('Language Lab: Speak and Record', `Unit ${number} · Day 4 · Lab 2`, 'Use the lesson language in a recording, then listen to your own work and improve it.',
      box('Recording task', lab.project) + block('Model', paragraphs([lab.model])) +
      block('Check your recording', list([
        'Listen once for the message. Can another learner understand it without a script?',
        'Listen again for target words and grammar. Write down a specific change.',
        'Record again and compare the two versions. Use your device’s voice recorder.',
      ])) + box('Hand in', lab.handin),
      'Allow 10 minutes to plan, 10 minutes to rehearse and record, 8 minutes for partner feedback and 7 minutes to revise. Award up to 2 points each for task completion, understandable speech, and accurate target language.'),
    page('Review and Get Ready', `Unit ${number} · Day 5 · Review`, finalWeek ? 'Review all four units before the Week 4 final.' : 'Refresh the week’s language before the two unit tests.',
      block('Can you do these tasks?', list((finalWeek ? units.flatMap(entry => entry.lessons) : unit.lessons).map(item => item.goal))) +
      block('Close the book and try', list((finalWeek ? units.map(entry => entry.lessons.at(-1)) : unit.lessons).map(item => item.writing)), 'box') +
      block('Check your work', list(['Underline the language from this unit.', 'Read your answer aloud to a partner.', 'Correct one error in grammar, vocabulary, or word order.'])),
      finalWeek ? 'Review common errors from Units 1–4 before opening the final papers.' : 'Give 10 minutes for quick recall and 5 minutes for pair correction. Allow 20 minutes for the written test and 15 minutes for the listening test.'),
    ...(!finalWeek ? [exam('Unit Written Test', `Unit ${number} · Day 5 · Assessment`, '10 points · Suggested time: 20 minutes.',
      'This is the theory test. Ask students to work independently without notes.'),
    exam('Unit Listening Test', `Unit ${number} · Day 5 · Assessment`, '6 points · Suggested time: 15 minutes.',
      'Give learners one minute to read the questions. Play the recording twice, with a short pause between plays.')] : []),
  );
  return { theme: unit.theme, title: `Unit ${number} · ${unit.title}`, pages };
}

const fullBook = units.map(buildUnit);
const finalPages = [
  page('Final Exam', 'Week 4 · Units 1–4', 'Complete the written paper and the listening test after Unit 4.',
    block('Written paper · 24 points', paragraphs(['Suggested time: 35 minutes. Review introductions, routines and time, café transactions, and directions.'])) +
    block('Listening paper · 12 points', paragraphs(['Suggested time: 20 minutes. One test with 12 questions and one audio track containing two extracts.'])) +
    box('Week 4 grade · 100 points', 'The written paper is worth 50 points. The listening test is worth 50 points.'),
    'Use the Week 4 assessment session. Give the written paper before the listening paper. Both listening extracts are played in the same recording.'),
  exam('Final Written Paper', 'Final Exam · Units 1–4', '24 points · Suggested time: 35 minutes.'),
  exam('Final Listening Test', 'Final Exam · Units 1–4', '12 points · Suggested time: 20 minutes.'),
  page('Final Results', 'Final Exam · Units 1–4', 'View the scores for your written and listening papers in Skyrocket.',
    '<a href="./?from-book=grades">Open the gradebook</a>'),
];
fullBook.at(-1).pages.push(...finalPages);

function bounded(value, length) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= length ? number - 1 : 0;
}

const params = new URLSearchParams(location.search);
const initialWeek = bounded(params.get('week'), units.length);
const view = params.get('view');
const scopedViews = {
  unit: [0, 1, 2, 3, 4, 5, 6, 9],
  lab: [7, 8],
  tests: initialWeek === units.length - 1 ? [10, 11, 12, 13] : [10, 11],
};
const selectedPages = Object.hasOwn(scopedViews, view) ? scopedViews[view] : null;
const finalOnly = params.get('section') === 'final';
const weekChapter = fullBook[initialWeek];
const chapters = selectedPages
  ? [{ ...weekChapter, pages: selectedPages.map(index => weekChapter.pages[index]) }]
  : finalOnly ? [{ ...fullBook.at(-1), pages: finalPages }] : fullBook;
let chapterIndex = selectedPages || finalOnly ? 0 : initialWeek;
let pageIndex = bounded(params.get('page'), chapters[chapterIndex].pages.length);
$('#book-exit').href = './?from-book=' + (view === 'lab' ? 'lab' : view === 'tests' || finalOnly ? 'exams' : 'lessons');
let showNotes = false;
const totalPages = chapters.reduce((sum, chapter) => sum + chapter.pages.length, 0);
const chapterNav = $('#chapters');
chapterNav.innerHTML = chapters.map((chapter, index) =>
  `<button type="button" data-chapter="${index}">${escape(chapter.title)}</button>`).join('');

function pageURL() {
  const url = new URL(location.href);
  if (finalOnly) {
    url.searchParams.delete('week');
    url.searchParams.set('section', 'final');
  } else {
    url.searchParams.delete('section');
    url.searchParams.set('week', (selectedPages ? initialWeek : chapterIndex) + 1);
  }
  url.searchParams.set('page', pageIndex + 1);
  return url;
}

function render({ focus = false } = {}) {
  const allowed=hasLocalBookAccess();
  $('#book-reader').hidden=!allowed;
  $('#book-locked').hidden=allowed;
  if(!allowed){
    $('#leaf').replaceChildren();
    return;
  }
  const chapter = chapters[chapterIndex];
  const current = chapter.pages[pageIndex];
  const leaf = $('#leaf');
  leaf.dataset.theme = chapter.theme;
  leaf.innerHTML = `<header><p class="folio">${escape(current.label)}</p>
    <h2 tabindex="-1">${escape(current.title)}</h2><p class="objective">${escape(current.intro)}</p></header>
    ${current.content}<div id="teacher-note"></div>`;
  if(view==='unit'&&pageIndex===0){
    const week=initialWeek+1;
    leaf.insertAdjacentHTML('beforeend',block('Day 4 and Day 5',
      `<div class="nav-links"><a href="?view=lab&week=${week}">Open the language lab</a>
      <a href="?view=tests&week=${week}">Open the unit tests</a></div>`));
  }
  renderNotes();

  for (const [index, button] of Array.from(chapterNav.children).entries()) {
    if (index === chapterIndex) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }

  $('#page-list').innerHTML = chapter.pages.map((entry, index) =>
    `<option value="${index}"${index === pageIndex ? ' selected' : ''}>${index + 1}. ${escape(entry.title)}</option>`).join('');
  $('#previous').disabled = chapterIndex === 0 && pageIndex === 0;
  $('#next').disabled = chapterIndex === chapters.length - 1 && pageIndex === chapter.pages.length - 1;
  const folio = chapters.slice(0, chapterIndex).reduce((count, entry) => count + entry.pages.length, 0) + pageIndex + 1;
  $('#progress').textContent = `Page ${folio} / ${totalPages}`;
  $('#share-status').textContent = '';
  history.replaceState(null, '', pageURL());
  if (focus) {
    leaf.scrollIntoView({ block: 'start' });
    leaf.querySelector('h2').focus({ preventScroll: true });
  }
}

function renderNotes() {
  const { note } = chapters[chapterIndex].pages[pageIndex];
  $('#teacher-note').innerHTML = showNotes && note ? box('Teacher notes', note) : '';
}

function openPage(chapter, number) {
  chapterIndex = chapter;
  pageIndex = number;
  if (matchMedia('(max-width: 720px)').matches) $('#contents').open = false;
  render({ focus: true });
}

function turn(direction) {
  const candidate = pageIndex + direction;
  if (candidate >= 0 && candidate < chapters[chapterIndex].pages.length) {
    openPage(chapterIndex, candidate);
  } else if (direction > 0 && chapterIndex < chapters.length - 1) {
    openPage(chapterIndex + 1, 0);
  } else if (direction < 0 && chapterIndex > 0) {
    openPage(chapterIndex - 1, chapters[chapterIndex - 1].pages.length - 1);
  }
}

chapterNav.addEventListener('click', event => {
  const button = event.target.closest('[data-chapter]');
  if (button) openPage(Number(button.dataset.chapter), 0);
});
$('#page-list').addEventListener('change', event => openPage(chapterIndex, Number(event.target.value)));
$('#previous').addEventListener('click', () => turn(-1));
$('#next').addEventListener('click', () => turn(1));
$('#notes').addEventListener('click', event => {
  showNotes = !showNotes;
  event.currentTarget.setAttribute('aria-pressed', String(showNotes));
  renderNotes();
});
$('#leaf').addEventListener('click', event => {
  const button = event.target.closest('[data-page]');
  if (button) openPage(chapterIndex, Number(button.dataset.page));
});
$('#share').addEventListener('click', async () => {
  const url = pageURL().href;
  try {
    await navigator.clipboard.writeText(url);
    $('#share-status').textContent = 'Page link copied.';
  } catch {
    const input = document.createElement('input');
    input.value = url;
    input.readOnly = true;
    input.setAttribute('aria-label', 'Page link');
    $('#share-status').replaceChildren(input);
    input.select();
  }
});
document.addEventListener('keydown', event => {
  if ($('#book-reader').hidden || event.target.closest('input,select,textarea,button,audio,summary') || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    turn(event.key === 'ArrowRight' ? 1 : -1);
  }
});

if (matchMedia('(max-width: 720px)').matches) $('#contents').open = false;
window.addEventListener('storage',event=>{
  if(event.key===workspaceStorage&&hasLocalBookAccess()===$('#book-reader').hidden)render();
});
window.addEventListener('pageshow',()=>{
  if(hasLocalBookAccess()===$('#book-reader').hidden)render();
});
render();

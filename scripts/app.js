// scripts/app.js
import { t } from './i18n.js';
import { getQuestions } from './questions.js';
import { generatePdfReport } from './pdf.js';

const welcomeScreen = document.getElementById('welcome-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const registerForm = document.getElementById('register-form');
const langRadios = document.querySelectorAll('input[name="lang"]');
const durationSelect = document.getElementById('duration');

const userNameEl = document.getElementById('user-name');
const userJobEl = document.getElementById('user-job');
const timerEl = document.getElementById('timer');
const progressText = document.getElementById('progress-text');
const questionArea = document.getElementById('question-area');

const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

const resultSummary = document.getElementById('result-summary');
const downloadPdfBtn = document.getElementById('downloadPdf');
const restartBtn = document.getElementById('restartBtn');
const startBtn = document.getElementById('startBtn');

let lang = 'uz';
let durationSeconds = 1800; // default 30 min
let timerInterval = null;
let timeLeft = 0;

let user = null;
let allQuestions = [];
let quizQuestions = [];
let currentIndex = 0;
let answers = {}; // { id: selectedIndex }
let lastStats = null;
const PASS_THRESHOLD = 70;

//////////////////// i18n UI init ////////////////////
function applyTranslations() {
  document.getElementById('app-title').textContent = t(lang, 'appTitle');
  document.getElementById('app-desc').textContent = t(lang, 'appDesc');
  document.getElementById('label-firstname').textContent = t(lang, 'firstName');
  document.getElementById('label-lastname').textContent = t(lang, 'lastName');
  document.getElementById('label-job').textContent = t(lang, 'job');
  startBtn.textContent = t(lang, 'startQuiz');
  document.getElementById('note-autoend').textContent = t(lang, 'timerNote');
  prevBtn.textContent = t(lang, 'previous');
  nextBtn.textContent = t(lang, 'next');
  document.getElementById('results-title').textContent = t(lang, 'resultTitle');
  downloadPdfBtn.textContent = t(lang, 'downloadPdf');
  restartBtn.textContent = t(lang, 'restart');
  // duration label text - left as native select values; you can localize if desired
}
applyTranslations();

// language radio events
langRadios.forEach(r => {
  r.addEventListener('change', (e) => {
    lang = e.target.value;
    document.documentElement.lang = lang === 'uz' ? 'uz' : 'ru';
    applyTranslations();
  });
});

//////////////////// timer //////////////////////
function startTimer(seconds) {
  clearInterval(timerInterval);
  timeLeft = seconds;
  updateTimerUI();
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerUI();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      // Auto-submit
      finishQuizDueToTimeout();
    }
  }, 1000);
}

function updateTimerUI() {
  const mm = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const ss = (timeLeft % 60).toString().padStart(2, '0');
  timerEl.textContent = `${mm}:${ss}`;
  // visual cue if less than 1 minute
  if (timeLeft <= 60) timerEl.style.background = 'linear-gradient(90deg,#ef4444,#f97316)';
  else timerEl.style.background = 'linear-gradient(90deg,var(--accent),var(--accent-2))';
}

function finishQuizDueToTimeout() {
  // compute results and display with a notice
  computeResults(true);
}

//////////////////// quiz flow //////////////////////
function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startQuiz() {
  welcomeScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  quizScreen.classList.remove('hidden');

  userNameEl.textContent = `${user.firstName} ${user.lastName}`;
  userJobEl.textContent = user.job;

  allQuestions = getQuestions();
  quizQuestions = shuffleArray(allQuestions).slice(0, 30);
  currentIndex = 0;
  answers = {};
  renderQuestion();
  updateProgress();

  // start timer with selected duration
  startTimer(durationSeconds);
}

function renderQuestion() {
  const q = quizQuestions[currentIndex];
  questionArea.innerHTML = '';

  const qText = document.createElement('div');
  qText.className = 'q-text';
  qText.textContent = `${currentIndex + 1}. ${q.text[lang] || q.text['uz']}`;
  questionArea.appendChild(qText);

  const optionsWrap = document.createElement('div');
  optionsWrap.className = 'options';
  q.choices.forEach((choice, idx) => {
    const opt = document.createElement('label');
    opt.className = 'option';
    opt.tabIndex = 0;

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'option';
    radio.value = idx;
    radio.checked = answers[q.id] === idx;

    opt.addEventListener('click', () => {
      answers[q.id] = idx;
      radio.checked = true;
      Array.from(optionsWrap.children).forEach(c => c.classList.remove('selected'));
      opt.classList.add('selected');
    });

    opt.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        opt.click();
      }
    });

    const spanText = document.createElement('span');
    spanText.textContent = choice[lang] || choice['uz'];

    opt.appendChild(radio);
    opt.appendChild(spanText);
    if (radio.checked) opt.classList.add('selected');
    optionsWrap.appendChild(opt);
  });

  questionArea.appendChild(optionsWrap);

  prevBtn.disabled = currentIndex === 0;
  nextBtn.textContent = currentIndex === quizQuestions.length - 1 ? t(lang, 'finish') : t(lang, 'next');
}

function updateProgress() {
  progressText.textContent = `${t(lang, 'scoreLabel')} ${currentIndex + 1} / ${quizQuestions.length}`;
}

prevBtn.addEventListener('click', () => {
  if (currentIndex > 0) {
    currentIndex--;
    renderQuestion();
    updateProgress();
  }
});

nextBtn.addEventListener('click', () => {
  if (currentIndex < quizQuestions.length - 1) {
    currentIndex++;
    renderQuestion();
    updateProgress();
  } else {
    computeResults(false);
  }
});

registerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(registerForm);
  user = {
    firstName: String(fd.get('firstName')).trim(),
    lastName: String(fd.get('lastName')).trim(),
    job: String(fd.get('job')).trim()
  };
  durationSeconds = Number(fd.get('duration')) || 1800;
  const selectedLang = Array.from(langRadios).find(r => r.checked);
  if (selectedLang) lang = selectedLang.value;
  if (!user.firstName || !user.lastName || !user.job) return;
  applyTranslations(); // ensure UI uses selected lang
  startQuiz();
});

function computeResults(isTimeout) {
  clearInterval(timerInterval);
  quizScreen.classList.add('hidden');
  resultScreen.classList.remove('hidden');

  const total = quizQuestions.length;
  let correctCount = 0;
  const details = quizQuestions.map(q => {
    const sel = answers[q.id];
    const isCorrect = sel === q.answer;
    if (isCorrect) correctCount++;
    return { q, selected: sel, isCorrect };
  });

  const percentage = (correctCount / total) * 100;
  const passed = percentage >= PASS_THRESHOLD;


  
  // ✅ Update circle
  const circle = document.querySelector('.result-progress');
  const circleText = document.getElementById('result-percent');
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  circle.style.strokeDasharray = circumference;
  circle.style.strokeDashoffset = circumference - (percentage / 100) * circumference;
  circleText.textContent = `${Math.round(percentage)}%`;

  // Build summary HTML
  const statusCls = passed ? 'result-ok' : 'result-bad';
  resultSummary.innerHTML = `
    <div class="result-row">
      <div>
        <div><strong>${user.firstName} ${user.lastName}</strong></div>
        <div class="muted">${user.job}</div>
      </div>
      <div style="text-align:right">
        <div>${t(lang, 'scoreLabel')}: <strong>${correctCount} / ${total}</strong></div>
        <div>${t(lang, 'percentageLabel')}: <strong>${percentage.toFixed(2)}%</strong></div>
        <div>${t(lang, passed ? 'passed' : 'failed')}: <strong class="${statusCls}">${t(lang, passed ? 'passed' : 'failed')}</strong></div>
        ${isTimeout ? `<div class="muted small" style="margin-top:8px;">${t(lang, 'timerNote')}</div>` : ''}
      </div>
    </div>
  `;

  // store last stats
  lastStats = { correctCount, percentage, passed, details };
}

downloadPdfBtn.addEventListener('click', async () => {
  if (!lastStats) return;
  const answersMap = {};
  lastStats.details.forEach(d => answersMap[d.q.id] = (d.selected ?? -1));
  const stats = { correctCount: lastStats.correctCount, percentage: lastStats.percentage, passed: lastStats.passed };
  await generatePdfReport(user, quizQuestions, answersMap, stats, lang);
});

restartBtn.addEventListener('click', () => {
  // reset
  clearInterval(timerInterval);
  user = null; allQuestions = []; quizQuestions = []; answers = {}; lastStats = null; currentIndex = 0;
  registerForm.reset();
  // default language back to current selected radio
  document.querySelector(`input[name="lang"][value="${lang}"]`).checked = true;
  applyTranslations();
  welcomeScreen.classList.remove('hidden');
  quizScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  window.scrollTo(0,0);
});

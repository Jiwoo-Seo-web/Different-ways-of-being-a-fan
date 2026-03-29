/* ════════════════════════════════════════
   FANDOM. — Baseball Fandom Study
   js/app.js  — screen logic & quiz engine
════════════════════════════════════════ */

// ── STATE ────────────────────────────────
let currentQ = 0;
let answers  = new Array(QUESTIONS.length).fill(null);

// ── SCREEN ROUTER ────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

// ── QUIZ START ───────────────────────────
function startQuiz() {
  currentQ = 0;
  answers  = new Array(QUESTIONS.length).fill(null);
  renderQuestion();
  showScreen('screen-question');
}

// ── PERSONA DETAIL ───────────────────────
function showPersonaDetail(idx) {
  const p = PERSONAS[idx];

  document.getElementById('persona-detail-content').innerHTML = `
    <div class="fan-identity-card">
      <div class="fan-identity-card-header">
        Fan Identity
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 6c-2 2-3 4-3 6s1 4 3 6m0-12c2 2 3 4 3 6s-1 4-3 6M6 9h12M6 15h12"/>
        </svg>
      </div>
      <div class="fan-identity-body">
        <div class="fan-avatar" style="background:${p.color}20; border:1px solid ${p.color}44;"></div>
        <div style="flex:1">
          <div class="fan-name">${p.name}</div>
          <div class="fan-meta">${p.meta}</div>
          <div class="fan-type" style="color:${p.color}">${p.type}</div>
          <div class="fan-quote">${p.quote}</div>
        </div>
      </div>
    </div>

    <div class="detail-section-card">
      <div class="detail-section-header">
        ${formatLabel(p.label)}
      </div>
      <div class="detail-section-body">
        <div class="section-label" style="color:${p.color}">Key Traits</div>
        ${p.traits.map(t => `<div class="trait-item">${t}</div>`).join('')}

        <div class="section-label" style="color:${p.color}">About</div>
        <div class="about-text">${p.about}</div>

        <div class="section-label" style="color:${p.color}">Feels Uncomfortable When</div>
        ${p.uncomfortable.map(t => `<div class="trait-item">${t}</div>`).join('')}
      </div>
      <div class="detail-footer" style="color:${p.color}">+ ${p.label} FAN +</div>
    </div>

    <div class="persona-nav-row">
      ${p.prev !== null
        ? `<button class="pnav-btn" onclick="showPersonaDetail(${p.prev})">← ${PERSONAS[p.prev].name}</button>`
        : '<span></span>'}
      ${p.next !== null
        ? `<button class="pnav-btn" onclick="showPersonaDetail(${p.next})">${PERSONAS[p.next].name} →</button>`
        : '<span></span>'}
    </div>

    <button class="btn-lets-start" onclick="startQuiz()">LET'S START &nbsp;→</button>
    <div class="detail-credit">S E O &nbsp; J I W O O</div>
  `;

  showScreen('screen-persona-detail');
}

// "EMOTION-DRIVEN" → "Emotion-Driven"
function formatLabel(label) {
  return label
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('-');
}

// ── QUESTION RENDERER ────────────────────
function renderQuestion() {
  const q = QUESTIONS[currentQ];

  document.getElementById('q-counter').textContent =
    `QUESTION ${currentQ + 1} OF ${QUESTIONS.length}`;
  document.getElementById('q-text').textContent = q.text;

  const list = document.getElementById('options-list');
  list.innerHTML = '';
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn' + (answers[currentQ] === i ? ' selected' : '');
    btn.textContent = opt.text;
    btn.onclick = () => selectOption(i);
    list.appendChild(btn);
  });

  const isLast = currentQ === QUESTIONS.length - 1;
  document.getElementById('next-btn').disabled = answers[currentQ] === null;
  document.getElementById('next-label').textContent = isLast ? 'SEE RESULTS' : 'NEXT';
}

function selectOption(i) {
  answers[currentQ] = i;
  document.querySelectorAll('.opt-btn').forEach((b, idx) => {
    b.classList.toggle('selected', idx === i);
  });
  document.getElementById('next-btn').disabled = false;
}

function nextQuestion() {
  if (currentQ < QUESTIONS.length - 1) {
    currentQ++;
    renderQuestion();
  } else {
    showResult();
  }
}

// ── RESULT ───────────────────────────────
function showResult() {
  // Tally scores
  const scores = {};
  PERSONAS.forEach(p => (scores[p.key] = 0));
  answers.forEach((ans, qi) => {
    if (ans !== null) scores[QUESTIONS[qi].options[ans].type]++;
  });

  const total   = Object.values(scores).reduce((a, b) => a + b, 0);
  const mainKey = Object.keys(scores).reduce((a, b) => scores[a] >= scores[b] ? a : b);
  const p       = PERSONAS.find(x => x.key === mainKey);

  // Fill result header
  const badge = document.getElementById('result-badge');
  badge.textContent      = p.label;
  badge.style.color      = p.color;
  badge.style.borderColor= p.color;

  document.getElementById('result-name').textContent      = p.name;
  document.getElementById('result-meta').textContent      = p.meta;
  document.getElementById('result-line').style.background = p.color;
  document.getElementById('result-quote').textContent     = p.quote;
  document.getElementById('result-desc').textContent      = p.about;

  // DNA bars — sorted high to low
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const barsEl = document.getElementById('dna-bars');
  barsEl.innerHTML = '';

  sorted.forEach(([key, score]) => {
    const persona = PERSONAS.find(x => x.key === key);
    const pct     = total > 0 ? Math.round((score / total) * 100) : 0;

    const row = document.createElement('div');
    row.className = 'dna-row';
    row.innerHTML = `
      <div class="dna-label-row">
        <span class="dna-name">
          ${persona.type}<span class="dna-persona-tag">(${persona.name})</span>
        </span>
        <span class="dna-pct">${pct}%</span>
      </div>
      <div class="dna-track">
        <div class="dna-fill"
             style="width:0%; background:${persona.color}"
             data-pct="${pct}">
        </div>
      </div>
    `;
    barsEl.appendChild(row);
  });

  showScreen('screen-result');

  // Animate bars after paint
  setTimeout(() => {
    document.querySelectorAll('.dna-fill').forEach(el => {
      el.style.width = el.dataset.pct + '%';
    });
  }, 120);
}

// ── SHARE ────────────────────────────────
function shareResult() {
  if (navigator.share) {
    navigator.share({ title: 'FANDOM. — My Fan Persona', url: window.location.href });
  } else {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => alert('Link copied!'))
      .catch(() => alert('Copy the URL from your address bar to share.'));
  }
}

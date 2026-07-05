const stage = document.getElementById('stage');
const receipt = document.getElementById('receipt');
const printBtn = document.getElementById('printBtn');
const printerWrap = document.querySelector('.printer-wrap');
const printerText = document.querySelector('.printer-text');
const receiptDate = document.getElementById('receiptDate');
let config = window.DIGITAL_TYPEWRITER_CONFIG || {};
let dailyData = {
  appName: config.appName,
  events: config.events || [],
  todos: config.todos || [],
};

function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(isoDate = dateKey()) {
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

function parseDisplayDate(value) {
  const trimmed = (value || '').trim();
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (!match) return trimmed;

  const day = match[1].padStart(2, '0');
  const month = match[2].padStart(2, '0');
  const year = match[3];
  return `${year}-${month}-${day}`;
}

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

function text(value, fallback) {
  return value || fallback;
}

function normalizeType(type) {
  return type === 'work' ? 'work' : 'personal';
}

function renderPersonalData() {
  const headingEl = document.querySelector('.intro h1');
  document.title = text(config.appName, document.title);
  headingEl.textContent = text(config.appName, headingEl.textContent);
  document.getElementById('receiptTitle').textContent = text(config.receiptTitle, 'My day');
  document.getElementById('eventsTitle').textContent = text(config.labels?.events, 'Events');
  document.getElementById('todosTitle').textContent = text(config.labels?.todos, 'To do list');

  const eventsList = document.getElementById('eventsList');
  eventsList.innerHTML = '';
  (config.events || []).forEach((event) => {
    const type = normalizeType(event.type);
    const item = document.createElement('li');
    item.innerHTML = `<span class="event-icon event-${type}">${type}</span><span class="label"></span><span class="time"></span>`;
    item.querySelector('.label').textContent = text(event.label, 'Untitled event');
    item.querySelector('.time').textContent = text(event.time, '');
    if (event.link) {
      const link = document.createElement('a');
      link.href = event.link;
      link.textContent = 'link';
      link.target = '_blank';
      link.rel = 'noreferrer';
      item.appendChild(link);
    }
    eventsList.appendChild(item);
  });

  const todosList = document.getElementById('todosList');
  todosList.innerHTML = '';
  (config.todos || []).forEach((todo) => {
    const type = normalizeType(todo.type);
    const item = document.createElement('li');
    item.className = 'todo';
    item.innerHTML = `<span class="todo-icon todo-${type}">${type}</span><span class="label"></span>`;
    item.querySelector('.label').textContent = text(todo.label, 'Untitled task');
    if (todo.reminderTime) {
      const time = document.createElement('span');
      time.className = 'time todo-reminder-time';
      time.textContent = todo.reminderTime;
      item.appendChild(time);
    }
    todosList.appendChild(item);
  });
}

renderPersonalData();

function attachTodoHandlers() {
  document.querySelectorAll('.todos .todo').forEach((todo) => {
    todo.addEventListener('click', (e) => {
      const willBeDone = !todo.classList.contains('done');
      todo.classList.toggle('done');
      if (willBeDone) spawnSparkles(e.clientX, e.clientY);
    });
  });
}

// --- Receipt date stamp ---
const today = new Date();
receiptDate.textContent = formatDisplayDate(dateKey(today));

// --- Typewriter heading ---
const HEADING_PREFIX = text(config.headingPrefix, "Thu's Daily ");
const ROTATING_WORDS = config.rotatingWords || ['Tasks', 'Plans', 'Summary'];
const TYPE_DELAY = 90;
const DELETE_DELAY = 60;
const HOLD_AFTER_TYPE = 1400;
const HOLD_AFTER_DELETE = 300;

const heading = document.querySelector('.intro h1');
const headingText = heading.textContent;
heading.textContent = '';

const caret = document.createElement('span');
caret.className = 'caret';
caret.textContent = '|';
heading.appendChild(caret);

function typeString(str, i, done) {
  if (i >= str.length) return done();
  caret.before(str[i]);
  setTimeout(() => typeString(str, i + 1, done), TYPE_DELAY);
}

function deleteChars(n, done) {
  if (n <= 0) return done();
  const prev = caret.previousSibling;
  if (prev) {
    if (prev.nodeType === Node.TEXT_NODE && prev.data.length > 1) {
      prev.data = prev.data.slice(0, -1);
    } else {
      prev.remove();
    }
  }
  setTimeout(() => deleteChars(n - 1, done), DELETE_DELAY);
}

function loopWord(idx) {
  const word = ROTATING_WORDS[idx % ROTATING_WORDS.length];
  typeString(word, 0, () => {
    setTimeout(() => {
      deleteChars(word.length, () => {
        setTimeout(() => loopWord(idx + 1), HOLD_AFTER_DELETE);
      });
    }, HOLD_AFTER_TYPE);
  });
}

setTimeout(() => {
  typeString(headingText, 0, () => {
    setTimeout(() => {
      const trailing = headingText.length - HEADING_PREFIX.length;
      deleteChars(trailing, () => {
        setTimeout(() => loopWord(0), HOLD_AFTER_DELETE);
      });
    }, HOLD_AFTER_TYPE);
  });
}, 2000);

// --- Printer idle / printing text ---
const eventCount = document.querySelectorAll('.events li').length;
const reactionFrame = eventCount > 3 ? 'busy day' : eventCount < 3 ? 'soft day' : null;
const IDLE_FRAMES = config.printerIdleFrames || ['print me', 'ready to print'];
if (reactionFrame) IDLE_FRAMES.push(reactionFrame);
const PRINTING_FRAMES = config.printerPrintingFrames || ['printing...', 'almost there...'];

let idleFrame = 0;
printerText.textContent = IDLE_FRAMES[0];
const idleInterval = setInterval(() => {
  idleFrame = (idleFrame + 1) % IDLE_FRAMES.length;
  printerText.textContent = IDLE_FRAMES[idleFrame];
}, 600);
let idleTextInterval = idleInterval;

// --- Todo sparkle effect lolll ---
const SPARKLE_GLYPHS = ['*', '+', 'x', '.'];
const SPARKLE_COLORS = ['#EC6E9E', '#9E6EDA', '#C76EAB', '#FFD978'];
const SPARKLES_PER_BURST = 8;

function spawnSparkles(x, y) {
  for (let i = 0; i < SPARKLES_PER_BURST; i++) {
    const sparkle = document.createElement('span');
    sparkle.className = 'sparkle';
    sparkle.textContent = randomItem(SPARKLE_GLYPHS);
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    sparkle.style.color = randomItem(SPARKLE_COLORS);
    sparkle.style.fontSize = `${12 + Math.random() * 12}px`;

    const angle = (i / SPARKLES_PER_BURST) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 32 + Math.random() * 28;
    sparkle.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    sparkle.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);

    document.body.appendChild(sparkle);
    sparkle.addEventListener('animationend', () => sparkle.remove());
  }
}

attachTodoHandlers();

// --- Daily editor ---
const editDayBtn = document.getElementById('editDayBtn');
const receiptEditBtn = document.getElementById('receiptEditBtn');
const receiptAddTodoBtn = document.getElementById('receiptAddTodoBtn');
const editorDialog = document.getElementById('editorDialog');
const editorForm = document.getElementById('editorForm');
const closeEditorBtn = document.getElementById('closeEditorBtn');
const cancelEditorBtn = document.getElementById('cancelEditorBtn');
const addEventBtn = document.getElementById('addEventBtn');
const addTodoBtn = document.getElementById('addTodoBtn');
const appNameInput = document.getElementById('appNameInput');
const eventEditorList = document.getElementById('eventEditorList');
const todoEditorList = document.getElementById('todoEditorList');
const saveStatus = document.getElementById('saveStatus');
const testNotificationBtn = document.getElementById('testNotificationBtn');

function createEventRow(event = {}) {
  const row = document.createElement('div');
  row.className = 'editor-row event-editor-row';
  row.innerHTML = `
    <select class="event-type" aria-label="Event type">
      <option value="work">Work</option>
      <option value="personal">Personal</option>
    </select>
    <input class="event-time" type="text" placeholder="09:00-10:30" aria-label="Event time" />
    <input class="event-label" type="text" placeholder="Event name" aria-label="Event name" />
    <input class="event-link" type="url" placeholder="Meeting link" aria-label="Event link" />
    <button class="row-delete" type="button" aria-label="Remove event">x</button>
  `;
  row.querySelector('.event-type').value = normalizeType(event.type);
  row.querySelector('.event-time').value = event.time || '';
  row.querySelector('.event-label').value = event.label || '';
  row.querySelector('.event-link').value = event.link || '';
  row.querySelector('.row-delete').addEventListener('click', () => row.remove());
  return row;
}

function createTodoRow(todo = {}) {
  const row = document.createElement('div');
  row.className = 'editor-row todo-editor-row';
  row.dataset.googleEventId = todo.googleEventId || '';
  row.innerHTML = `
    <select class="todo-type" aria-label="Todo type">
      <option value="work">Work</option>
      <option value="personal">Personal</option>
    </select>
    <input class="todo-date" type="text" placeholder="DD/MM/YYYY" aria-label="Todo date" />
    <input class="todo-reminder" type="time" aria-label="Todo reminder time" />
    <input class="todo-label" type="text" placeholder="Task name" aria-label="Task name" />
    <button class="row-delete" type="button" aria-label="Remove todo">x</button>
  `;
  row.querySelector('.todo-type').value = normalizeType(todo.type);
  row.querySelector('.todo-date').value = formatDisplayDate(todo.date || dateKey());
  row.querySelector('.todo-reminder').value = todo.reminderTime || '';
  row.querySelector('.todo-label').value = todo.label || '';
  row.querySelector('.row-delete').addEventListener('click', () => row.remove());
  return row;
}

function renderEditor() {
  appNameInput.value = dailyData.appName || config.appName || '';
  eventEditorList.innerHTML = '';
  todoEditorList.innerHTML = '';

  (dailyData.events || []).forEach((event) => eventEditorList.appendChild(createEventRow(event)));
  (dailyData.todos || []).forEach((todo) => todoEditorList.appendChild(createTodoRow(todo)));
}

function collectEditorData() {
  const events = [...eventEditorList.querySelectorAll('.event-editor-row')]
    .map((row) => {
      const event = {
        type: normalizeType(row.querySelector('.event-type').value),
        label: row.querySelector('.event-label').value.trim(),
        time: row.querySelector('.event-time').value.trim(),
      };
      const link = row.querySelector('.event-link').value.trim();
      if (link) event.link = link;
      return event;
    })
    .filter((event) => event.label || event.time || event.link);

  const todos = [...todoEditorList.querySelectorAll('.todo-editor-row')]
    .map((row) => {
      const todo = {
        type: normalizeType(row.querySelector('.todo-type').value),
        label: row.querySelector('.todo-label').value.trim(),
      };
      const date = parseDisplayDate(row.querySelector('.todo-date').value);
      if (date) todo.date = date;
      const reminderTime = row.querySelector('.todo-reminder').value;
      if (reminderTime) todo.reminderTime = reminderTime;
      const googleEventId = row.dataset.googleEventId;
      if (googleEventId) todo.googleEventId = googleEventId;
      return todo;
    })
    .filter((todo) => todo.label);

  return {
    ...dailyData,
    appName: appNameInput.value.trim() || config.appName,
    events,
    todos,
  };
}

async function loadEditableData() {
  if (!window.digitalTypewriter) return;
  dailyData = await window.digitalTypewriter.loadDailyData();
}

async function openEditor() {
  saveStatus.textContent = '';
  await loadEditableData();
  renderEditor();
  editorDialog.showModal();
}

async function openEditorWithNewTodo() {
  await openEditor();
  todoEditorList.appendChild(createTodoRow({
    type: 'personal',
    date: dateKey(),
    reminderTime: dailyData.reminderSettings?.defaultTime || '09:00',
  }));
  const lastInput = todoEditorList.querySelector('.todo-editor-row:last-child .todo-label');
  lastInput?.focus();
}

editDayBtn?.addEventListener('click', openEditor);
receiptEditBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  openEditor();
});
receiptAddTodoBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  openEditorWithNewTodo();
});
printerWrap?.addEventListener('click', () => {
  if (!stage.classList.contains('is-printing')) openEditor();
});

closeEditorBtn?.addEventListener('click', () => editorDialog.close());
cancelEditorBtn?.addEventListener('click', () => editorDialog.close());
addEventBtn?.addEventListener('click', () => eventEditorList.appendChild(createEventRow()));
addTodoBtn?.addEventListener('click', () => todoEditorList.appendChild(createTodoRow()));
testNotificationBtn?.addEventListener('click', async () => {
  saveStatus.textContent = 'Testing popup...';
  await window.digitalTypewriter.testTodoNotification();
  saveStatus.textContent = 'Popup sent';
});

editorForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  saveStatus.textContent = 'Saving...';

  try {
    const nextDailyData = collectEditorData();
    const nextConfig = await window.digitalTypewriter.saveDailyData(nextDailyData);
    dailyData = nextDailyData;
    config = nextConfig;
    await loadEditableData();
    renderPersonalData();
    attachTodoHandlers();
    saveStatus.textContent = 'Saved';
    setTimeout(() => editorDialog.close(), 300);
  } catch (error) {
    saveStatus.textContent = `Save failed: ${error.message}`;
  }
});

loadEditableData().catch(() => {});

Promise.all([
  loadEditableData(),
  window.digitalTypewriter?.loadDailyConfig?.(),
])
  .then(([, loadedConfig]) => {
    if (loadedConfig) config = loadedConfig;
    renderPersonalData();
    attachTodoHandlers();
  })
  .catch(() => {});

// --- Receipt wiggle ---
function wiggleReceipt() {
  receipt.classList.remove('is-wiggle');
  void receipt.offsetWidth;
  receipt.classList.add('is-wiggle');
}

receipt.addEventListener('click', (e) => {
  if (e.target.closest('.todo')) return;
  wiggleReceipt();
});

receipt.addEventListener('animationend', (e) => {
  if (e.animationName === 'receipt-wiggle') receipt.classList.remove('is-wiggle');
});

// --- Print button flow ---
function resetPrintFlow() {
  stage.classList.remove('is-printing', 'is-done');
  receipt.classList.remove('is-wiggle');
  receipt.style.transition = 'none';
  void receipt.offsetWidth;
  receipt.style.transition = '';
  if (!idleTextInterval) {
    let frame = 0;
    printerText.textContent = IDLE_FRAMES[0];
    idleTextInterval = setInterval(() => {
      frame = (frame + 1) % IDLE_FRAMES.length;
      printerText.textContent = IDLE_FRAMES[frame];
    }, 600);
  }
}

function startPrintFlow() {
  if (stage.classList.contains('is-printing')) resetPrintFlow();
  clearInterval(idleTextInterval);
  idleTextInterval = null;
  stage.classList.add('is-printing');

  let frame = 0;
  printerText.textContent = PRINTING_FRAMES[0];
  const textInterval = setInterval(() => {
    frame = 1 - frame;
    printerText.textContent = PRINTING_FRAMES[frame];
  }, 400);

  receipt.addEventListener('transitionend', function onPrintEnd(e) {
    if (e.propertyName !== 'transform') return;
    receipt.removeEventListener('transitionend', onPrintEnd);
    clearInterval(textInterval);
    stage.classList.add('is-done');

    receipt.addEventListener('transitionend', function onSettle(e2) {
      if (e2.propertyName !== 'transform') return;
      receipt.removeEventListener('transitionend', onSettle);
      wiggleReceipt();
    });
  });
}

printBtn.addEventListener('click', startPrintFlow);

window.digitalTypewriter?.onTodoReminderPrint?.(() => {
  resetPrintFlow();
  setTimeout(startPrintFlow, 350);
});

window.digitalTypewriter?.onDailyDataUpdated?.((payload) => {
  config = payload.config || config;
  dailyData = payload.dailyData || dailyData;
  renderPersonalData();
  attachTodoHandlers();
});

// --- Background sparkles ---
const BG_SPARKLE_COUNT = 90;
const bgSparkleContainer = document.querySelector('.bg-sparkles');

for (let i = 0; i < BG_SPARKLE_COUNT; i++) {
  const sparkle = document.createElement('span');
  sparkle.className = 'bg-sparkle';
  const size = 2 + Math.floor(Math.random() * 3);
  sparkle.style.width = `${size}px`;
  sparkle.style.height = `${size}px`;
  sparkle.style.left = `${Math.random() * 100}%`;
  sparkle.style.top = `${Math.random() * 100}%`;
  sparkle.style.setProperty('--dur', `${2 + Math.random() * 3}s`);
  sparkle.style.setProperty('--delay', `${Math.random() * 4}s`);
  bgSparkleContainer.appendChild(sparkle);
}

// --- Drifting decor images ---
const DECOR_IMAGES = [
  { src: 'assets/background-decors/big1.png', size: 45 },
  { src: 'assets/background-decors/big1.png', size: 65 },
  { src: 'assets/background-decors/big1.png', size: 55 },
  { src: 'assets/background-decors/big2.png', size: 40 },
  { src: 'assets/background-decors/big2.png', size: 60 },
  { src: 'assets/background-decors/big2.png', size: 70 },
  { src: 'assets/background-decors/big3.png', size: 50 },
  { src: 'assets/background-decors/big4.png', size: 35 },
  { src: 'assets/background-decors/big4.png', size: 58 },
  { src: 'assets/background-decors/big4.png', size: 66 },
  { src: 'assets/background-decors/big5.png', size: 42 },
  { src: 'assets/background-decors/Layer 5.png', size: 22, wander: true },
  { src: 'assets/background-decors/Layer 5.png', size: 18, wander: true },
  { src: 'assets/background-decors/Layer 6.png', size: 24, wander: true },
  { src: 'assets/background-decors/Layer 6.png', size: 20, wander: true },
  { src: 'assets/background-decors/Layer 7.png', size: 20, wander: true },
  { src: 'assets/background-decors/Layer 7.png', size: 26, wander: true },
  { src: 'assets/background-decors/Layer 9.png', size: 22, wander: true },
  { src: 'assets/background-decors/Layer 9.png', size: 17, wander: true },
  { src: 'assets/background-decors/Layer 10.png', size: 18, wander: true },
  { src: 'assets/background-decors/Layer 10.png', size: 24, wander: true },
  { src: 'assets/background-decors/Layer 12.png', size: 20, wander: true },
  { src: 'assets/background-decors/Layer 12.png', size: 26, wander: true },
  { src: 'assets/background-decors/Layer 13.png', size: 22, wander: true },
  { src: 'assets/background-decors/Layer 13.png', size: 18, wander: true },
  { src: 'assets/background-decors/Layer 14.png', size: 16, wander: true },
  { src: 'assets/background-decors/Layer 14.png', size: 22, wander: true },
  { src: 'assets/background-decors/Layer 15.png', size: 16, wander: true },
  { src: 'assets/background-decors/Layer 15.png', size: 20, wander: true },
  { src: 'assets/background-decors/Layer 16.png', size: 24, wander: true },
  { src: 'assets/background-decors/Layer 16.png', size: 18, wander: true },
  { src: 'assets/background-decors/Layer 17.png', size: 20, wander: true },
  { src: 'assets/background-decors/Layer 17.png', size: 25, wander: true },
  { src: 'assets/background-decors/Layer 18.png', size: 26, wander: true },
  { src: 'assets/background-decors/Layer 18.png', size: 18, wander: true },
];

const KICK_SPEED = 45;
const BOUNCE_DURATION = 0.35;
const BOUNCE_AMPLITUDE = 0.22;
const MAX_FRAME_DT = 0.05;

const viewportWidth = () => window.innerWidth;
const viewportHeight = () => window.innerHeight;

const decorContainer = document.querySelector('.bg-decors');
const decors = [];

DECOR_IMAGES.forEach((config) => {
  const el = document.createElement('img');
  el.src = config.src;
  el.alt = '';
  el.className = 'bg-decor';
  el.draggable = false;
  el.style.width = `${config.size}px`;
  el.style.height = `${config.size}px`;
  decorContainer.appendChild(el);

  const speed = 12 + Math.random() * 14;
  const angle = Math.random() * Math.PI * 2;
  const decor = {
    el,
    x: Math.random() * Math.max(0, viewportWidth() - config.size),
    y: Math.random() * Math.max(0, viewportHeight() - config.size),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: config.size / 2,
    size: config.size,
    wander: !!config.wander,
    bounceTime: 0,
  };
  decors.push(decor);

  el.addEventListener('click', (e) => {
    const cx = decor.x + decor.r;
    const cy = decor.y + decor.r;
    let dx = cx - e.clientX;
    let dy = cy - e.clientY;
    let len = Math.hypot(dx, dy);
    if (len < 0.001) {
      const a = Math.random() * Math.PI * 2;
      dx = Math.cos(a);
      dy = Math.sin(a);
      len = 1;
    }
    decor.vx = (dx / len) * KICK_SPEED;
    decor.vy = (dy / len) * KICK_SPEED;
    decor.bounceTime = BOUNCE_DURATION;
  });
});

function stepMotion(decor, dt, w, h) {
  decor.x += decor.vx * dt;
  decor.y += decor.vy * dt;

  if (decor.wander) {
    if (decor.x > w) decor.x = -decor.size;
    else if (decor.x + decor.size < 0) decor.x = w;
    if (decor.y > h) decor.y = -decor.size;
    else if (decor.y + decor.size < 0) decor.y = h;
    return;
  }

  if (decor.x < 0) { decor.x = 0; decor.vx = -decor.vx; }
  else if (decor.x + decor.size > w) { decor.x = w - decor.size; decor.vx = -decor.vx; }
  if (decor.y < 0) { decor.y = 0; decor.vy = -decor.vy; }
  else if (decor.y + decor.size > h) { decor.y = h - decor.size; decor.vy = -decor.vy; }
}

function resolveCollision(a, b) {
  const dx = (b.x + b.r) - (a.x + a.r);
  const dy = (b.y + b.r) - (a.y + a.r);
  const minD = a.r + b.r;
  const distSq = dx * dx + dy * dy;
  if (distSq >= minD * minD || distSq <= 0.0001) return;

  const dist = Math.sqrt(distSq);
  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = (minD - dist) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap;
  b.x += nx * overlap; b.y += ny * overlap;

  const dot = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (dot < 0) {
    a.vx += dot * nx; a.vy += dot * ny;
    b.vx -= dot * nx; b.vy -= dot * ny;
  }
}

function renderDecor(decor, dt) {
  let scale = 1;
  if (decor.bounceTime > 0) {
    decor.bounceTime = Math.max(0, decor.bounceTime - dt);
    const t = 1 - decor.bounceTime / BOUNCE_DURATION;
    scale = 1 + BOUNCE_AMPLITUDE * Math.sin(t * Math.PI);
  }
  decor.el.style.transform = `translate(${decor.x}px, ${decor.y}px) scale(${scale})`;
}

let decorLastTime = performance.now();
function tickDecors(now) {
  const dt = Math.min(MAX_FRAME_DT, (now - decorLastTime) / 1000);
  decorLastTime = now;
  const w = viewportWidth();
  const h = viewportHeight();

  for (const decor of decors) stepMotion(decor, dt, w, h);

  for (let i = 0; i < decors.length; i++) {
    const a = decors[i];
    if (!a.wander) {
      for (let j = i + 1; j < decors.length; j++) {
        const b = decors[j];
        if (!b.wander) resolveCollision(a, b);
      }
    }
    renderDecor(a, dt);
  }

  requestAnimationFrame(tickDecors);
}

requestAnimationFrame((t) => {
  decorLastTime = t;
  tickDecors(t);
});

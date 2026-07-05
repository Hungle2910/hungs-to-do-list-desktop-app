const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const dailyDataPath = path.join(rootDir, 'daily-data.json');
const outputPath = path.join(rootDir, 'personal-data.js');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function normalizeType(type) {
  return type === 'work' ? 'work' : 'personal';
}

function normalizeEvents(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return [{ type: 'personal', label: 'No event YAYY', time: '' }];
  }

  return events.map((event) => {
    const normalized = {
      type: normalizeType(event.type),
      label: event.label || 'Untitled event',
      time: event.time || '',
    };

    if (event.link) normalized.link = event.link;
    return normalized;
  });
}

function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isTodoForDate(todo, targetDate) {
  return !todo.date || todo.date === targetDate;
}

function normalizeTodos(todos) {
  const todayTodos = (Array.isArray(todos) ? todos : []).filter((todo) => isTodoForDate(todo, dateKey()));

  if (todayTodos.length === 0) {
    return [{ type: 'personal', label: 'Nothing to do YAYYY' }];
  }

  return todayTodos.map((todo) => ({
    type: normalizeType(todo.type),
    label: todo.label || 'Untitled task',
    reminderTime: todo.reminderTime || '',
    date: todo.date || dateKey(),
  }));
}

function toJs(value) {
  return JSON.stringify(value, null, 2);
}

function createConfig(dailyData) {
  return {
    appName: dailyData.appName || "Hung's To Do List",
    headingPrefix: dailyData.headingPrefix || "Hung's Daily ",
    rotatingWords: dailyData.rotatingWords || ['Tasks', 'Plans', 'Summary'],
    receiptTitle: dailyData.receiptTitle || 'My day',
    printerIdleFrames: dailyData.printerIdleFrames || ['print me', 'ready to print'],
    printerPrintingFrames: dailyData.printerPrintingFrames || ['printing...', 'almost there...'],
    labels: dailyData.labels || {
      events: 'Events',
      todos: 'To do list',
    },
    events: normalizeEvents(dailyData.events),
    todos: normalizeTodos(dailyData.todos),
    reminderSettings: dailyData.reminderSettings || {
      enabled: true,
      defaultTime: '09:00',
      notifyAtStartup: true,
    },
  };
}

function updatePersonalData() {
  const dailyData = readJson(dailyDataPath);
  const output = `window.DIGITAL_TYPEWRITER_CONFIG = ${toJs(createConfig(dailyData))};\n`;
  fs.writeFileSync(outputPath, output, 'utf8');
  return createConfig(dailyData);
}

if (require.main === module) {
  updatePersonalData();
  console.log(`Updated ${path.relative(rootDir, outputPath)} from ${path.relative(rootDir, dailyDataPath)}`);
}

module.exports = {
  createConfig,
  updatePersonalData,
};

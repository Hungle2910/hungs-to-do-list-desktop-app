const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const { createConfig } = require('./scripts/update-personal-data');
const { syncGoogleCalendar, syncTodosToGoogleCalendar } = require('./scripts/sync-google-calendar');

const bundledDailyDataPath = path.join(__dirname, 'daily-data.json');
const dailyDataPath = path.join(app.getPath('userData'), 'daily-data.json');
const reminderStatePath = path.join(app.getPath('userData'), 'reminder-state.json');
const reminderTimers = [];
let mainWindow;

function ensureDailyDataFile() {
  if (fs.existsSync(dailyDataPath)) return;
  fs.mkdirSync(path.dirname(dailyDataPath), { recursive: true });
  fs.copyFileSync(bundledDailyDataPath, dailyDataPath);
}

function readDailyData() {
  ensureDailyDataFile();
  return JSON.parse(fs.readFileSync(dailyDataPath, 'utf8'));
}

async function writeDailyData(data) {
  const previousData = readDailyData();
  let nextData = data;

  try {
    nextData = await syncTodosToGoogleCalendar(data, previousData);
  } catch (error) {
    console.warn(`Google Calendar todo push skipped: ${error.message}`);
  }

  fs.mkdirSync(path.dirname(dailyDataPath), { recursive: true });
  fs.writeFileSync(dailyDataPath, `${JSON.stringify(nextData, null, 2)}\n`, 'utf8');
  const config = createConfig(nextData);
  scheduleTodoReminders(readDailyData());
  return config;
}

function sendConfigUpdate(config, dailyData = readDailyData()) {
  if (!mainWindow || mainWindow.isDestroyed()) return;

  const send = () => {
    mainWindow.webContents.send('daily-data:updated', {
      config,
      dailyData,
    });
  };

  if (mainWindow.webContents.isLoading()) {
    mainWindow.webContents.once('did-finish-load', send);
  } else {
    send();
  }
}

async function syncCalendarOnStartup() {
  try {
    const settings = readDailyData().calendarSettings || {};
    if (settings.autoSyncOnStartup === false) return;

    const { config } = await syncGoogleCalendar(dailyDataPath);
    const dailyData = readDailyData();
    scheduleTodoReminders(dailyData);
    sendConfigUpdate(config, dailyData);
  } catch (error) {
    console.warn(`Google Calendar startup sync skipped: ${error.message}`);
  }
}

function readReminderState() {
  if (!fs.existsSync(reminderStatePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(reminderStatePath, 'utf8'));
  } catch {
    return {};
  }
}

function writeReminderState(state) {
  fs.mkdirSync(path.dirname(reminderStatePath), { recursive: true });
  fs.writeFileSync(reminderStatePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
}

function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseReminderTime(time) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time || '');
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function showTodoPrintPopup(todos, reminderTime, reason = 'reminder') {
  const state = readReminderState();
  const labels = todos.map((todo) => todo.label).join('|');
  const key = `${todayKey()}|${reason}|${reminderTime || 'startup'}|${labels}`;
  if (state[key]) return;

  const window = ensureWindow();
  const sendReminder = () => {
    window.show();
    if (window.isMinimized()) window.restore();
    window.focus();
    window.webContents.send('todo-reminder:print', {
      reminderTime,
      todos,
    });
  };

  if (window.webContents.isLoading()) {
    window.webContents.once('did-finish-load', sendReminder);
  } else {
    sendReminder();
  }

  state[key] = new Date().toISOString();
  writeReminderState(state);
}

function clearTodoReminderTimers() {
  while (reminderTimers.length) clearTimeout(reminderTimers.pop());
}

function scheduleTodoReminders(data) {
  clearTodoReminderTimers();

  const settings = data.reminderSettings || {};
  if (settings.enabled === false) return;

  const todos = Array.isArray(data.todos) ? data.todos : [];
  const defaultTime = settings.defaultTime || '09:00';
  const now = new Date();
  const pendingTodos = todos.filter((todo) => todo.label && (!todo.date || todo.date === todayKey()));

  if (settings.notifyAtStartup === true && pendingTodos.length > 0) {
    setTimeout(() => showTodoPrintPopup(pendingTodos, 'startup', 'startup'), 1500);
  }

  const todosByTime = new Map();
  pendingTodos.forEach((todo) => {
    const reminderTime = todo.reminderTime || defaultTime;
    if (!todosByTime.has(reminderTime)) todosByTime.set(reminderTime, []);
    todosByTime.get(reminderTime).push({ ...todo, reminderTime });
  });

  todosByTime.forEach((todosAtTime, reminderTime) => {
    const reminderDate = parseReminderTime(reminderTime);
    if (!reminderDate || reminderDate <= now) return;

    const timer = setTimeout(() => {
      showTodoPrintPopup(todosAtTime, reminderTime, 'time');
    }, reminderDate.getTime() - now.getTime());
    reminderTimers.push(timer);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 430,
    height: 680,
    minWidth: 390,
    minHeight: 560,
    title: "Hung's To Do List",
    backgroundColor: '#080B12',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'assets', 'app-icon.ico'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  return mainWindow;
}

function ensureWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) return mainWindow;
  return createWindow();
}

app.whenReady().then(() => {
  app.setAppUserModelId('com.hung.dailytasks');
  ensureWindow();
  scheduleTodoReminders(readDailyData());
  syncCalendarOnStartup();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) ensureWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('daily-data:load', () => readDailyData());
ipcMain.handle('daily-data:config', () => createConfig(readDailyData()));
ipcMain.handle('daily-data:save', (_event, data) => writeDailyData(data));
ipcMain.handle('daily-data:path', () => dailyDataPath);
ipcMain.handle('todo-notification:test', () => {
  const data = readDailyData();
  const todos = Array.isArray(data.todos) && data.todos.length > 0
    ? data.todos
    : [{ type: 'personal', label: 'This is a test todo reminder popup.' }];
  showTodoPrintPopup(todos, 'test', `test-${Date.now()}`);
  return true;
});

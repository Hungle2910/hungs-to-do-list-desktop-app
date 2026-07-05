const fs = require('fs');
const path = require('path');
const { authenticate } = require('@google-cloud/local-auth');
const { google } = require('googleapis');
const { createConfig } = require('./update-personal-data');
const { getRuntimeDailyDataPath } = require('./runtime-data-path');

const rootDir = path.resolve(__dirname, '..');
const credentialsPath = path.join(rootDir, 'config', 'google-calendar-credentials.json');
const tokenPath = path.join(rootDir, 'config', 'google-calendar-token.json');
const sourcesPath = path.join(rootDir, 'config', 'calendar-sources.json');
const dailyDataPath = getRuntimeDailyDataPath();
const scopes = [
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.events',
];

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function getClientConfig() {
  const keys = readJson(credentialsPath, null);
  if (!keys) return null;
  return keys.installed || keys.web;
}

function localDayRange(date = new Date()) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return {
    timeMin: start.toISOString(),
    timeMax: end.toISOString(),
  };
}

function futureTodoRange(date = new Date(), days = 90) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + days);
  return {
    timeMin: start.toISOString(),
    timeMax: end.toISOString(),
  };
}

function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function eventDateTimeForTodo(todo, time) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time || '');
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;

  const start = todo.date ? new Date(`${todo.date}T00:00:00`) : new Date();
  if (Number.isNaN(start.getTime())) return null;
  start.setHours(hours, minutes, 0, 0);
  return start;
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function formatTimeRange(event) {
  const startValue = event.start?.dateTime || event.start?.date;
  const endValue = event.end?.dateTime || event.end?.date;
  if (!startValue || !endValue || event.start?.date || event.end?.date) return 'All day';

  const formatter = new Intl.DateTimeFormat([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return `${formatter.format(new Date(startValue))}-${formatter.format(new Date(endValue))}`;
}

function dateKeyFromEvent(event) {
  const startValue = event.start?.dateTime || event.start?.date;
  if (!startValue) return dateKey();
  const date = new Date(startValue);
  if (Number.isNaN(date.getTime())) return startValue.slice(0, 10);
  return dateKey(date);
}

function timeFromEvent(event) {
  const startValue = event.start?.dateTime;
  if (!startValue) return '';
  const date = new Date(startValue);
  if (Number.isNaN(date.getTime())) return '';
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

async function loadAuthClient() {
  if (!fs.existsSync(credentialsPath)) {
    throw new Error(`Missing ${path.relative(rootDir, credentialsPath)}. Create an OAuth Desktop credential and save it there.`);
  }

  const clientConfig = getClientConfig();
  if (fs.existsSync(tokenPath) && clientConfig) {
    const token = readJson(tokenPath, {});
    const auth = new google.auth.OAuth2(
      clientConfig.client_id,
      clientConfig.client_secret,
      clientConfig.redirect_uris?.[0],
    );
    auth.setCredentials({
      refresh_token: token.refresh_token,
    });
    await auth.getAccessToken();
    return auth;
  }

  const auth = await authenticate({
    scopes,
    keyfilePath: credentialsPath,
  });

  if (auth.credentials && clientConfig) {
    writeJson(tokenPath, {
      type: 'authorized_user',
      client_id: clientConfig.client_id,
      client_secret: clientConfig.client_secret,
      refresh_token: auth.credentials.refresh_token,
    });
  }
  return auth;
}

async function listCalendarEvents(calendar, source, range) {
  const response = await calendar.events.list({
    calendarId: source.id,
    timeMin: range.timeMin,
    timeMax: range.timeMax,
    singleEvents: true,
    orderBy: 'startTime',
  });

  return (response.data.items || [])
    .filter((event) => event.extendedProperties?.private?.digitalTypewriterTodo !== 'true')
    .map((event) => {
    const item = {
      type: source.type === 'work' ? 'work' : 'personal',
      label: event.summary || '(No title)',
      time: formatTimeRange(event),
    };

    const link = event.hangoutLink || event.conferenceData?.entryPoints?.find((entry) => entry.uri)?.uri;
    if (link) item.link = link;
    return item;
  });
}

async function listTodoEvents(calendar, calendarId, range) {
  const response = await calendar.events.list({
    calendarId,
    timeMin: range.timeMin,
    timeMax: range.timeMax,
    singleEvents: true,
    orderBy: 'startTime',
  });

  return (response.data.items || [])
    .filter((event) => (
      event.extendedProperties?.private?.digitalTypewriterTodo === 'true'
      || /^\[Todo\]\s*/.test(event.summary || '')
    ))
    .map((event) => ({
      type: 'personal',
      label: (event.summary || '').replace(/^\[Todo\]\s*/, '') || 'Untitled task',
      date: event.extendedProperties?.private?.digitalTypewriterTodoDate || dateKeyFromEvent(event),
      reminderTime: timeFromEvent(event),
      googleEventId: event.id,
    }));
}

function mergeTodosFromCalendar(localTodos = [], calendarTodos = []) {
  const byEventId = new Map();
  const withoutIds = [];

  localTodos.forEach((todo) => {
    if (todo.googleEventId) byEventId.set(todo.googleEventId, todo);
    else withoutIds.push(todo);
  });

  calendarTodos.forEach((todo) => {
    byEventId.set(todo.googleEventId, {
      ...byEventId.get(todo.googleEventId),
      ...todo,
    });
  });

  return [...withoutIds, ...byEventId.values()];
}

async function syncGoogleCalendar(targetDailyDataPath = dailyDataPath) {
  const auth = await loadAuthClient();
  const calendar = google.calendar({ version: 'v3', auth });
  const sources = readJson(sourcesPath, [{ id: 'primary', type: 'personal' }]);
  const dailyData = readJson(targetDailyDataPath, {});
  const range = localDayRange();

  const events = [];
  for (const source of sources) {
    events.push(...await listCalendarEvents(calendar, source, range));
  }

  dailyData.events = events;
  dailyData.todos = mergeTodosFromCalendar(
    dailyData.todos || [],
    await listTodoEvents(calendar, dailyData.calendarSettings?.todoCalendarId || 'primary', futureTodoRange()),
  );
  writeJson(targetDailyDataPath, dailyData);
  return {
    config: createConfig(dailyData),
    eventCount: events.length,
  };
}

async function deleteRemovedTodoEvents(calendar, calendarId, nextData, previousData) {
  const nextIds = new Set((nextData.todos || []).map((todo) => todo.googleEventId).filter(Boolean));
  const removedIds = (previousData.todos || [])
    .map((todo) => todo.googleEventId)
    .filter((id) => id && !nextIds.has(id));

  for (const eventId of removedIds) {
    try {
      await calendar.events.delete({ calendarId, eventId });
    } catch (error) {
      if (error.code !== 404 && error.status !== 404) throw error;
    }
  }
}

async function upsertTodoEvent(calendar, calendarId, todo, settings) {
  const reminderTime = todo.reminderTime || settings.defaultTime || '09:00';
  const startDate = eventDateTimeForTodo(todo, reminderTime);
  if (!startDate) return todo;

  const durationMinutes = Number(settings.todoDurationMinutes || 30);
  const endDate = addMinutes(startDate, Number.isFinite(durationMinutes) ? durationMinutes : 30);
  const event = {
    summary: `[Todo] ${todo.label}`,
    description: 'Created by Hung\'s To Do List.',
    start: {
      dateTime: startDate.toISOString(),
    },
    end: {
      dateTime: endDate.toISOString(),
    },
    extendedProperties: {
      private: {
        digitalTypewriterTodo: 'true',
        digitalTypewriterTodoDate: todo.date || dateKey(),
      },
    },
  };

  if (todo.googleEventId) {
    try {
      const response = await calendar.events.update({
        calendarId,
        eventId: todo.googleEventId,
        requestBody: event,
      });
      return { ...todo, googleEventId: response.data.id };
    } catch (error) {
      if (error.code !== 404 && error.status !== 404) throw error;
    }
  }

  const response = await calendar.events.insert({
    calendarId,
    requestBody: event,
  });
  return { ...todo, googleEventId: response.data.id };
}

async function syncTodosToGoogleCalendar(nextData, previousData = {}) {
  const settings = nextData.calendarSettings || {};
  if (settings.autoPushTodosToCalendar === false) return nextData;

  const auth = await loadAuthClient();
  const calendar = google.calendar({ version: 'v3', auth });
  const calendarId = settings.todoCalendarId || 'primary';
  const reminderSettings = nextData.reminderSettings || {};

  await deleteRemovedTodoEvents(calendar, calendarId, nextData, previousData);

  const todos = [];
  for (const todo of nextData.todos || []) {
    if (!todo.label) continue;
    todos.push(await upsertTodoEvent(calendar, calendarId, todo, reminderSettings));
  }

  return {
    ...nextData,
    todos,
  };
}

if (require.main === module) {
  syncGoogleCalendar()
    .then(({ eventCount }) => {
      console.log(`Synced ${eventCount} Google Calendar event(s) into ${dailyDataPath}`);
    })
    .catch((error) => {
      console.error(error.message);
      process.exit(1);
    });
}

module.exports = {
  syncGoogleCalendar,
  syncTodosToGoogleCalendar,
};

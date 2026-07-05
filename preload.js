const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('digitalTypewriter', {
  loadDailyData: () => ipcRenderer.invoke('daily-data:load'),
  loadDailyConfig: () => ipcRenderer.invoke('daily-data:config'),
  saveDailyData: (data) => ipcRenderer.invoke('daily-data:save', data),
  getDailyDataPath: () => ipcRenderer.invoke('daily-data:path'),
  testTodoNotification: () => ipcRenderer.invoke('todo-notification:test'),
  onTodoReminderPrint: (callback) => {
    ipcRenderer.on('todo-reminder:print', (_event, payload) => callback(payload));
  },
  onDailyDataUpdated: (callback) => {
    ipcRenderer.on('daily-data:updated', (_event, payload) => callback(payload));
  },
});

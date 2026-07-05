const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const bundledDailyDataPath = path.join(rootDir, 'daily-data.json');

function getRuntimeDataDir() {
  if (process.platform === 'win32' && process.env.APPDATA) {
    return path.join(process.env.APPDATA, 'hungs-to-do-list');
  }

  if (process.env.XDG_CONFIG_HOME) {
    return path.join(process.env.XDG_CONFIG_HOME, 'hungs-to-do-list');
  }

  return path.join(process.env.HOME || rootDir, '.config', 'hungs-to-do-list');
}

function getRuntimeDailyDataPath() {
  return path.join(getRuntimeDataDir(), 'daily-data.json');
}

module.exports = {
  bundledDailyDataPath,
  getRuntimeDataDir,
  getRuntimeDailyDataPath,
  rootDir,
};

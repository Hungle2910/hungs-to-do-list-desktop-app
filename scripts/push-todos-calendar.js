const fs = require('fs');
const { syncTodosToGoogleCalendar } = require('./sync-google-calendar');
const { getRuntimeDailyDataPath } = require('./runtime-data-path');

const dailyDataPath = getRuntimeDailyDataPath();

async function main() {
  const dailyData = JSON.parse(fs.readFileSync(dailyDataPath, 'utf8'));
  const nextData = await syncTodosToGoogleCalendar(dailyData, dailyData);
  fs.writeFileSync(dailyDataPath, `${JSON.stringify(nextData, null, 2)}\n`, 'utf8');
  console.log(`Pushed ${(nextData.todos || []).length} todo(s) to Google Calendar`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

# Hung's To Do List

<p align="center">
  <img src="assets/todo-list-icon.png" alt="Hung's To Do List app icon" width="128" />
</p>

<p align="center">
  <strong>A playful pixel-art desktop todo app with Google Calendar sync, daily reminders, and a tiny printer-inspired workflow.</strong>
</p>

<p align="center">
  <img alt="Electron" src="https://img.shields.io/badge/Electron-Desktop_App-47848F?style=for-the-badge&logo=electron&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111" />
  <img alt="Google Calendar" src="https://img.shields.io/badge/Google_Calendar-Sync-4285F4?style=for-the-badge&logo=googlecalendar&logoColor=white" />
  <img alt="Windows" src="https://img.shields.io/badge/Windows-Shortcut_Ready-0078D4?style=for-the-badge&logo=windows&logoColor=white" />
</p>

---

## 🎯 Project Goals, Audience & Features / Mục tiêu, Đối tượng & Tính năng

### 🇺🇸 English Version

#### 1. Purpose & Goals
**Hung's To Do List** is a playful, lightweight desktop todo application designed to make daily task planning engaging. It features a retro pixel-art printer UI and automates workflow synchronization with Google Calendar.

#### 2. Key Problems Solved & Target Audience
*   **For Individual Users (Focus & Automation):**
    *   *Problem:* Clunky, overly complex todo apps that distract users and require manual calendar input.
    *   *Solution:* A calculator-sized, distraction-free desktop interface that lets you plan today's tasks, "print" a virtual pixel-art receipt, receive automated daily reminder popups, and automatically sync todos as **Google Calendar** events.

#### 3. Core Features
*   **Pixel-Art Printer Interface:** Playful animated printing workflow to output daily receipts.
*   **Google Calendar Sync:** Automatic read/write integration (adds, updates, or deletes corresponding Google Calendar events).
*   **Windows Daily Reminders:** Automatically runs the app via a scheduled task at a customized time.
*   **Local Persistent Storage:** Keeps data stored securely outside the build folder so app updates don't reset tasks.

---

### 🇻🇳 Bản tiếng Việt

#### 1. Mục đích & Mục tiêu dự án
**Hung's To Do List** là ứng dụng ghi chú công việc cá nhân (todo) gọn nhẹ chạy trên màn hình desktop, được thiết kế theo phong cách giao diện máy in pixel-art cổ điển giúp việc lập kế hoạch ngày trở nên thú vị và tự động đồng bộ lịch trình với Google Calendar.

#### 2. Vấn đề giải quyết & Đối tượng hướng tới
*   **Đối với Người dùng cá nhân (Tập trung & Tự động hóa):**
    *   *Vấn đề:* Các ứng dụng quản lý công việc quá phức tạp, gây xao nhãng và phải mất công nhập lại lịch vào Google Calendar.
    *   *Giải pháp:* Giao diện nhỏ gọn như một chiếc máy tính bỏ túi giúp điền nhanh nhiệm vụ ngày, "in" hóa đơn công việc ảo, tự động nhắc nhở qua cửa sổ pop-up hàng ngày và đồng bộ tức thì lên **Google Calendar**.

#### 3. Các tính năng cốt lõi
*   **Giao diện máy in Pixel-Art:** Hiệu ứng in hóa đơn nhiệm vụ sinh động, trực quan.
*   **Đồng bộ hóa Google Calendar:** Tự động tạo, chỉnh sửa hoặc xóa sự kiện tương ứng trên lịch Google cá nhân.
*   **Nhắc nhở hàng ngày trên Windows:** Hỗ trợ cài đặt script tự động khởi chạy app nhắc việc vào khung giờ cố định.
*   **Lưu trữ bảo mật cục bộ:** Lưu trữ dữ liệu ngoài thư mục cài đặt giúp bảo vệ công việc của bạn khi cập nhật ứng dụng.

---

> Project ToDoList Apllication Do For Fun.

Hung's To Do List is a compact desktop productivity app designed around a pixel-art printer interface and a focused daily planning workflow. It lets you add, edit, delete, print, and schedule tasks from a small desktop window while keeping those todos synced with Google Calendar.

The app is intentionally simple: open it, type today's work, print your task receipt, and move on with your day.

## Preview

| Printer Screen | App Icon | Print Button |
| --- | --- | --- |
| <img src="assets/printer.png" alt="Pixel printer interface" width="220" /> | <img src="assets/todo-list-icon.png" alt="Todo list icon" width="140" /> | <img src="assets/button.png" alt="Print button" width="180" /> |

| Personal Todo | Work Todo | Personal Event | Work Event |
| --- | --- | --- | --- |
| <img src="assets/todo-personal-label.png" alt="Personal todo label" width="120" /> | <img src="assets/todo-work-label.png" alt="Work todo label" width="120" /> | <img src="assets/event-personal-label.png" alt="Personal event label" width="120" /> | <img src="assets/event-work-label.png" alt="Work event label" width="120" /> |

## Table Of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Desktop Build](#desktop-build)
- [Desktop Shortcut](#desktop-shortcut)
- [Daily Reminder](#daily-reminder)
- [Data Storage](#data-storage)
- [Google Calendar Integration](#google-calendar-integration)
- [Configuration](#configuration)
- [Available Scripts](#available-scripts)
- [Security And Privacy](#security-and-privacy)
- [Troubleshooting](#troubleshooting)
- [Roadmap Ideas](#roadmap-ideas)

## Features

- Compact Electron desktop app for Windows.
- Pixel-art printer interface with animated print flow.
- Dark desktop-focused visual style.
- Calculator-sized default window for quick daily use.
- Add, edit, and delete todos directly inside the app.
- Manage tasks for today or future dates.
- Printed receipt view for the current day's schedule.
- `DD/MM/YYYY` date input in the UI.
- Persistent runtime storage outside the source/build folder.
- Google Calendar read/write sync.
- Todo creation pushes a `[Todo] ...` event to Google Calendar.
- Todo edits update the matching Calendar event.
- Todo deletion removes the matching Calendar event.
- Startup sync imports existing app-created Google Calendar todo events.
- Daily desktop popup reminder.
- Windows desktop shortcut with a custom todo-list icon.
- Private credentials are excluded from Git.

## Tech Stack

| Area | Technology |
| --- | --- |
| Desktop runtime | Electron |
| UI | HTML, CSS, JavaScript |
| Calendar sync | Google Calendar API |
| Auth | OAuth Desktop Client |
| Packaging | Electron Builder |
| Automation | PowerShell scripts |
| Storage | JSON runtime data file |

## Project Structure

```text
.
|-- assets/
|   |-- app-icon.ico
|   |-- button.png
|   |-- printer.png
|   |-- todo-list-icon.png
|   |-- event-personal-label.png
|   |-- event-work-label.png
|   |-- todo-personal-label.png
|   |-- todo-work-label.png
|   `-- background-decors/
|-- config/
|   |-- README.md
|   `-- calendar-sources.json
|-- scripts/
|   |-- create-desktop-shortcut.ps1
|   |-- push-todos-calendar.js
|   |-- runtime-data-path.js
|   |-- setup-daily-sync.ps1
|   |-- setup-reminder-app.ps1
|   |-- sync-google-calendar.js
|   `-- update-personal-data.js
|-- daily-data.json
|-- index.html
|-- main.js
|-- package.json
|-- preload.js
|-- script.js
`-- styles.css
```

## Getting Started

### Requirements

- Windows 10 or Windows 11
- Node.js 18 or newer
- npm
- Git
- GitHub CLI, optional but useful for publishing
- Google Cloud project, only required for Google Calendar sync

### Install Dependencies

```bash
npm install
```

### Run In Development

```bash
npm start
```

The development app runs with Electron and loads the local project files.

## Desktop Build

Create a Windows desktop build:

```bash
npm run build
```

The packaged executable is generated at:

```text
dist/win-unpacked/Hung's To Do List.exe
```

## Desktop Shortcut

Create or refresh the Windows desktop shortcut:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\create-desktop-shortcut.ps1
```

The shortcut opens the packaged app directly:

```text
Hung's To Do List.lnk
```

## Daily Reminder

Install the daily reminder scheduled task:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-reminder-app.ps1
```

Default behavior:

- Opens the app every day at `08:00`.
- Prints the tasks for the current date.
- Uses the printer UI as the reminder popup.

Todo reminder defaults live in `daily-data.json`:

```json
{
  "reminderSettings": {
    "enabled": true,
    "defaultTime": "09:00",
    "notifyAtStartup": false,
    "startupTitle": "Today's to-do list"
  }
}
```

## Data Storage

The app keeps user data outside the project directory so builds and source updates do not reset your tasks.

Runtime data path on Windows:

```text
%APPDATA%\hungs-to-do-list\daily-data.json
```

Example resolved path:

```text
C:\Users\<Your Name>\AppData\Roaming\hungs-to-do-list\daily-data.json
```

The repository also contains `daily-data.json` as the default template used for first launch.

## Google Calendar Integration

The app can read daily events from Google Calendar and push todos as Calendar events.

### Private Files

These files are private and ignored by Git:

```text
config/google-calendar-credentials.json
config/google-calendar-token.json
```

Never commit them to a public repository.

### Enable Google Calendar API

1. Open Google Cloud Console.
2. Select or create a Google Cloud project.
3. Go to **APIs & Services**.
4. Enable **Google Calendar API**.

### Configure OAuth

1. Open **Google Auth Platform**.
2. Configure the consent screen.
3. Choose **External** for personal Gmail accounts.
4. Add yourself as a test user if the app is still in testing mode.
5. Add the Calendar scopes listed below.

Required scopes:

```text
https://www.googleapis.com/auth/calendar.readonly
https://www.googleapis.com/auth/calendar.events
```

### Create OAuth Desktop Credentials

1. Go to **APIs & Services > Credentials**.
2. Click **Create Credentials**.
3. Choose **OAuth client ID**.
4. Application type: **Desktop app**.
5. Download the JSON file.
6. Rename it to:

```text
google-calendar-credentials.json
```

7. Place it here:

```text
config/google-calendar-credentials.json
```

### Authenticate

Run:

```bash
npm run sync-google
```

On first run, a Google sign-in page opens. After login, the app saves an OAuth token locally:

```text
config/google-calendar-token.json
```

## Configuration

### App Text And Defaults

Edit `daily-data.json`:

```json
{
  "appName": "Hung's To Do List",
  "headingPrefix": "Hung's Daily ",
  "receiptTitle": "Today's Tasks",
  "rotatingWords": ["Today", "Goals", "Notes"]
}
```

### Todo Shape

```json
{
  "type": "personal",
  "label": "Plan today",
  "date": "2026-06-03",
  "reminderTime": "09:00"
}
```

Fields:

- `type`: `personal` or `work`
- `label`: task title
- `date`: internal storage date, `YYYY-MM-DD`
- `reminderTime`: 24-hour time, for example `16:30`
- `googleEventId`: automatically added after Calendar sync

The UI displays dates as `DD/MM/YYYY`.

### Calendar Sources

Edit `config/calendar-sources.json`:

```json
[
  {
    "id": "primary",
    "type": "personal",
    "name": "Primary calendar"
  }
]
```

Use `primary` for the default Google Calendar or replace it with a specific calendar ID.

### Calendar Todo Settings

```json
{
  "calendarSettings": {
    "autoSyncOnStartup": true,
    "autoPushTodosToCalendar": true,
    "todoCalendarId": "primary",
    "todoDurationMinutes": 30
  }
}
```

When pushed to Google Calendar, todos are created as events named:

```text
[Todo] Task name
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm start` | Run the Electron app in development mode. |
| `npm run build` | Package the Windows desktop app. |
| `npm run update-data` | Rebuild `personal-data.js` from `daily-data.json`. |
| `npm run sync-google` | Pull Calendar events and app-created todo events. |
| `npm run push-todos` | Push local todos to Google Calendar. |
| `scripts/create-desktop-shortcut.ps1` | Create a Windows desktop shortcut. |
| `scripts/setup-reminder-app.ps1` | Register the daily Windows reminder task. |
| `scripts/setup-daily-sync.ps1` | Register an optional daily sync task. |

## Security And Privacy

This project is designed to keep secrets out of Git.

The `.gitignore` excludes:

```text
node_modules/
dist/
config/google-calendar-credentials.json
config/google-calendar-token.json
```

Before publishing, verify:

```bash
git status --short --ignored
git grep -n "refresh_token\|client_secret"
```

Only example paths and code references should appear in tracked files.

## Troubleshooting

### The app shows default tasks after rebuild

The live task data is stored in `%APPDATA%\hungs-to-do-list\daily-data.json`, not in the project folder. Make sure sync scripts and the packaged app are using the same runtime data path.

### Google says access is blocked

Check the OAuth consent screen:

- User type should be compatible with your account.
- Your email must be added as a test user when the app is in testing mode.
- The OAuth Desktop credential must be downloaded and saved in `config/google-calendar-credentials.json`.

### Todos duplicate in Google Calendar

Each synced todo stores a `googleEventId`. If this ID is removed from the local runtime data file, the app may create a new Calendar event.

### The shortcut does not open the latest app

Rebuild and recreate the shortcut:

```bash
npm run build
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\create-desktop-shortcut.ps1
```

## Roadmap Ideas

- Add recurring todo templates.
- Add theme presets.
- Add task completion persistence.
- Add a settings screen for reminder time.
- Add packaged installer output.
- Add screenshots or a short demo GIF.

## License

This project is currently maintained for personal learning, experimentation, and fun. Add a license file before using it as an open-source template for broader distribution.


# Calendar sync config

## Google Calendar credentials

To enable Google Calendar sync, create an OAuth Desktop credential in Google Cloud Console and save it here:

```text
config/google-calendar-credentials.json
```

This file is private and should not be committed to GitHub.

## Calendar sources

Edit `calendar-sources.json` to choose which calendars to read:

```json
[
  {
    "id": "primary",
    "type": "personal",
    "name": "Primary calendar"
  }
]
```

Use `type: "work"` or `type: "personal"`.

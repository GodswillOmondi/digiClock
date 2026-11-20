# DigiClock

![DigiClock display](assets/full.png)

![DigiClock settings](assets/config.png)

DigiClock is a fullscreen digital clock and timekeeping toolkit built with Expo, React Native, and Expo Router. It runs as a mobile app, a web app, and a Windows desktop app packaged with Electron. The Android preview profile produces a standalone APK.

## Features

### Main clock

- Black fullscreen display with a large `HH:MM:SS` clock and a date line (`DAY - MONTH DATE, YEAR`).
- DSEG7 and DSEG14 fonts, with no text glow.
- 12-hour and 24-hour modes. The default is 24-hour time.
- Six LED color presets and a custom hex color. Color and time format are saved on the device.
- Auto-hiding controls.
- Clock updates align to system-second boundaries while the clock route and app are active.
- The screen stays awake while the main clock is focused and the app is active.

### Timekeeping tools

- **Timer** - Set hours, minutes, and seconds. The countdown updates at the displayed-second boundary and can schedule a notification for when it finishes. Android may request notification and exact-alarm access. Electron uses a desktop notification.
- **Stopwatch** - Centisecond display with start, pause, reset, and lap recording. Its display updates while the stopwatch route is focused.
- **World clock** - Browse 32 built-in cities and time zones, save cities locally, and swipe between saved clocks. The city list works offline.

The app does not require a backend. Clock preferences, saved world-clock cities, and the selected city are stored locally.

## Run locally

Install dependencies with `npm install`, then start the Expo development server:

```bash
npm start
```

Other development commands:

```bash
npm run android          # Open the Android development target
npm run ios              # Open the iOS development target
npm run web              # Run in a browser
npm run mobile:tunnel    # Expo tunnel, useful for Android devices over WSL2
```

## Build

### Android APK

The EAS `preview` profile creates an internal-distribution APK:

```bash
npx eas-cli@latest login
npm run apk:build
```

### Windows desktop

Build the web export, package the unpacked Electron app, and copy it to the Windows Desktop:

```bash
npm run desktop:build:win
```

The current script copies the build to `C:\Users\godsw\Desktop\DigiClock`. Launch `DigiClock.exe` from the native Windows filesystem. Windows 10 may block Chromium’s renderer or GPU sandbox when the executable runs directly from a WSL2 UNC path such as `\\wsl.localhost\...`.

- Press **F11** to toggle fullscreen.
- Press **Escape** to exit fullscreen.

To export only the web bundle:

```bash
npm run desktop:export
```

### Checks

```bash
npx expo lint
npx tsc --noEmit
```

## Project layout

- `src/app/` - Expo Router routes for the main clock, timer, stopwatch, and world clock.
- `src/components/` - Clock display, startup settings, tool picker, and shared tool layout.
- `src/hooks/` - System clock synchronization and saved clock preferences.
- `src/providers/TimerProvider.tsx` - Shared timer state and countdown scheduling.
- `src/lib/timerAlerts.ts` - Android notification and Electron desktop alert integration.
- `src/constants/` - LED colors and the offline city/time-zone list.
- `assets/fonts/` - DSEG display fonts; `assets/digiclock-splash.mp4` is the startup video.
- `electron/` - Electron main process and isolated preload bridge for fullscreen, timer alerts, and display-sleep control.
- `eas.json` - EAS development, preview APK, and production profiles.

## Desktop packaging details

Electron serves the exported `dist/` files from a local loopback HTTP server. The build unpacks `dist/**/*` from the ASAR archive so the server can read static assets and fonts. Keep the `asarUnpack` setting in `package.json` aligned with the path resolved in `electron/main.cjs`.

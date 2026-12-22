# AETHERLOCK (Athorlok)

AETHERLOCK is an Android paranormal investigation app. It is an Expo / React Native project, so the easiest way to run it is on a phone with Expo Go. You do not need Android Studio for that path.

The main screen shows a camera viewport, analog sensor dials, a spirit box, and a session archive. Session logs stay on the device. The optional FastAPI backend is not required to use the app.

## Easiest Android setup: Expo Go

1. Install [Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent) from the Play Store. Use a current Expo Go that supports SDK 54.
2. On your computer, from the repository root:

```bash
cd frontend
yarn install
yarn start
```

3. Scan the QR code with Expo Go.
4. Allow camera, microphone, and motion access when the app asks.

If the phone and computer are not on the same Wi-Fi, use:

```bash
cd frontend
yarn start --tunnel
```

That is the setup to try first. Android Studio, Gradle, and a local emulator are only needed if you want to build an APK yourself.

### npm

```bash
cd frontend
npm install
npx expo start
```

## Requirements for the Expo Go path

- Node.js 20.19.4 or newer
- Yarn 1.22, or npm
- An Android phone with Expo Go
- The phone and computer on the same network, unless you use `--tunnel`

## Optional: build a debug APK

This path needs JDK 17 and the Android SDK.

```bash
cd frontend
yarn install
npx expo prebuild --platform android
cd android
./gradlew assembleDebug
```

The APK is written to `frontend/android/app/build/outputs/apk/debug/app-debug.apk`. Install it on a phone with:

```bash
adb install frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

GitHub Actions also builds this APK on push and attaches it as the `aetherlock-debug-apk` artifact.

## Optional: web preview

The same Expo project can open in a browser, but camera and sensors are limited there.

```bash
cd frontend
yarn install
yarn web
```

Then open [http://localhost:8081](http://localhost:8081).

## Optional backend

```bash
cd backend
python3 -m pip install -r requirements.txt
cp .env.example .env
python3 -m uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

- `GET /api/` starts even when MongoDB is not configured.
- Status routes need `MONGO_URL` and `DB_NAME`. If those are missing, the API returns HTTP 503.

See `backend/.env.example`. Do not commit a real `.env` file.

## What you need to provide

- An Android phone with Expo Go for the easy path
- Camera, microphone, and motion permission on the phone
- JDK 17 and the Android SDK only if you are building an APK locally
- For the optional backend: MongoDB, plus `MONGO_URL` and `DB_NAME` in `backend/.env`

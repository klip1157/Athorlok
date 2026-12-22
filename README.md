# AETHERLOCK (Athorlok)

AETHERLOCK is a standalone Android paranormal investigation app. Install the APK on a phone and open it. Expo Go is not required.

The main screen shows a camera viewport, analog sensor dials, a spirit box, and a session archive. Session logs stay on the device. The optional FastAPI backend is not required to use the app.

The spirit box sweeps an FM-style channel display, plays radio static, and listens on the microphone. Words on the readout are transcripts of audio the phone actually heard. Headphones help keep the speaker static from feeding back into the mic.

When the app opens, it shows an investigational notice. The notice says the app is for paranormal investigational use, that some readings can be false, and that findings need to be double-checked. The instrument opens after that notice is acknowledged.

The field monitor holds the EMF, EVP, radar, and log tools. The SLS camera is a separate screen. Both screens share the spirit box, and the EMF, EVP, FORM, and BOX lamps flash when those readings are active.

On the phone, the camera screen tracks a humanoid body and draws the joints it finds. An empty view stays empty. Point it at a person to confirm the lock before treating any other outline as a finding.

The field bulletin board is a separate screen for posting reports and replies. It needs the backend running, and a phone build needs `EXPO_PUBLIC_API_URL` set to that server. Board posts are reports to recheck.

## Install the standalone APK

1. Download `aetherlock-standalone-apk` from the latest successful [Android Build Workflow](https://github.com/klip1157/Athorlok/actions/workflows/android_build.yml) run.
2. Unzip it and copy `app-release.apk` to the phone.
3. Allow installs from that source if Android asks.
4. Open AETHERLOCK and grant camera, microphone, and motion permission.

This release APK is signed with the debug keystore so it can be sideloaded. It is not a Play Store build.

## Build the standalone APK locally

This path needs Node.js 22 or newer, JDK 17, and the Android SDK.

```bash
cd frontend
yarn install
yarn apk
```

The APK is written to `frontend/android/app/build/outputs/apk/release/app-release.apk`.

## Optional: Expo Go for development

Expo Go is only needed if you want live reload while editing the code.

```bash
cd frontend
yarn install
yarn start
```

Scan the QR code with Expo Go. Use `yarn start --tunnel` if the phone cannot reach the computer.

## Optional: web preview

```bash
cd frontend
yarn install
yarn web
```

Then open [http://localhost:8081](http://localhost:8081). Camera and sensors are limited in a desktop browser.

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

- An Android phone to install the APK
- Camera, microphone, and motion permission on the phone
- Node.js 22, JDK 17, and the Android SDK only if you are building the APK yourself
- For the optional backend: MongoDB, plus `MONGO_URL` and `DB_NAME` in `backend/.env`

# Installation mobile

## Prérequis

- Node.js LTS
- Expo CLI via `npx expo`
- Backend Django lancé sur `http://127.0.0.1:8000`
- Expo Go pour un test rapide, ou un dev build pour la voix native et FCM complet

## Installation

```bash
cd mobile-cabinet-patient
npm install
npm start
```

Pour Android:

```bash
npm run android
```

Pour iOS:

```bash
npm run ios
```

Pour Web:

```bash
npm run web
```

## Configuration API

L’URL API par défaut est définie dans `app.json`:

```json
{
  "expo": {
    "extra": {
      "apiBaseUrl": "http://127.0.0.1:8000/api"
    }
  }
}
```

Sur un téléphone physique, remplacez `127.0.0.1` par l’adresse IP locale de votre PC, par exemple:

```json
"apiBaseUrl": "http://192.168.1.20:8000/api"
```

## Notifications

L’app utilise `expo-notifications` pour les rappels locaux de rendez-vous. Pour Firebase Cloud Messaging en production:

1. Créez un projet Firebase.
2. Ajoutez les apps Android/iOS.
3. Placez `google-services.json` et `GoogleService-Info.plist` dans le projet.
4. Ajoutez les plugins/configs Firebase Expo ou utilisez un dev build EAS.
5. Envoyez le token au backend via un endpoint de device token si vous ajoutez l’envoi serveur.

## Reconnaissance vocale

`src/services/speechService.js` contient un fallback Expo. Pour activer la reconnaissance vocale native:

```bash
npm install @react-native-voice/voice
npx expo prebuild
```

Puis implémentez l’appel natif dans `speechService.js`. Expo Go ne charge pas ce module natif sans dev build.

## Endpoints Django ajoutés

- `GET /api/mobile/patient/profile/`
- `GET /api/mobile/patient/appointments/upcoming/`
- `GET /api/mobile/patient/appointments/past/`
- `GET /api/mobile/patient/consultations/latest/`
- `POST /api/mobile/patient/chatbot/voice/`
- `GET /api/mobile/admin/stats/daily/`
- `GET /api/mobile/admin/stats/monthly/`
- `GET /api/mobile/admin/stats/doctors/`
- `GET/POST/PATCH/DELETE /api/disponibilites/`

L’annulation de rendez-vous existait déjà:

- `POST /api/rendez-vous/{id}/cancel/`

## Vérification

```bash
cd backend
..\.venv\Scripts\python.exe manage.py check

cd ..\mobile-cabinet-patient
npm run lint
```

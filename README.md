# UM6P Event

Web application for consulting and voting on student events at University Mohammed VI Polytechnic (UM6P), built with Vue 3, Vite, and Firebase.

Live deployment: https://um6p-events-tp6-ensas.web.app

## Overview

Students sign in with a university email address (`@um6p.ma`, `@uca.ac.ma`, `@edu.uca.ac.ma`) or Google OAuth to browse proposed campus events, submit new proposals, and cast a single `yes` or `no` vote per event in real time.

## Screenshots

Login view:

[screen1]

Registration view:

[screen2]

Events dashboard:

[screen3]

Event proposal modal:

[screen4]

## Architecture

- **Authentication (`src/composables/useAuth.js`)**: Handles Firebase Email/Password authentication, Google OAuth, institutional domain validation, and Vue Router navigation guards.
- **Real-time data (`src/composables/useEvents.js`)**: Subscribes to the `events` and `votes` Firestore collections with `onSnapshot` for live updates across clients.
- **Single-vote enforcement (`firestore.rules`)**: Votes are written inside a Firestore transaction (`runTransaction`) using deterministic document IDs (`{eventId}_{userId}`). Server-side security rules verify document non-existence on creation, forbid updates and deletions on `votes`, and restrict `events` updates to single-step counter increments (`yesVotes` or `noVotes`).

## Data Model

`events/{eventId}`

| Field | Type | Notes |
| :--- | :--- | :--- |
| `title` | `string` | Event title |
| `description` | `string` | Event description |
| `img` | `string` | Cover image URL |
| `date` | `string` | ISO 8601 date string |
| `isFree` | `boolean` | Whether entry is free |
| `Price` | `number` | Price in MAD (`0` if free) |
| `yesVotes` | `number` | Favorable vote count |
| `noVotes` | `number` | Unfavorable vote count |
| `createdAt` | `string` | ISO 8601 timestamp |
| `updatedAt` | `string` | ISO 8601 timestamp |

`votes/{eventId}_{userId}`

| Field | Type | Notes |
| :--- | :--- | :--- |
| `eventId` | `string` | Referenced event ID |
| `userId` | `string` | Firebase Auth UID |
| `vote` | `'yes' \| 'no'` | Recorded vote |
| `createdAt` | `string` | ISO 8601 timestamp |

## Project Structure

```text
src/
  assets/          Static styles, branding, and login background video
  components/      NavbarHeader, EventCard, CreateEventModal
  composables/     useAuth and useEvents state & Firestore logic
  data/            Initial sample events dataset
  firebase/        Firebase SDK configuration
  router/          Route definitions and auth guards
  views/           AuthView and EventsView
firebase.json      Firebase Hosting and Firestore configuration
firestore.rules    Firestore security rules
```

## Development

Requirements: Node.js 18+ and `firebase-tools` (for deployment).

```bash
git clone https://github.com/ChnitfaMarwane/UM6P-EVENT.git
cd UM6P-EVENT
npm install
npm run dev
```

Build and deploy:

```bash
npm run build
firebase deploy
```

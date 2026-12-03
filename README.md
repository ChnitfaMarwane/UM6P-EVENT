<div align="center">

# 🎓 UM6P Campus Pulse — Student Events & Voting Portal

**Real-time campus event consultation and student voting platform built for the University Mohammed VI Polytechnic (UM6P) student community.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Firebase_Hosting-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://um6p-events-tp6-ensas.web.app)
[![Vue 3](https://img.shields.io/badge/Vue.js-3.5-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-11.3-DD2C00?style=for-the-badge&logo=firebase&logoColor=white)](https://firebase.google.com/)

🔗 **Live Portal:** [https://um6p-events-tp6-ensas.web.app](https://um6p-events-tp6-ensas.web.app)

</div>

---

## ✨ Overview

**UM6P-EVENT** (*UM6P Campus Pulse*) empowers university students to discover upcoming cultural, tech, scientific, and sports initiatives across UM6P campuses (**Benguerir · Rabat · Laâyoune**), propose new event concepts, and cast real-time **Yes / No** votes to shape the official student life calendar.

Designed with an immersive **full-viewport video backdrop** and **glassmorphic UI** on the authentication portal, paired with a clean, responsive dashboard powered by **Cloud Firestore real-time listeners** and **atomic vote transactions**.

---

## 📸 Screenshots

### 1. Immersive Login Portal (Video Backdrop & Glassmorphic UI)
[screen1]

### 2. Student Registration & University Domain Validation
[screen2]

### 3. Live Events Consultation & Real-Time Voting Dashboard
[screen3]

### 4. Propose a New Campus Event Modal
[screen4]

---

## 🚀 Key Features

- **🔐 University-Restricted Authentication (`useAuth.js`)**
  - Supports **Email / Password** sign-in & registration as well as **Google OAuth** (`signInWithPopup`).
  - Instant client-side validation restricting email registration/login to verified university domains (`@um6p.ma`, `@uca.ac.ma`, `@edu.uca.ac.ma`).
  - Route guards (`vue-router`) protecting authenticated student views and guest-only auth routes.

- **🎬 Cinematic & Glassmorphic Experience**
  - Full-bleed HD campus background video on `/login` and `/register` with smooth multi-stop vignette overlays.
  - Translucent frosted-glass navigation bar and footer (`backdrop-filter: blur(...)`) that adapt seamlessly between dark auth screens and the light events dashboard.

- **⚡ Real-Time Event Feed (`useEvents.js`)**
  - Live synchronization with Firestore's `events` collection using `onSnapshot` ordered chronologically.
  - Instant search bar and status filters: **All Events**, **Pending My Vote**, and **Already Voted**.
  - One-click initial sample schedule seeding and interactive modal to propose new student events (free or paid in MAD).

- **🗳️ Tamper-Proof Single Vote System**
  - Deterministic vote document IDs (`${eventId}_${userId}`) in the `votes` collection guarantee **strictly one vote per student per event**.
  - Uses **Firestore Atomic Transactions (`runTransaction`)** to verify vote uniqueness and increment `yesVotes` or `noVotes` simultaneously without race conditions.
  - Enforced server-side via **Firestore Security Rules (`firestore.rules`)** preventing duplicate votes, unauthorized field tampering, or deletions.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | Vue 3 (Composition API & `<script setup>`) |
| **Routing** | Vue Router 4 (Navigation Guards) |
| **Build Tool** | Vite 6 |
| **Authentication** | Firebase Authentication (Email/Password & Google OAuth) |
| **Database** | Cloud Firestore (Real-time `onSnapshot` & `runTransaction`) |
| **Hosting & Security** | Firebase Hosting & Firestore Security Rules v2 |
| **Styling** | Custom CSS Variables, Responsive Grid, Glassmorphism |

---

## 🗄️ Firestore Data Model

### `events` Collection
| Field | Type | Description |
| :--- | :--- | :--- |
| `title` | `string` | Event title |
| `description` | `string` | Detailed summary of the initiative |
| `img` | `string` | Cover image URL |
| `date` | `string` (ISO) | Scheduled event date & time |
| `isFree` | `boolean` | `true` if free entry, `false` if paid |
| `Price` | `number` | Ticket price in MAD (`0` when `isFree` is `true`) |
| `yesVotes` | `number` | Live count of favorable votes |
| `noVotes` | `number` | Live count of unfavorable votes |
| `createdAt` / `updatedAt` | `string` (ISO) | Creation and last vote timestamps |

### `votes` Collection (`{eventId}_{userId}`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `eventId` | `string` | Target event document ID |
| `userId` | `string` | Authenticated Firebase `uid` |
| `vote` | `'yes' \| 'no'` | Student's choice (immutable once cast) |
| `createdAt` | `string` (ISO) | Timestamp when the vote was recorded |

---

## 📁 Project Structure

```text
UM6P-EVENT/
├── src/
│   ├── assets/
│   │   ├── img/                 # UM6P branding assets
│   │   ├── vid/                 # Full-HD login background video
│   │   └── main.css             # Design tokens & global utility styles
│   ├── components/
│   │   ├── CreateEventModal.vue # Modal form to submit a new campus event
│   │   ├── EventCard.vue        # Event card with live Yes/No progress bar
│   │   └── NavbarHeader.vue     # Adaptive glassmorphic / light navigation bar
│   ├── composables/
│   │   ├── useAuth.js           # Firebase Auth state, Google OAuth & domain check
│   │   └── useEvents.js         # Real-time Firestore listeners & vote transactions
│   ├── data/
│   │   └── sampleEvents.js      # Initial UM6P sample events dataset
│   ├── firebase/
│   │   └── config.js            # Firebase app, Auth & Firestore initialization
│   ├── router/
│   │   └── index.js             # Vue Router routes & auth guards
│   ├── views/
│   │   ├── AuthView.vue         # Login & Registration portal with video hero
│   │   └── EventsView.vue       # Student consultation & voting dashboard
│   ├── App.vue                  # Root layout shell & adaptive footer
│   └── main.js                  # Application entry point
├── firebase.json                # Firebase Hosting & Firestore config
├── firestore.rules              # Server-side vote & event security rules
├── firestore.indexes.json       # Firestore composite index definitions
├── index.html                   # HTML entry template
├── package.json                 # Dependencies & npm scripts
└── vite.config.js               # Vite bundler configuration
```

---

## ⚙️ Getting Started Locally

### Prerequisites
- **Node.js** `>= 18.x` and **npm**
- **Firebase CLI** (`npm install -g firebase-tools`) for deployment

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/ChnitfaMarwane/UM6P-EVENT.git
cd UM6P-EVENT

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev
```

### Build & Deploy to Firebase

```bash
# Compile production bundle into dist/
npm run build

# Deploy Hosting & Firestore Security Rules
firebase deploy
```

---

## 📄 License

Developed as part of the **UM6P / UCA Web Development Engineering Curriculum** — *Direction de la Vie Étudiante*.

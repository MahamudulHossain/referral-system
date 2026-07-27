# Referral Queue System

A simple referral management system demonstrating asynchronous processing, background workers, and real-time dashboard updates.

## Tech Stack

### Backend
- Node.js
- Express
- TypeScript
- Prisma ORM
- SQLite
- Socket.IO

### Frontend
- React
- TypeScript
- Vite

---

# Prerequisites

- Node.js 20+
- npm
- Git

---

# Installation

Clone the repository and install dependencies.

## Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```bash
cp .env.example .env
```

Create the database:

```bash
npx prisma migrate dev
```

Open Prisma Studio

```bash
npx prisma studio
```

(Optional)

```bash
npx prisma generate
```

---

## Frontend

```bash
cd frontend
npm install
```

---

# Running the Application

The application consists of three processes:

1. Backend API
2. Background Worker
3. React Frontend

Open **three terminal windows**.

---

## 1. Start the API

```bash
cd backend
npm run dev
```

The API starts on:

```
http://localhost:3000
```

---

## 2. Start the Background Worker

In a second terminal:

```bash
cd backend
npm run worker
```

The worker continuously processes pending referrals.

---

## 3. Start the Frontend

In a third terminal:

```bash
cd frontend
npm run dev
```

The frontend starts on:

```
http://localhost:5173
```

---

# Application Flow

1. Create a referral from the frontend.
2. The backend stores it as **Pending**.
3. The background worker picks up the referral.
4. The eligibility stub simulates processing.
5. The worker updates the referral status.
6. Socket.IO broadcasts the update.
7. The dashboard updates automatically in real time.
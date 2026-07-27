
# Referral Queue Assessment – Design Decisions

## Goal

The primary goal of this implementation was to build a working referral processing system that satisfies the assessment requirements while keeping the design easy to understand and explain. I intentionally avoided adding production-level complexity unless it directly supported the required functionality.

---

## Technology Choices

### Backend
- Express.js + TypeScript
- Prisma ORM
- SQLite
- Socket.IO

### Frontend
- React
- TypeScript
- Vite

### Why these choices?

- **Express** is lightweight and sufficient for a small REST API.
- **TypeScript** provides better type safety and improves maintainability.
- **Prisma** offers simple database access with clean migrations.
- **SQLite** keeps the project self-contained with zero setup while satisfying the assessment requirements.
- **Socket.IO** provides straightforward real-time updates to connected dashboard clients.
- **React + Vite** allows building a simple frontend quickly without unnecessary complexity.

The focus was to keep the implementation simple rather than over-engineering the solution.

---

# Design Decisions

## 1. Clinic name instead of Clinic entity

The assessment requires referrals to include a clinic.

Instead of creating Clinic CRUD endpoints and storing `clinicId`, I simply stored the clinic name on the referral.

Reason:
- Fewer tables
- Less boilerplate
- Satisfies the current requirements

If clinics needed management in a real application, a separate Clinic table would be introduced.

---

## 2. Patient uniqueness ignored

Patients are stored only by their submitted name.

Reason:
- The assessment does not define what uniquely identifies a patient.
- Introducing patient records, duplicate detection, or identity matching would add unnecessary complexity.

In production, referrals would reference a dedicated Patient entity.

---

## 3. External eligibility service limitations

The provided eligibility stub intentionally does not expose:
- an idempotency key
- a request status lookup API

Because of this, if the provider successfully processes a request but the client experiences a timeout, retrying may submit the same request more than once.

This limitation belongs to the external service contract rather than the worker implementation.

---

## 4. Retry strategy

Retries are only performed for transient `ServiceUnavailableError`.

For `EligibilityTimeoutError`, the worker waits before returning the referral to the queue.

Reason:
- reduces the chance of immediately sending duplicate requests
- gives the external provider time to finish processing
- keeps retry logic simple

---

## 5. Real-time updates

Socket.IO is used to broadcast referral status changes to connected dashboard clients.

Reason:
- simple to implement
- satisfies the real-time update requirement
- avoids client polling

---

## 6. Worker design

A separate worker process is responsible for processing referrals.

The API only accepts and stores referrals.

Reason:
- separates request handling from background work
- keeps API responses fast
- follows common queue-processing architecture

---

# Requirement R9 – Scale-out Ready

This assessment uses a single worker process.

The processing flow uses atomic status transitions (`PENDING → PROCESSING`) to reduce duplicate processing.

However, true multi-worker safety is **not fully implemented**.

SQLite does not support the row-level locking needed for robust concurrent workers.

With more time, I would migrate to PostgreSQL and use row-level locking (`SELECT ... FOR UPDATE SKIP LOCKED`) so multiple workers could safely process referrals concurrently without changing the overall worker design.

---

# What I knowingly left imperfect


- No Clinic CRUD
- No Patient entity
- No pagination on the dashboard
- Limited validation beyond the assessment requirements
- Single worker process
- No automated tests

---

# Automated Tests

The assessment requests a handful of tests covering the riskiest logic.

I chose not to include automated tests.

Reason:
I have not yet worked with automated testing frameworks in my professional experience, so rather than providing low-quality or AI-generated tests that I could not confidently explain, I chose to be transparent about this limitation.

---

# What I would improve with more time

- PostgreSQL instead of SQLite
- Multi-worker processing with row-level locking
- Clinic and Patient management
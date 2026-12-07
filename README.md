# EDUMINE

EDUMINE is a 2026 demo for education and activity programs, with a public site, student account view, and institution admin workspace. It is designed for local product demonstrations. **The frontend demo does not authenticate users against a server and does not move money.**

## Start the website

Requirements: Node.js 20+ and npm.

```sh
npm install
npm run dev
```

Open the local Vite URL. The site works without a database or payment credentials. The theme preference, demo students, payments, and custom fee requests are stored in this browser's local storage.

## Deploy the frontend to GitHub Pages

The repository includes `.github/workflows/deploy.yml`. A push to `main` builds the Vite frontend and publishes `dist` to GitHub Pages. Vite uses the `/edumine/` base only in GitHub Actions so the repository-hosted URL resolves static assets correctly.

In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Then open the **Actions** tab and wait for “Deploy EDUMINE to GitHub Pages” to finish. The expected site address is `https://kisnatrayabhargav-code.github.io/edumine/`.

This hosts the frontend demo only. The Spring Boot backend is a scaffold and is not connected to the public site; student records and demo transactions stay in each visitor's browser.

## Demo student access

Open **Login** in the public page and enter one of these student IDs (or its matching email) with password `demo123`:

| Student ID | Email | Sample monthly fee |
| --- | --- | ---: |
| EDU-2024-018 | aarav@email.com | â‚¹12,500 |
| EDU-2024-024 | ananya@email.com | â‚¹15,000 |
| EDU-2023-011 | rohan@email.com | â‚¹18,000 |
| EDU-2024-031 | isha@email.com | â‚¹10,000 |
| EDU-2023-006 | kabir@email.com | â‚¹12,500 |

Demo login resolves the requested ID/email to one student record and the student workspace filters fees, payment requests, receipts, and notices to that record. The seeded demo password is not secure authentication; do not use real personal or financial data. Locally stored registration passwords are only for this browser demo and are not a substitute for server-side password hashing and authentication. New student registrations ask for a password and confirmation. Their profile and login credential are stored in this browser, so they can log out and sign in again with the same email or ID and password. An admin-created account uses `demo123` in the demo.

## Demo workflows

- Students can view their monthly fee, payment history, private notices, and sample learning progress.
- Students can download a text receipt and simulate a monthly fee payment.
- AutoPay setup asks for consent and only changes the demo status to â€œAwaiting bank authorisation.â€ It never claims a bank mandate is active.
- Admins can open a student row, review that student's fee/payment status, and create a custom fee request (monthly, admission, annual, transport, exam, activity, or other) with a due date and note.
- A custom request gets a unique reference, QR code, and local demo checkout link. Simulating checkout updates that request and creates a payment record in this browser. It is not a real gateway payment.
- Admin payment/collection totals use the demo payment records. Sample transactions are explicitly dated December 2026; month-to-date collection totals are calculated from paid monthly tuition records for the current month.

## Structure

- `src/Landing.tsx`: public site, programs, registration, and student login.
- `src/Workspace.tsx`: student-only account view, admin tools, custom request/QR, and demo checkout.
- `src/models.ts`: frontend student, payment, and fee request types.
- `backend/`: Java 21 Spring Boot / PostgreSQL scaffold with a Flyway migration and a public health route.

The frontend demo is local-state only and is not yet connected to the backend. The backend currently has a health endpoint and starter schema; it does not yet implement the student, payment, or role-scoped endpoints used by the UI. For production, connect the UI to server-side authentication and authorization, hash passwords, enforce student ownership on every endpoint, and use verified provider APIs and webhooks. Frontend filtering alone is not a security boundary.

## Backend scaffold

Requirements: Java 21, Maven, PostgreSQL 14+.

Set `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, and `DEMO_MODE` from `.env.example`, then:

```sh
cd backend
mvn spring-boot:run
```

Flyway applies the starter schema. `GET /api/health` is public; other routes require authentication. The current workstation has Java 8, so the backend could not be started here.

## External production integrations

Real payment links, QR checkout, UPI AutoPay/e-mandates, email/SMS, and AI provider access are not configured. A production provider requires a merchant account, server-side secrets, signed webhook verification, idempotency, reconciliation, and explicit customer/bank authorisation for recurring payment. Never place secret keys, OTPs, UPI PINs, bank passwords, or sensitive student data in a QR code.

Admin student records include monthly-fee editing plus separate one-time payment requests. Request QR codes encode a local demo checkout reference and amount; the checkout looks up the stored request and simulates payment.

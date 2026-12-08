# Digital Health Record Tool

A web application for securely managing health information for migrant workers in Kerala. It provides a worker registration flow, account-based access, one-time-password (OTP) login, health profiles, clinical records, medical reports, appointments, consent management, notifications, and role-aware dashboards.

## Live application

- Frontend: [Kerala Health](https://digital-health-record-tool-frontend.vercel.app)
- Backend API: [Railway service](https://digital-health-record-tool-production.up.railway.app) (API base: `/api`; [centres endpoint](https://digital-health-record-tool-production.up.railway.app/api/centers))
- Source repository: [DIGITAL-HEALTH-RECORD-TOOL](https://github.com/DineshDev812/DIGITAL-HEALTH-RECORD-TOOL)

## What the toolkit does

The application keeps each worker's records in one place while giving workers control over who can access them.

| Role | Main capabilities |
| --- | --- |
| Worker | Create an account linked to a worker profile, sign in with email OTP, view personal health information, manage consents, and book or view appointments. |
| Doctor | View a worker's records only when an active consent exists, then add clinical records and participate in appointments. |
| Healthcare provider | Access consented worker information, upload medical reports, add records, and manage appointments. |
| Administrator | Manage workers, healthcare centres, users, and system-wide dashboard information. |

## Workflow

```mermaid
flowchart TD
    A[Register worker] --> B[Worker profile stored]
    B --> C[Create account]
    C --> D[Username, password and role saved]
    D --> E[Login]
    E --> F{Password valid?}
    F -- No --> G[Show sign-in error]
    F -- Yes --> H[Backend creates six-digit OTP]
    H --> I[Brevo sends OTP to registered email]
    I --> J[User enters OTP]
    J --> K{OTP valid and within ten minutes?}
    K -- No --> L[Ask user to sign in again or retry code]
    K -- Yes --> M[Issue signed access token]
    M --> N{Signed-in role}
    N --> O[Worker dashboard]
    N --> P[Doctor or provider dashboard]
    N --> Q[Administrator dashboard]
    O --> R[Health profile, records, consents and appointments]
    P --> S[Consent-checked clinical care and report upload]
    Q --> T[System management and reporting]
```

### Login and OTP sequence

1. The user enters their username and password on the Vercel frontend.
2. The frontend sends the request to the Spring Boot API hosted on Railway.
3. The backend validates the account and BCrypt password hash.
4. If valid, the backend generates a six-digit OTP that expires after 10 minutes.
5. The backend calls Brevo's HTTPS transactional-email API to send the OTP to the account's registered email address.
6. The user enters the OTP. The backend permits up to five incorrect attempts.
7. A successful OTP check issues an access token that the frontend stores locally and sends with later protected requests.

## Architecture

```mermaid
flowchart LR
    U[User browser] -->|HTTPS| V[Vercel<br/>React + Vite frontend]
    V -->|REST API + bearer token| R[Railway<br/>Spring Boot backend]
    R -->|JPA| D[(Railway PostgreSQL)]
    R -->|HTTPS transactional email| B[Brevo]
    B -->|Six-digit OTP| E[User email inbox]
    R -->|Persistent volume| F[/Private report storage/]
```

## Main features

- Migrant-worker registration with identity, contact, location, occupation, employer, and emergency-contact information.
- Worker-linked accounts with Worker, Doctor, Healthcare Provider, and Administrator roles.
- Email OTP sign-in with a six-digit, 10-minute code and retry protection.
- Digital health profiles and structured health records.
- Consent-based clinical access so a provider must have active worker consent.
- Appointment booking and status management.
- Medical-report upload for PDF, PNG, and JPEG files up to 10 MB.
- Worker QR code generation and notifications.
- Malayalam, Hindi, Tamil, Bengali, and English interface options.

## New user guide

Follow these steps when using the toolkit for the first time:

1. Open the [Kerala Health application](https://digital-health-record-tool-frontend.vercel.app).
2. Select **Register worker** and enter the worker's personal, contact, and employment details.
3. Select **Register worker** to create the worker profile. Save the Worker ID shown by the application.
4. Select **Create account**.
5. Enter a username, an email address that the user can access, and a password of at least eight characters.
6. Choose **Worker** as the role and enter the Worker ID from step 3.
7. Select **Create secure account**.
8. Return to **Login**, enter the username and password, and select **Send verification code**.
9. Open the registered email inbox (including the Spam folder if necessary) and find the six-digit OTP.
10. Enter the OTP in the application and select **Verify and sign in**.

After signing in, a worker can view their health profile and records, manage consent permissions, view notifications, and book or review appointments.

## Repository structure

```text
.
├── frontend/                React + Vite single-page application
│   ├── src/                 Screens, API client, services, translations, styles
│   └── vercel.json          Public Vercel deployment configuration
├── backend/                 Spring Boot API
│   ├── src/main/java/       Controllers, services, security, models, repositories
│   ├── src/main/resources/  Application configuration
│   └── Dockerfile           Container build used by Railway
└── render.yaml              Legacy Render blueprint (not used by the current deployment)
```

## Run locally

### Prerequisites

- Node.js 18 or newer
- Java 17
- Maven 3.9 or newer

### Start the backend

```bash
cd backend
mvn spring-boot:run
```

The local API runs on `http://localhost:8081` by default. Without database variables, it uses a local H2 database.

### Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the address shown by Vite, normally `http://localhost:5173`.

For a local frontend to target a different API, create `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8081/api
```

## Deployment configuration

### Frontend on Vercel

Set this Vercel environment variable before building:

```env
VITE_API_URL=https://digital-health-record-tool-production.up.railway.app/api
```

Vite embeds this value during the frontend build, so redeploy the frontend after changing it.

### Backend on Railway

The current backend is a Railway Docker service using the repository's `backend/Dockerfile` and listens on port `8080`. Its database is a Railway PostgreSQL service. Configure these variables in the Railway backend service:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Railway PostgreSQL connection string. |
| `CORS_ALLOWED_ORIGIN_PATTERNS` | Public frontend origin, `https://digital-health-record-tool-frontend.vercel.app`. |
| `BREVO_API_KEY` | Brevo API key used for transactional OTP email. Keep secret. |
| `MAIL_FROM` | A verified Brevo sender email address. |
| `MEDICAL_REPORT_STORAGE` | Private storage directory used for uploaded reports; mount a persistent volume at `/app/private-medical-reports`. |

`MAIL_USERNAME` and `MAIL_PASSWORD` are legacy SMTP variables and are not required for the current Brevo HTTPS email implementation.

### Brevo requirements for OTP email

1. Create a Brevo API key in **SMTP & API**.
2. Add and verify the sender used for `MAIL_FROM`.
3. Save the key as `BREVO_API_KEY` in the Railway backend service and set `MAIL_FROM` to the verified sender address.
4. If Brevo blocks unauthorized IP addresses, allow the backend's outbound requests according to your Brevo account settings; do not assume the hosting provider has a fixed outbound IP.

OTP email is configured on the current public deployment. OTP delivery and login have been confirmed working with the Railway backend and Brevo.

The backend exposes a non-sensitive status check at `https://digital-health-record-tool-production.up.railway.app/api/auth/email-status`. It does not return the API key or email content. Its current Brevo account probe can return `{"ready":false,"configured":true,"providerStatus":403}` when the restricted API key cannot read Brevo account details. This 403 is specific to the status probe; it does not mean transactional email is unavailable. OTP sending uses Brevo's transactional email endpoint and has been confirmed working. Grant the key Brevo **Account: Read** permission if you also want this account-status probe to return HTTP 200.

## Important production notes

- The Railway service can scale to zero while idle, so its first request after inactivity may take longer. The current Railway account is using a limited trial; check [Railway pricing and trial terms](https://docs.railway.com/pricing) before relying on the deployment long-term.
- The current Railway PostgreSQL database was created for this deployment and is blank; data from the expired Render database was not migrated. The backend has a persistent volume for report files, but database backups and trial continuity still need to be managed.
- Never store API keys, passwords, OTPs, or personal medical files in Git.
- This project demonstrates a health-record workflow. A real clinical deployment requires formal privacy, security, consent, audit, backup, and regulatory review.

## API overview

| Area | Base route | Notes |
| --- | --- | --- |
| Authentication | `/api/auth` | Register, start login, verify OTP, email readiness. |
| Workers | `/api/workers` | Worker profile creation and role-protected access. |
| Health profile | `/api/workers/{workerId}/health-profile` | Personal health data. |
| Clinical records | `/api/workers/{workerId}/records` | Consent-protected health records. |
| Medical reports | `/api/workers/{workerId}/reports` | Protected report upload and download. |
| Appointments | `/api/workers/{workerId}/appointments` | Booking and status updates. |
| Consents | `/api/workers/{workerId}/consents` | Worker-controlled clinical access. |
| Notifications | `/api/workers/{workerId}/notifications` | Worker notification list and read status. |

## Support checklist

If OTP email does not arrive:

1. Confirm the Railway backend deployment is **Active**.
2. Try **Send verification code** and check the registered email and spam folder. OTP delivery and login are currently confirmed working.
3. If OTP sending fails, confirm the Brevo sender in `MAIL_FROM` is verified and check the Railway deployment logs and Brevo transactional logs.
4. A `403` from `/api/auth/email-status` can mean the restricted key lacks Brevo **Account: Read** permission. The current status endpoint checks account access separately from OTP sending; a status-check 403 alone does not show that transactional email has failed.
5. Check Brevo IP restrictions if the provider rejects requests from the Railway service.

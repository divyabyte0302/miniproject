# LifeSphere AI — Security & Threat Model

## 1. Zero-Trust Access Control (ABAC)
- All Firestore paths implement strict ownership verification (`resource.data.userId == request.auth.uid`).
- Unauthenticated requests are denied by default (`match /{document=**} { allow read, write: if false; }`).
- Medical records and diagnostic reports are strictly isolated in private storage vaults.

## 2. Least Privilege RBAC Roles
- **USER**: Full access to own records and consent settings.
- **DOCTOR**: Read and append access only for patients who have explicitly granted `doctorAccess: true`.
- **ADMIN**: Access to system health, uptime monitoring, and security audit logs only. Raw medical documents are strictly inaccessible to administrators.

## 3. Explainability & Non-Diagnostic Boundary
- AI outputs are strictly labeled `AI-Assisted Insight`.
- No automated disease diagnosis or prescription modifications.
- Every insight discloses data sources, time period, evidence, uncertainty (%), and mechanistic explanations.

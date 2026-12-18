# Security Checklist

- Enable Firebase Authentication providers deliberately; do not enable anonymous account creation for production.
- Restrict Firestore rules by authenticated UID and document ownership.
- Validate all user-controlled strings and country codes.
- Never store passwords in Firestore.
- Never put service-account credentials or Admin SDK secrets in the browser.
- Treat Firebase web configuration as public configuration; protect the project with Authentication, Security Rules, App Check where appropriate, and API restrictions.
- Apply rate limits to signup, invitations, search, and queue entry.
- Validate squad capacity and membership uniqueness in trusted transactions.
- Keep match outcomes and campaign score writes server-only.
- Do not rely on hidden buttons or client-side role checks as authorization.
- Provide account deletion and data-retention handling before public release.
- Use fictional test profiles during development.

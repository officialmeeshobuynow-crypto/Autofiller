# AutoForm AI - Govt Job & Certificate Form Filler

AI-powered form filling assistant for CSC centers and Cyber Cafes with Gemini Vision document OCR, candidate profile verification, 1-click official portal autofill bookmarklet, and customer record management.

## Environment Configuration

When deploying this application, ensure the following environment variables are set:
- `GEMINI_API_KEY`: API key for Gemini models.
- `OWNER_PASSWORD`: Deploy karte waqt `OWNER_PASSWORD` environment variable set karna zaroori hai (Owner Control Room ke secure server-side access ke liye).

## License Verification

All license verification is handled securely on the server (`/api/verify-license`) against issued licenses in `data/issued-licenses.json`. Client-side arbitrary string patterns are strictly prohibited.

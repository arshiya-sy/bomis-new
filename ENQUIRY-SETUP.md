# Admissions Enquiry pop-up → Google Sheets (main website)

The pop-up now saves every enquiry to a Google Sheet instead of opening an email.
It shows "Thank you" only after Google confirms the row was saved; otherwise it
shows an error with the phone number, and the parent can try again.

## Files
New: `api/enquiry.js`, `server/enquiry.js`, `scripts/setup-enquiry-sheet.js`, `.env.example`
Changed: `src/components/AdmissionsModal.jsx` + `.css` (submit + thank-you/error only),
`vite.config.js` (lets `npm run dev` run the form API locally),
`vercel.json` (keeps `/api/...` from being redirected to the page),
`package.json` (adds `npm run setup:enquiry`).

## Connect the sheet
1. Share the Google Sheet with the service-account email as **Editor**.
2. `cp .env.example .env.local`, then fill in `GOOGLE_SERVICE_ACCOUNT_EMAIL`,
   `GOOGLE_PRIVATE_KEY` and `ENQUIRY_SHEET_ID` (the part of the sheet URL between `/d/` and `/edit`).
3. `npm run setup:enquiry -- --test` → creates the "Website Enquiries" tab, the header row,
   and one "Test Parent" row (delete it afterwards).
4. `npm run dev`, open the site, submit the form, check the new row.
5. Vercel → this project → Settings → Environment Variables: add the same three
   (Production + Preview). Don't add `ENQUIRY_MODE`. Redeploy.

Columns: Timestamp (IST) | Reference | Parent's Name | Email | Contact Number | Grade | Message | Page URL | Referrer | User Agent

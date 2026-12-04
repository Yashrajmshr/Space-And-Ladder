# Quotation PDF + customer email deployment

The room planner and consultation form use POST /api/quotation. The Flask server also serves the existing website without changing its HTML/CSS design.

## Render setup (required)
The old static site cannot execute Python. Create a Render **Web Service** connected to this repository (main), or use an existing Python web service if one already exists.

- Runtime: Python
- Build: pip install -r requirements.txt
- Start: gunicorn app:app --workers 1 --threads 4 --timeout 60 --bind 0.0.0.0:$PORT
- Health check: /health
- Environment secrets:
  - BREVO_API_KEY: your Brevo transactional API key (never put this in GitHub or the frontend).
  - QUOTE_SENDER_EMAIL: a sender verified in Brevo; configure its domain authentication as required by Brevo.
  - QUOTE_OWNER_EMAIL: Spaceandladder@gmail.com
  - QUOTE_ALLOWED_ORIGINS: https://space-and-ladder.onrender.com,https://spaceandladder.com,https://www.spaceandladder.com (add the actual deployed frontend origin if different).

Open the new web service URL to test the complete website. Switch the custom domain to the web service only after verifying it. To keep the old static frontend, set a meta tag named quotation-api with content equal to the HTTPS web service URL + /api/quotation in index.html and login.html; leave the origin allowlist configured.

## Acceptance checklist
- Select rooms, finish packages and furniture areas; save rooms; submit a consultation or sign in/register with your own test email and mobile.
- Check the PDF download, room data, estimates, subtotal and disclaimer.
- Check the customer's inbox/spam and business inbox. A Brevo accepted status means provider acceptance, not proof of inbox delivery.
- WhatsApp opens a pre-filled message; the visitor must press Send. No WhatsApp Business API attachment is sent.
- If mail is not configured, the running backend returns the PDF with emailAccepted=false; the website offers the PDF download and retains the existing business enquiry fallback.
- Rates are recalculated on the server (Basic INR 2000–2450, Premium 2350–2750, Luxury 2650–3050 per sq ft). Missing areas are shown as pending. Room area suggestions are not verified furniture quantities.
- This is an estimated quotation, not a fixed BOQ or invoice.
- Public email abuse controls are in-process IP/recipient/global throttles. Use a production-grade shared rate limiter and a CAPTCHA or equivalent abuse protection before scaling; avoid enabling multiple workers without a shared store. Test against your own address before accepting public submissions.

References: https://render.com/docs/deploy-flask and https://developers.brevo.com/reference/send-transac-email

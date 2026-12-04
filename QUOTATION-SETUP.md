# WhatsApp-only quotation PDFs

No email service or backend setup is required. The website generates a branded PDF in the visitor's browser from saved room choices and the current package rates. It includes the price range, total/subtotal and an estimate disclaimer. Missing furniture areas are marked pending.

On browsers that support native file sharing, choose Share PDF on WhatsApp, select the Space & Ladder chat (+91 95993 44577), then press Send. On other browsers, download the PDF, open the prefilled WhatsApp chat, attach the file and press Send. WhatsApp click-to-chat cannot automatically attach files or send messages. A WhatsApp Business Platform integration would require separate credentials, recipient consent and deployment if automatic sending is desired.

No email is sent to the customer or business. Remove any old BREVO_API_KEY, QUOTE_SENDER_EMAIL and QUOTE_OWNER_EMAIL values from Render if previously configured. The optional Python backend now generates PDFs only and is not needed by the current frontend. Existing static hosting can remain.

Test with your own mobile device and desktop: save room selections, submit contact details, download/open the PDF and share it into your own test chat. Verify the totals and the correct business recipient before going live.

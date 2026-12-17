# Digi-Dex

A web-based digital Rolodex for adding, scanning, listing, and sorting contacts.

## Features

- Add contacts manually
- Scan QR codes with a phone camera
- Scan QR codes from an image
- Store contacts in browser `localStorage`
- Send saved contacts to Telegram
- Responsive retro-style interface

## QR format

QR codes must contain exactly four comma-separated values:

```text
name,phone,email,industry
```

Example:

```text
Jane Smith,873-999-0034,jsmith@workmail.com,Finance
```

## Run locally

Serve the project through an HTTP server:

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`. Camera scanning requires a secure context, so use `localhost` or HTTPS.

Telegram delivery is served by `api/send-contact.js` and does not run with the Python static server.

## Deploy with Vercel

1. Push this repository to GitHub.
2. Import the repository at https://vercel.com/new.
3. Keep the framework preset as **Other**.
4. Add these Vercel environment variables:

```text
TELEGRAM_BOT_TOKEN=<bot token from BotFather>
TELEGRAM_CHAT_ID=<numeric Telegram chat ID>
```

5. Redeploy the project.

Never commit Telegram secrets to this repository.

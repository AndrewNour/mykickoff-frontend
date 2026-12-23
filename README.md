# MyKickOff Frontend (Midnight Broadcast Edition)

Standalone React 19 + TypeScript + Vite + Tailwind CSS + Socket.IO client frontend. Deployable independently to Vercel, Netlify, or Cloudflare Pages.

## Quick Start
```bash
npm install
npm run dev
```

## Production Build & Deploy
Set `VITE_API_URL` and `VITE_SOCKET_URL` to your deployed backend URL (see `.env.example`), then run:
```bash
npm run build
```
Upload `dist/` to Vercel, Netlify, or Cloudflare Pages.

# DentalScan AI — Full-Stack Engineering Challenge

**Candidate:** Senait Agumasie · Full-Stack Developer  
**Stack:** Next.js 14 · TypeScript · Prisma · SQLite · Tailwind CSS

---

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Set up database
npx prisma migrate dev --name init

# 3. Start the app
npm run dev
```

Open http://localhost:3000 in your browser.

---

## What Was Built

### Task 1 — Scan Enhancement
- Mouth-shaped oval guide overlay on camera
- Color changes red → amber → green based on phone stability
- Uses DeviceMotionEvent for stability detection
- Throttled to 100ms for performance
- File: `src/components/ScanningFlow.tsx`

### Task 2 — Notification System
- Fires when all 5 scans are completed
- Saves notification to database via Prisma
- GET endpoint to fetch notifications
- PATCH endpoint to mark as read
- File: `src/app/api/notify/route.ts`

### Task 3 — Patient-Dentist Messaging
- Slide-in sidebar on scan complete screen
- Messages saved to database automatically
- Optimistic UI — messages appear instantly
- Retry button if sending fails
- Files: `src/app/api/messaging/route.ts` + `src/components/MessageSidebar.tsx`

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    ← Main page
│   └── api/
│       ├── notify/route.ts         ← Notification API
│       └── messaging/route.ts      ← Messaging API
└── components/
    ├── ScanningFlow.tsx            ← Camera + scan guide
    └── MessageSidebar.tsx          ← Chat sidebar
```

---

## Testing on Mobile

To test the camera stability feature on mobile:

### Step 1 — Install ngrok
```bash
npm install -g ngrok
```

### Step 2 — Add your ngrok auth token
```bash
ngrok config add-authtoken YOUR_TOKEN_HERE
```
Get your token at: https://dashboard.ngrok.com/get-started/your-authtoken

### Step 3 — Start the app
```bash
npm run dev
```

### Step 4 — In a new terminal run ngrok
```bash
ngrok http 3000
```

### Step 5 — Open on phone
- Copy the https link ngrok gives you
- Open it on your phone browser
- Camera will work on mobile ✅

**Note:** The stability ring (red → amber → green) uses
DeviceMotionEvent which only works on mobile devices.
On desktop the ring stays green by default.

---

## Audit

See `AUDIT.md` for full UX and technical audit of dentalscan.us

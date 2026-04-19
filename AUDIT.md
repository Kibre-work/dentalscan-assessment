# DentalScan AI — Technical & UX Audit

**Auditor:** Senait Agumasie · Full-Stack Developer  
**Date:** April 2026  
**Scope:** Live product exploration + full 5-angle Discovery Scan on dentalscan.us

---

## What Works Well

The personal info step feels clinical and trustworthy before scanning.
The circle guide uses three colors — red, amber and green — to give
clear real-time positioning feedback. The small green rectangle that
appears over the mouth when teeth are detected confirms the AI is
actively working. Per-angle instructions are specific and helpful for
example "Turn slightly to the LEFT and show your teeth."

Auto-capture with "Perfect!" confirmation is excellent. When the AI
detects correct positioning the circle turns green and captures
automatically — no button needed. The app also checks image quality
actively — warnings like "Image too blurry — hold still or move
closer" and "Too bright — reduce light behind you" show the system
is doing real-time analysis.

---

## UX Friction Points

**1. The guide circle frames the whole face not the mouth.**
Since this is a dental app the overlay should focus on the lower
face and mouth area specifically. A mouth-shaped ellipse would give
patients more precise framing and reduce misaligned captures.

**2. Hint text position is easy to miss.**
The app has good contextual hints like "Too bright — reduce light
behind you", "Center your face in the circle", "Open your mouth
slightly" and "Image too blurry — hold still or move closer".
However all hints appear in the top right corner in small yellow
text. Most patients focus on the circle and miss these messages
completely. Moving them to center bottom in larger text would
dramatically improve the guidance experience.

**3. Red circle means two different things.**
The circle turns red for both wrong position AND poor lighting but
shows the same message "Center your face in the circle". A patient
in a dark room gets the same feedback as one who is too far away.
Separate messages for each condition would reduce confusion.

**4. Personal info collected before showing any value.**
Asking for name, phone, email and date of birth before the patient
sees the product creates unnecessary friction. Moving this step
after the first scan preview could improve conversion rates.

---

## Technical Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Upload timeout on slow mobile connections | Scan loss | Chunked upload + retry logic |
| getUserMedia differences across iOS and Android | Frame rate mismatch | Device-aware constraint profiles |
| Re-renders on live camera feed | CPU spike, dropped frames | useRef for overlay, avoid state on frames |
| Notification failure on scan upload | Clinic unaware of patient | Async dispatch decoupled from upload response |

---

*Word count: ~295*
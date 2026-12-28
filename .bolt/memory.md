# Project memory

## Product intent & audience

- Next.js personal portfolio/landing site for محمد عبده السالمي — a computer science specialist, web developer/designer, and Flutter app developer.
- Interface is Arabic (RTL); user communicates in Arabic.
- Hero section presents: name, job titles with `|` separators, a tag line (علوم الحاسب • الويب • الذكاء الاصطناعي), a descriptive line, and status badges ("الرياض متصل الآن ومتاح لمشاريع").

## Brand personality & voice

- Elegant dark theme with gold as the signature accent; refined and professional.

## Visual design & UX direction

- Palette: navy/dark cards, gold accent, off-white (أبيض مكسور), blue-gray (رمادي مزرق) for secondary text.
- Hero color spec (user-confirmed):
  - Main name: pure gold, alone as the headline.
  - Job titles line: off-white text; only the `|` separators gold.
  - Tag line (علوم الحاسب • الويب • الذكاء الاصطناعي): blue-gray text with gold `•` dots.
  - Descriptive tagline: blue-gray.
  - Status badges: light gold on dark background (keep as-is).
- Avoid raw `slate` backgrounds that look lighter than surrounding cards; prefer translucent navy layers matching card backgrounds.
- Keep text content, layout, spacing, and animations untouched when fixing color/visual issues.

## Decisions, constraints & rationale

- Recolored Hero per explicit user spec above (name gold vs. previously all-gold lines; slate replaced with blue-gray).
- Verify production build success after visual changes.

## Open questions & assumptions

- Exact navy/gold hex values not yet confirmed; colors applied via visual tuning.
- Remaining pages/sections' color spec not yet defined beyond Hero and general dark/gold direction.
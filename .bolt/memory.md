# Project memory

## Product intent & audience

- Next.js app with an Arabic-language (RTL) interface; user communicates in Arabic.
- UI resembles a dashboard/editor with cards and a text window containing a summary box.

## Brand personality & voice

- Dark, refined aesthetic: dark cards with gold accent text.

## Visual design & UX direction

- Dark theme: cards use a navy tone; gold text is a signature accent.
- Avoid raw `slate` background colors that appear lighter than surrounding cards; prefer translucent navy layers to stay consistent with card backgrounds.
- Keep text, layout, and spacing untouched when fixing visual inconsistencies.

## Decisions, constraints & rationale

- Changed a summary box background from direct `slate` color to a translucent navy layer to match the rest of the cards (consistency rationale).
- Verify the production build succeeds after visual changes.

## Open questions & assumptions

- Exact navy/gold palette values not yet confirmed.
- Assumed the summary box lives inside a text window within the dashboard UI.
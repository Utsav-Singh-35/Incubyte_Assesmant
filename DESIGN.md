# DESIGN.md — EventPulse India (Odoo-Inspired Direction)

**Design Read:** Reading this as an Indian live-event ticketing and organizer marketplace for attendees and event admins, in an Odoo.com-inspired warm editorial SaaS style, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

## Visual System & Written Reasons (R-31)

- **Color Palette (R-29 — 2 core + 1 accent + warm neutrals):**
  - **Core Primary — Odoo Aubergine (`#714B67`, hover `#5D3B54`)**: Chosen for brand recognition, primary navigation highlights, and high-contrast (`> 7:1` on white) primary actions.
  - **Core Secondary — Odoo Teal (`#017E84`)**: Chosen to separate secondary confirmation states, ticket booking CTAs, and seat-availability indicators from administrative controls.
  - **Accent — Marigold Underline (`#E4A900` / `#F7D774`)**: Used sparingly as Odoo's signature hand-drawn highlighter underline under key hero words and scarcity warnings.
  - **Surfaces & Ink**: Warm paper `#F8F7F9` canvas with `#FFFFFF` structured cards, `#E5E1E8` crisp 1px borders, `#1F242D` primary ink, and `#4B5563` secondary ink (WCAG AA compliant).
- **Typography (R-06):** `Plus Jakarta Sans` for friendly, readable SaaS UI hierarchy and crisp `en-IN` tabular numerals (`₹1,499`) for pricing.
- **Layout & Rhythm (R-05, R-11, R-12):**
  - Warm editorial top band with a clear focal heading and filter workspace, transitioning into a 1/2/3-column responsive event catalog (`360px` mobile to `1440px` desktop).
  - Sharp 12px cards with hairline borders and minimal elevation (`shadow-sm` on hover only), paired with 8px buttons and compact status tags (no uniform pill-stacking).
- **Indian Localization:**
  - Currency formatted via `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` (`₹2,499`).
  - Dates formatted in Indian Standard Time (`Asia/Kolkata`, `en-IN`).
  - Venues, cities, organizers, and seeded catalog tailored across Indian cities.
- **Navigation & Flows (R-24, R-26):**
  - Event cards link via **View More** to `/events/:id` (full description, venue/city, organizer details, interactive comments, and ticket booking panel).
  - My Bookings (`/bookings`) supports selecting any booking to inspect full receipt, organizer, and venue details alongside eligible cancellation.
  - Every async view implements Loading, Empty, and Error states (R-27) and full keyboard navigation (`Tab`, `Enter`, `Escape`) with visible focus rings (R-32).
  - No em dashes (`—`), no fabricated statistics, no placeholder links.

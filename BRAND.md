# Cornwall Cat Care brand guidelines

Version 1.0, December 2026

These are the rules for how Cornwall Cat Care looks and sounds, on the website, social posts, price cards, flyers and anything else with the name on it. **Every change to this repository must follow them.** An automated brand check (`node scripts/brand-check.mjs`) runs on every pull request and push to `main`, and a pull request that breaks the rules cannot pass.

The exact values live in [`brand/tokens.json`](brand/tokens.json). That file, this document and the `:root` block of `styles.css` must always agree; the brand check fails if they don't. A printable copy of these guidelines is in [`brand/Cornwall-Cat-Care-Brand-Guidelines.pdf`](brand/Cornwall-Cat-Care-Brand-Guidelines.pdf).

---

## 1. Who we are

Cornwall Cat Care is a small, local cat-sitting service run by Allana from St Newlyn East, visiting cats in their own homes around Newquay. The brand should feel like the business: **one trusted cat lover, not a company.**

| We are | We are not |
| --- | --- |
| Warm and personal | Corporate or salesy |
| Calm and reassuring | Cutesy or childish |
| Clear and honest about prices | Vague, pushy or full of small print |
| Local and Cornish | Generic "pet services" |

**Big idea:** the price card and Facebook posts brought to life. Cream paper, sage ink, an illustrated pair of cats, and real photos of Allana with the cats she looks after.

## 2. Name

- Always write **Cornwall Cat Care**: three words, each capitalised. Never "Cornwall Catcare", "Cornwall Cat-Care", "CCC" or "Cornish Cat Care".
- In the logo lettering it is set in capitals (CORNWALL / CAT CARE); in running text it is never in all caps.
- Handles and addresses stay as they are: `@cornwallcatcare`, `cornwallcatcare@hotmail.com`.
- Refer to Allana by her first name. Her cats are **Zeus** (black and white) and **Loki** (black).

## 3. Logo

![Logo](img/logo.webp)

| File | Use |
| --- | --- |
| `img/logo.webp` | Full logo: Zeus and Loki over the wordmark. Use on the Prices banner, footer, flyers and social profile images. |
| `img/cats-mark.webp` | Cats only. Use for the favicon, the header and anywhere smaller than 120px wide. |

**Do**
- Place the logo on **Logo Ground** cream (`#fef6ec`). In dark mode and on coloured panels, sit it on a cream tile with rounded corners (`--r-sm` to `--r-lg`) and at least 6px of padding.
- Keep clear space around it equal to the height of the paw print.
- Show the full logo at least 120px wide and the cats mark at least 32px wide.

**Don't**
- Recolour, stretch, rotate, outline or add a shadow to the logo.
- Redraw the lettering in a web font, or separate the cats from the wordmark to make a new lock-up.
- Place it directly on photos, Meadow Green, Deep Green or Blush Pink without the cream tile.

## 4. Colour

Every colour comes from this palette. In code, always use the CSS variable (`var(--deep)`), never the hex value. The only raw values allowed outside the token block are `#fff` (white behind cut-out cat illustrations) and `rgba(47,74,58,…)` (Deep Green shadows). For tints of text colour use `color-mix(in srgb, currentColor N%, transparent)`.

### Core palette

| Token | Name | Light | Dark | Use |
| --- | --- | --- | --- | --- |
| `--bg` | Cream | `#fef6ec` | `#1b1f1a` | Page background. The logo's paper colour. |
| `--paper` | Paper | `#fffdf9` | `#242a23` | Cards, forms, raised panels. |
| `--ink` | Ink | `#2b2f2a` | `#efe9df` | Body text. |
| `--muted` | Moss | `#5d6659` | `#b9bfb2` | Secondary text, captions, notes. |
| `--sage` | Sage | `#66735c` | `#a9b89c` | Brand name, signatures. Matches the logo lettering. |
| `--deep` | Deep Green | `#2f4a3a` | `#cfe0c6` | Headings, primary buttons, links, footer, quote panel. |
| `--green` | Meadow Green | `#5a7f5e` | `#4a6e4e` | Feature panels and the Prices banner, with white text. |
| `--pink` | Blush Pink | `#f2a9b7` | `#c97b8b` | Accent only: focus rings, badges, hearts, the About banner. |
| `--blush` | Petal | `#f7dbe1` | `#3a2c30` | Soft section backgrounds, "full" calendar days, chips. |

### Support colours

| Token | Name | Light | Dark | Use |
| --- | --- | --- | --- | --- |
| `--line` | Line | `#e6dccd` | `#3a4238` | Borders and dividers. |
| `--grey` | Stone | `#e3dfd6` | `#3b3e37` | Neutral fills, "limited" calendar days. |
| `--ok` | Mint | `#e3efe1` | `#2c3d2c` | "Available" days and selected options. |
| `--danger` | Alert Red | `#b3261e` | `#f2b8b5` | Errors and decline buttons only. |
| `--on-deep` | On Deep | `#fff` | `#1b1f1a` | Text on Deep Green (and on Sage). |
| `--on-green` | On Meadow | `#fff` | `#fff` | Text on Meadow Green. |
| `--on-pink` | On Pink | `#2b2f2a` | `#1b1f1a` | Text on Blush Pink. |
| `--logo-ground` | Logo Ground | `#fef6ec` | `#fef6ec` | Behind the logo and round photo frames, in both themes. |

### Proportions

Roughly **60% Cream/Paper, 25% Sage and Deep Green, 10% Petal, 5% Blush Pink.** Pink is a spark, not a background for long text. Never put pink and Meadow Green next to each other as large blocks.

### Contrast

All text meets **WCAG AA (4.5:1)** in both light and dark themes. The brand check calculates every approved text/background pair in `brand/tokens.json` and fails if one drops below 4.5:1. Approved pairs:

- Ink, Moss, Sage or Deep Green on Cream, Paper or Petal
- On Deep on Deep Green or Sage; On Meadow on Meadow Green; On Pink on Blush Pink
- Alert Red on Cream or Paper; Ink on Mint or Stone

Anything else needs adding to `brand/tokens.json` so it is checked.

## 5. Typography

| Role | Font | Weights | Use |
| --- | --- | --- | --- |
| Display | **Josefin Sans** | 400, 600, 700 | Headings, prices, the brand name, names of cats and people. It echoes the logo's geometric lettering. |
| Body | **Nunito Sans** | 400, 600, 700, 800 | Body text, buttons, labels, forms, everything else. |
| Fallback | `system-ui, sans-serif` | | Only as fallbacks after a brand font. |

Both come from Google Fonts with `display=swap`. No other typefaces, and no weights outside those listed (the brand check reads the Google Fonts link and every `font` and `font-weight` rule).

### Type scale (website)

| Element | Font | Size | Weight |
| --- | --- | --- | --- |
| H1 | Josefin Sans | 34 to 56px (`clamp`) | 700 |
| H2 | Josefin Sans | 28 to 38px | 700 |
| H3 | Josefin Sans | 21px | 600 |
| Price figures | Josefin Sans | 24px (56px in the quote panel) | 700 |
| Lead text | Nunito Sans | 19px | 400 |
| Body | Nunito Sans | 17px, line height 1.6 | 400 |
| Buttons, labels | Nunito Sans | 15 to 16px | 700 |
| Small print | Nunito Sans | 13 to 14px | 400 to 600 |

Rules: sentence case for headings ("Simple, honest prices"), never all caps in text; left-align body text; keep lines under about 70 characters (`max-width: 34em`); body text never smaller than 16px on mobile.

## 6. Shapes and layout

The brand is **soft and rounded**, like the hand-drawn cats. No sharp corners on anything you can see or tap.

| Token | Value | Use |
| --- | --- | --- |
| `--r-xs` | 4px | Tiny legend swatches |
| `--r-sm` | 8px | Small images, compact calendar days |
| `--r-md` | 12px | Inputs, chips, notes, small cards, calendar days |
| `--r` | 18px | Cards, panels, forms, photos (the default) |
| `--r-lg` | 22px | Logo tiles on banners |
| `--r-round` | 50% | Portrait photos of Allana and the cats, round icon buttons |
| `--r-pill` | 999px | Buttons, tabs, trust badges, status pills |

Every `border-radius` must use one of these tokens (or `0`).

**Signature shapes**
- **Pill buttons**: Deep Green fill with On Deep text for the main action; ghost (outline) version for secondary actions. Minimum height 48px (44px in admin tools).
- **Round portraits**: photos of Allana in a circle with a thick Petal or Cream ring.
- **Ticks and hearts**: ✓ in Meadow Green for reassurance lists, ♥ in Blush Pink for cat traits. The paw print from the logo may be used as a small divider.
- **Soft shadows only**: Deep Green at 45 to 50% opacity, heavily blurred and offset downward (`0 30px 60px -30px`). No hard or grey shadows.
- **Borders**: 1px to 1.5px in `--line`.

**Layout**
- Content width 1140px, sections padded `clamp(36px, 5vw, 72px)` top and bottom.
- Alternate section backgrounds Cream, Paper and Petal to separate content instead of using lines.
- One coloured page banner per page: Meadow Green (Prices), Blush Pink (About), Deep Green (Book), Sage (Allana's bookings).

## 7. Photography and illustration

- Use **real photos** of Allana and the cats she cares for, with the owner's permission. No stock photos of cats or people.
- Warm, natural light; cats at home, relaxed. Avoid harsh flash and cluttered backgrounds.
- Crop portraits of people to show the face in the upper third (`object-position: 50% 25%`).
- Illustrations are limited to the logo cats (Zeus and Loki). Don't add clip art, emoji art or other illustration styles.
- Save web images as `.webp`, under 60KB where possible, always with meaningful `alt` text.

## 8. Voice and writing

Write the way Allana would talk to a neighbour about their cat.

- **Warm**: "your cat's own home", "so you can relax".
- **Plain**: short sentences, everyday words. "Visit", not "service provision".
- **Honest**: prices in full with what's included; say what isn't included (for example travel beyond 6 miles at 55p per mile).
- **Reassuring**: mention insurance, photo updates and the free meet and greet where it helps.
- Use "I" for Allana and "you" and "your cat" for the reader. Use the cat's name once you know it.
- British English: colour, organise, enquiry. Prices as £15, not £15.00.
- Avoid exclamation-mark overload (one per page at most), ALL CAPS, and jargon.

**Example:** "I'll pop in to feed, fuss and play with your cat, and send you a photo every visit."

## 9. Accessibility

- AA contrast in both themes (checked automatically).
- Visible focus ring: 3px Blush Pink outline, 3px offset.
- Tap targets at least 44px.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.
- Don't use colour alone to carry meaning: calendar days also show a word (Free, Limited, Full).

## 10. Checking your work

Before you open a pull request:

1. Run `node scripts/brand-check.mjs` (Node 18 or later, no install needed).
2. Look at the change in light **and** dark mode, on a phone width (375px) and a desktop width.
3. Tick the brand checklist in the pull request description.

The same check runs on GitHub for every pull request (`.github/workflows/brand-check.yml`). To change the brand itself, update `brand/tokens.json`, `styles.css`, this document and the PDF together in one pull request, and say why in the description.

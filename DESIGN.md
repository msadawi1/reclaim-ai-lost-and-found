---
name: Reclaim
description: Campus lost-and-found for MMU Cyberjaya, where ownership is proven before anything is shown.
colors:
  ocean: "#034EA2"
  focus-on-band: "#5A9CF7"
  focus-on-band-dark: "#60A2FE"
  orchid: "#EC51C7"
  on-orchid: "#35182D"
  orchid-text: "#C221A1"
  orchid-text-dark: "#FF69DE"
  orchid-soft: "#FFEAFC"
  orchid-soft-dark: "#661954"
  paper: "#F3F7FC"
  paper-dark: "#071220"
  surface: "#FFFFFF"
  surface-dark: "#0E1C2E"
  surface-muted: "#EAF0FA"
  surface-muted-dark: "#16263C"
  ink: "#0D1C30"
  ink-dark: "#EDF3FB"
  ink-secondary: "#51627A"
  ink-secondary-dark: "#9BAEC9"
  hairline: "#DBE5F2"
  hairline-dark: "#21344E"
  on-band: "#FFFFFF"
  ready-green: "#22C55E"
  success: "#15803D"
  success-soft: "#DCFCE7"
  warning: "#B45309"
  warning-soft: "#FEF3C7"
  danger: "#B91C1C"
  danger-soft: "#FEE2E2"
typography:
  display:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "34px"
  title:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "25px"
  headline:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "22px"
  body:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "22px"
  subhead:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "20px"
  footnote:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  caption:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
rounded:
  small: "10px"
  medium: "14px"
  large: "18px"
  pill: "999px"
spacing:
  half: "2px"
  one: "4px"
  two: "8px"
  three: "12px"
  four: "16px"
  five: "20px"
  six: "24px"
  eight: "32px"
components:
  button-filled:
    backgroundColor: "{colors.orchid}"
    textColor: "{colors.on-orchid}"
    typography: "{typography.headline}"
    rounded: "{rounded.medium}"
    height: "50px"
    padding: "0 20px"
  button-tonal:
    backgroundColor: "{colors.orchid-soft}"
    textColor: "{colors.orchid-text}"
    typography: "{typography.headline}"
    rounded: "{rounded.medium}"
    height: "50px"
    padding: "0 20px"
  button-outlined:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.orchid-text}"
    rounded: "{rounded.medium}"
    height: "50px"
    padding: "0 20px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.large}"
    padding: "16px"
  status-band:
    backgroundColor: "{colors.ocean}"
    textColor: "{colors.on-band}"
    padding: "20px"
  search-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.medium}"
    height: "48px"
    padding: "0 16px"
  quick-action:
    textColor: "{colors.on-band}"
    typography: "{typography.subhead}"
    rounded: "{rounded.medium}"
    height: "52px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.subhead}"
    rounded: "{rounded.pill}"
    height: "40px"
    padding: "0 16px"
  chip-selected:
    backgroundColor: "{colors.orchid}"
    textColor: "{colors.on-orchid}"
---

# Design System: Reclaim

## Overview

**Creative North Star: "The Campus Help Desk"**

Reclaim should feel like the Security Department counter on a good day: calm, plain-spoken, and clearly in charge of the process. The person using it has usually just lost something and is anxious. The interface answers one question first, "where is my item at?", and gives one clear next step. It stays quiet until there is news, and then it says so plainly. Nothing performs urgency it doesn't have.

The look is "Ocean Orchid": one confident blue ("Ocean") for structure and one bright orchid for action, over cool, paper-light neutrals, set in Outfit. Colour does the structural work: a solid blue band carries the header and each report's status, while everything else sits on white cards over a faintly blue page. Orchid marks what you can do: the main button, the selected chip, links and active icons. Depth comes from tone, not from stacked shadows. Found items are shown as blurred photos: you can see something was found, but the proof stays with the owner.

This system is product-wide. The staff & admin dashboard uses the same palette, type and tokens, adapted for denser desktop work. It rejects the generic SaaS indigo/violet gradient look, full-width success-green banners that take over the theme, and listing-board layouts that put found items on show.

**Key Characteristics:**
- Ocean blue for structure (bands, focus); Orchid for action (filled buttons, selected chips, links, active icons). Status is told by markers and the tracker, not by recolouring whole cards.
- Solid colour bands for "your situation" (header, report status); white cards for everything you browse.
- Outfit throughout, on the platform type ramp; weight, not size, does most of the hierarchy work.
- Flat and tonal: one soft ambient shadow on cards, nothing else lifted.
- Disclosure is visible in the design: blurred photos, type and place only.

## Colors

One saturated blue for structure and one orchid complement for action, on cool, blue-tinted neutrals; semantic colours appear only as small markers. Tints and text were calculated from the two colours in OKLCH, so every neutral carries a hint of Ocean.

### Primary
- **Ocean** (#034EA2, both modes): the header band and report status bands. Labels on it are white.
- **Focus on Band** (#5A9CF7 / #60A2FE): the focus outline for controls that sit on the blue band, picked to stand out from both the band and the white field.

### Secondary
- **Orchid** (#EC51C7, both modes): the fill for filled buttons, selected chips and the current tracker dot on the neutral band. Its label is **On Orchid** (#35182D), a soft, orchid-tinted near-black; white does not read on it.
- **Orchid Text** (#C221A1 / #FF69DE): orchid for text and icons on light or dark surfaces (links, tonal and outlined button labels, the tab bar, spinners, the active search glyph, the empty-search illustration). Orchid itself is too light to read as text on white.
- **Orchid Soft** (#FFEAFC / #661954): soft fill for tonal buttons, the "neutral" report band, step numbers, illustration backdrops and the tab indicator.

### Neutral
- **Paper** (#F3F7FC / #071220): the page background.
- **Surface** (#FFFFFF / #0E1C2E): cards, the search field, outlined buttons, unselected chips.
- **Surface Muted** (#EAF0FA / #16263C): grouped details inside a card (collection point) and notices.
- **Ink** (#0D1C30 / #EDF3FB) and **Ink Secondary** (#51627A / #9BAEC9): primary and supporting text.
- **Hairline** (#DBE5F2 / #21344E): borders, chip outlines, skeletons.

### Semantic
- **Ready Green** (#22C55E): only the final "Ready to collect" tracker dot on a blue band.
- **Success / Warning / Danger** (#15803D, #B45309, #B91C1C with soft fills): inline status where needed. A rejected or failed case uses the danger band (#B91C1C / #991B1B, always with a white label) in place of Ocean.

### Named Rules
**The One Band Rule.** A band is always Ocean, Orchid Soft for a neutral wait, or danger red for a failure. Never invent a band colour per status; the headline marker and the tracker carry the state.

**The Blue Holds, Orchid Acts Rule.** Ocean carries structure and is never used for a button; Orchid marks actions and selection and never fills a band. If an element is something you can tap to move forward, it is orchid; if it tells you where you are, it is blue.

**The Earned Green Rule.** Green is earned by exactly one moment, "Ready to collect", and it shows as one dot, never a filled card or banner.

**The Band Wash Rule.** Secondary controls on the band (quick actions, the inbox button) are a 14% wash of the band's label colour (white), never an Orchid fill.

## Typography

**All text: Outfit** (Google Fonts; loaded per weight 400 to 800, system font fallback). Geometric and friendly, with open counters that stay legible on a phone at small sizes. The tab bar is drawn by the OS and keeps the system font.

### Hierarchy
- **Display** (700, 28/34): screen titles ("Browse", "Profile").
- **Title** (600, 20/25): section titles, empty-state titles.
- **Headline** (600, 17/22): card titles, item names, button labels.
- **Body** (400, 16/22): input text and running copy.
- **Subhead** (400, 15/20): supporting copy, tips, chip labels; 600 on quick actions.
- **Footnote** (400, 13/18): metadata, found times (tabular figures), tracker labels.
- **Caption** (500, 12/16): badges and chips like "New".

**The Weight-Not-Size Rule.** Hierarchy inside a card comes from weight (600 vs 400) and colour (Ink vs Ink Secondary), not from new sizes. Stay on the seven-step ramp.

## Layout

A single centred column, max 640px wide, with 20px side margins. Spacing follows a 4px scale (2, 4, 8, 12, 16, 20, 24, 32). Sections are 20px apart, cards in a list 12px apart, and elements inside a card 8 to 12px apart. The Home header band runs full width and bleeds into the status bar and the iOS overscroll area. Scroll content leaves room for the tab bar (80px on Android, 88px on web; iOS insets it natively). Horizontal chip rows bleed to the screen edges so they visibly scroll.

## Elevation & Depth

Mostly flat and tonal. Depth comes from the band versus the page, and from white cards on the Paper background.

**Shadow Vocabulary**
- **Card ambient** (`0 2px 10px rgba(13, 28, 48, 0.07)`; dark `rgba(0, 0, 0, 0.35)`): every card. The only resting shadow.
- **Floating control** (`0 4px 12px rgba(0, 0, 0, 0.25)`): the dev-only Live settings button. Not for product UI.

**The Tint-Not-Shadow Rule.** To separate a region, change its tone (Surface Muted inside a card, the band above the page) before reaching for a shadow. Never stack shadows.

## Shapes

Soft, rounded rectangles. Cards are 18px; buttons, the search field, quick actions and photos are 14px; small tiles and notices are 10px; chips, badges and the inbox button are pill-shaped. Borders are 1px Hairline, except the search field's 2px border: invisible at rest (it matches the fill) and Focus on Band when focused. Report cards clip their band to the card's radius.

## Components

### Buttons
Calm, full-width, 50px tall, 14px radius, Headline label with an optional 18px icon.
- **Filled** (Orchid, On Orchid label): the one main action in a view ("Report a lost item", "Try again").
- **Tonal** (Orchid Soft, Orchid Text label): secondary actions on white ("Clear filters").
- **Outlined** (Surface, 1px Hairline, Orchid Text label at 500): quiet actions inside a tinted box ("Open in Maps"). Use this because Orchid Soft would fight Surface Muted.
- Pressed: opacity 0.85 and an Android ripple.

### Search field
Sits on the header band. White, 48px, 14px radius, a 22px search glyph, and a typewriter placeholder that cycles example queries ("Search “umbrella”"). On focus the border turns Focus on Band, a Cancel button slides in (72px slot), and the inbox and quick actions step aside (240ms ease-out cubic).

### Quick actions
Two equal buttons under the search field: "I lost something" and "I found something". Translucent white on the band, white 600 Subhead label, 52px, 14px radius. They hide while searching.

### Report card (signature)
A white card whose top is a solid status band (20px padding). It contains: the identity row ("New" pill, item name, "· Lost {date}", chevron), a headline row with an optional 22px marker (sparkle for matched, package for ready), a one-line message, the progress tracker, and one action button in white on the band. Collection details (Surface Muted box, outlined Maps button) appear in the white body only when the item is ready.

### Progress tracker
Four steps: Reported, Matched, Details unlocked, Ready to collect. Past steps are 18px dots filled in a muted white with a check. The current step is a 26px dot with a bold label. Future steps are outlined circles. Connectors are 2px. On "ready" the current dot turns Ready Green.

### Found-item card
A white card per item, 12px apart: a 72px blurred photo (14px radius, blur 14), then item type (Headline) and found location (Subhead with a location glyph), with the found time vertically centred on the right ("3h ago", tabular figures). There is no chevron; the whole card is the button and starts a pre-filled lost-item report.

### Filter chips
A labelled row ("Category", "Location") of single-choice pills that scrolls horizontally, starting with "All". 40px tall, 1px Hairline on Surface; selected is Orchid with an On Orchid label. Only categories and places with items are offered.

### Empty search
A hand-drawn style SVG magnifier (200px, Orchid Soft circle, Orchid Text outline, offset tint, two sparkles), then a Title "No results for “…”", a tip, and a filled "Report a lost item" button.

## Do's and Don'ts

### Do:
- **Do** use Ocean (#034EA2) for every band, Orchid (#EC51C7) with an On Orchid (#35182D) label for every filled action, and translucent white (rgba 255,255,255,0.14) for secondary controls on the band.
- **Do** use Orchid Text (#C221A1 light, #FF69DE dark), not Orchid, for orchid text and icons on surfaces.
- **Do** show found items as blurred photos with type and location only, before verification.
- **Do** keep one filled button per view; use tonal on white and outlined inside Surface Muted boxes.
- **Do** keep text on the seven-step Outfit ramp, and use 600 vs 400 weight for emphasis.
- **Do** honour reduced motion: every transition drops to 0ms.
- **Do** keep every screen calm by default: one headline, one message, one next step per report.

### Don't:
- **Don't** put white text on Orchid, or Orchid text on white: both fall below 4.5:1. Use On Orchid and Orchid Text.
- **Don't** fill a band with Orchid, or a button with Ocean.
- **Don't** use green beyond the single "Ready to collect" dot; no green cards or banners.
- **Don't** show colour, brand or distinctive features in found-item text, search or filters.
- **Don't** add shadows beyond the card ambient shadow, or stack elevations.
- **Don't** use generic indigo/violet SaaS gradients or decorative colour per status.
- **Don't** put a chevron on found-item cards; the whole card is the tap target.

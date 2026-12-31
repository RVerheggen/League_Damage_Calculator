---
name: All In
description: LoL combo damage calculator
colors:
  background: "#141312"
  card: "#1c1b1a"
  popover: "#232120"
  muted: "#282624"
  secondary: "#302e2c"
  accent: "#383533"
  border: "#363331"
  input: "#524e4b"
  health: "#6f6a66"
  muted-foreground: "#b3aca6"
  foreground: "#f5efe9"
  primary: "#f5efe9"
  primary-foreground: "#141312"
  damage-physical: "#ff6b3d"
  damage-magic: "#8fa8ff"
  damage-true: "#f5efe9"
  warning: "#f2c14e"
  destructive: "#ff6478"
  ring: "#ff9a78"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4rem)"
    fontWeight: 700
    lineHeight: 1
  title:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  lg: "0.4rem"
components:
  panel:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    height: "2rem"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    height: "2rem"
  health-bar:
    backgroundColor: "{colors.health}"
    height: "3.25rem"
---

# Design System: All In

The code is the source: tokens and shared classes live in `app/globals.css`. Change a value there first, then here.

## Overview

**Creative North Star: "The Last Sliver"**

The app answers one question: does this combo kill? The answer is the largest thing on the page, and the target's health bar shows why. Everything below it is there to change the setup or check the numbers.

The look is dark and quiet, like charcoal: near-neutral grey surfaces, cream text, and orange for damage. One shape carries the identity, a health bar cut at an angle. It appears in the logo, the main bar, the champion portraits and the combo keys. Everything else is a plain, familiar tool.

**Key Characteristics:**
- The verdict comes first at every screen size.
- One signature shape: the slanted cut.
- Color means something: orange is physical damage or a kill, blue is magic, cream is true damage.
- Always dark. There is no light theme.

## Colors

Near-neutral charcoal greys with one hot orange and one cool blue.

### Primary
- **Ember** (`damage-physical`): physical damage, the kill headline, the logo's cut-off piece and text selection.

### Secondary
- **Magic Blue** (`damage-magic`): magic damage only.

### Neutral
- **Cream** (`foreground`, `primary`, `damage-true`): text, main buttons, switched-on controls and true damage.
- **Soft Cream** (`muted-foreground`): labels and supporting text.
- **Worn Health** (`health`): the health the target has left.
- **Charcoals, dark to light** (`background`, `card`, `popover`, `muted`, `secondary`, `accent`): page, panels, floating layers and hover states.
- **Lines** (`border`, `input`): panel borders and dividers, then control borders.

### Status
- **Warning Yellow** (`warning`): missing or incomplete effects, and abilities without skill points.
- **Error Red** (`destructive`): errors.
- **Focus** (`ring`): keyboard focus.

The rune dialog also uses one accent per rune path, so players recognise them: Precision `#f2c14e`, Domination `#ef5b6c`, Sorcery `#9b7cff`, Inspiration `#4abac4`, Resolve `#7fc46b`. They stay inside that dialog.

### Named Rules
**The Damage Color Rule.** Orange and blue describe damage. Buttons, links and decoration use cream and charcoal.

## Typography

**Display Font:** Barlow Condensed, bold italic. Its lean echoes the slanted bar.
**Body Font:** Barlow. Both are bundled with the app.

### Hierarchy
- **Display** (`display`): the verdict, once per page.
- **Title** (`title`): app name, champion names, panel, dialog and sheet titles.
- **Body** (`body`): the line under the verdict and combo step names.
- **Label** (`label`): stat names, hints and secondary values. Small icon labels and tooltips may go down to 0.75rem, never lower.

Numbers use tabular figures everywhere, so columns line up and values don't jump while editing. They read the same whatever the language of the browser: 1,180 and 1.12 s, from `src/domain/format.ts`.

## Layout

Order: header, verdict with health bar, then the workspace.

- **Wide (1280px and up):** three columns, with the attacker left, the combo and full breakdown in the middle, and the target right.
- **Below that:** tabs for Attacker, Target, Combo and Results. The verdict stays above the tabs. The tabs stick to the top, and once the verdict is scrolled away its headline and a thin health bar stick above them. Everything that can be pressed is at least 44px high here, and typed text is 1rem so phones do not zoom in.
- **Phone:** combo step controls move to their own line. Nothing may scroll sideways at 375px. The minimum supported width is 320px.

Panels are padded 1rem, or 1.25rem for the combo and breakdown on wider screens. Rows inside a panel are separated by lines, not by more boxes.

## Elevation & Depth

The page is flat. Panels stand out through a slightly lighter grey and a 1px border, without shadows. Only layers that really float, such as tooltips and dialogs, have a shadow.

## Shapes

- **Slant** (`--slant`, -22deg): the health bar and the damage color markers.
- **Matching cut** (`polygon(20% 0, 100% 0, 80% 100%, 0 100%)`): champion portraits and combo keys.
- **Soft corners** (`rounded.lg`): panels, buttons, fields and item slots.
- **Circles:** runes and shards, as in the game.

### Logo

The Last Sliver: a health bar with one piece cut off, orange for the piece and cream for the rest. The header version is `src/features/calculator/brand-mark.tsx`. Browser and phone icons use dark bars on an orange tile, so they stay readable when small.

## Components

### Verdict and health bar (signature)
The headline says who survives with how much health, or who dies. One line below gives the damage, time and share of health, or the damage to spare. When steps have to wait until they are ready, the line also says how much of the time that is. A yellow line names abilities without skill points. Each hit is its own segment with a 3px gap, sized by the health it took and split by damage type. Remaining health is on the left. A caption above says whose bar it is and how to read it, and the remaining piece shows the health left. Segments too narrow for a label show none; the combo list has the name and amount. The bar is a chart, not a control: no hover effect and no pointer. Sizes change over 420ms with `cubic-bezier(0.16, 1, 0.3, 1)`, and instantly when reduced motion is on.

### Combo steps
Slanted key (the game icon for a summoner spell), name and options, then the damage and the health left, then the controls. A switched-off step fades but stays readable. A step that waits says how long and for what under its options: its cooldown, attack speed or a reload. An ability without skill points does nothing and says so in yellow.

### Panels
Charcoal surface, 1px border, soft corners. Never a panel inside a panel.

### Buttons
Cream for the main action, outlined for the rest, no background for header and row actions. Hover changes the background, focus shows one 2px line in the focus color, and disabled buttons fade to 50%.

### Fields
Typed values are cream. Placeholders are dimmer and italic, and say what happens when the field is empty, such as Auto or Full. Focus is a single 2px line drawn inside the edge, so it never doubles or gets cut off. Browser number arrows are hidden.

### Icons
Game things use the League client's own icons from the current patch: champions, abilities, items, runes, shards, the rune symbol and the stat symbols (`src/features/calculator/client-icons.ts`). Plain actions such as copy, delete and share use Heroicons Micro, always at 16px, the size it is drawn for. The drag handle is our own, on the same grid.

### Champion stats
Health, AD, AP, attack speed (AS), armor and magic resist in two rows of three, each with its game icon.

### Item slots and runes
Empty slots show a plus. Unselected runes are greyed out; selected ones get full color and their path's accent. Every rune, shard and path shows its name below the icon.

### Details
Abilities, items and runes show their details on hover and keyboard focus, and on a tap by touch (`details-tooltip.tsx`). Details are at most 70% of the screen high, so there is always room beside them to tap them away. A tap on a chosen item shows its details with a button to choose another one, and rows in the item list get an info button on touch screens. The item list is split into full items, boots, parts, starter items and consumables, with one row of stat filters above it. In a formula the value of the chosen rank is bold and the other ranks are muted.

## Do's and Don'ts

### Do:
- **Do** keep the verdict and health bar visible first, above everything else.
- **Do** write labels in plain words and sentence case.
- **Do** pair color with a word or number, so nothing depends on color alone.
- **Do** use the tokens from `app/globals.css` instead of typing new color values.
- **Do** check new work at 1440px, 768px and 375px, with a kill and with a target that survives.

### Don't:
- **Don't** use the slant on ordinary panels, buttons or fields.
- **Don't** bring back slogans, glows, background grids or gradients behind content.
- **Don't** put small capital labels above headings, or number sections.
- **Don't** use text smaller than 0.75rem.
- **Don't** use a monospace font for numbers.

# Span design rules

Span should feel calm and polished: lots of white space, soft rounded cards, clear headings, grey secondary text and one accent colour. These rules are strict. If a screen needs something the rules don't allow, change the rules here first, then the screen.

The brief's rules still apply on top of these: WCAG AA contrast, 44px tap targets, never colour alone, honour reduced motion, one self-hosted font (Geist) and one icon set (Lucide).

---

## 1. Colour

Only these colours. No others, no gradients, no purple, no transparency tricks to make new colours.

| Name | Hex | Use | Contrast |
|---|---|---|---|
| Background | `#FFFFFF` | Every page and every card | |
| Text | `#222222` | Headings, body text, icons, main buttons | 15.9:1 on white |
| Secondary text | `#6A6A6A` | Meta lines, captions, helper text, inactive nav labels | 5.4:1 on white |
| Divider | `#EBEBEB` | Thin lines between rows, card borders, input borders | Decoration only |
| Soft fill | `#F7F7F7` | Secondary buttons, search box, pressed rows, chips | |
| Accent (CHI blue) | `#224FA9` | Links, the active nav tab, selected state, focus ring, "Now" | 7.6:1 on white |
| Accent tint | `#EAF0FA` | Background behind a selected chip or the "Now" tag only | Blue text on it is 6.7:1 |
| Newcomer green | `#1E6B3A` on `#E8F3EC` | Only the "For newcomers" tag | 5.7:1 |
| Moment gold | `#7A5300` on `#FDF3D7` | Only the "Special event" tag | 6.2:1 |

Rules:
- The accent is for things you can tap or things that are selected. Never use it for decoration or large backgrounds.
- Green and gold appear only inside their own tag, and each tag always has a text label (and may have an icon). Never colour alone.
- Errors and warnings use Text colour with an icon and a clear word ("Full", "Small room"), not red or orange.
- Photos and the venue image are the only full-colour things on screen.

## 2. Type

One font: Geist. Exactly four sizes.

| Role | Size / line height | Weight | Colour |
|---|---|---|---|
| Page title | 28px / 34px | 600 | Text |
| Section heading | 20px / 26px | 600 | Text |
| Body | 16px / 24px | 400 | Text |
| Small | 14px / 20px | 400 | Secondary text (or Text inside tags and buttons) |

Rules:
- Bold (600) only for page titles and section headings. Card titles use the Section heading size only if they head a section, otherwise Body at 400.
  - Exception: the label inside a button may be 500 so it reads as a button.
- No other sizes. No all-caps kickers, no letter-spacing tricks, no 11 or 12px text.
- Secondary information goes in Small grey text, never in a lighter weight of Body.
- Join short facts with a middle dot: "Room 319 · 120 seats".

## 3. Spacing

One scale, built on 4px: 4, 8, 12, 16, 20, 24, 32.

- **Page padding:** 24px left and right on every screen. Nothing touches the screen edge except full-width photos and horizontal scrollers.
- **Gap between sections:** 32px, everywhere.
- **Inside a section:** 16px between the heading and its content, 16px between cards.
- **Rows:** 16px top and bottom padding, at least 56px tall.
- **Inside a card:** 20px padding.
- Bottom of the page leaves room for the nav bar plus 32px.

## 4. Surfaces

- **Radius:** cards 16px, buttons and inputs 12px, tags and chips fully round (999px), photos 12px.
- **Cards:** white, a 1px `#EBEBEB` border, and at most one very soft shadow: `0 2px 8px rgba(0,0,0,0.06)`. Nothing heavier.
- **Never a card inside a card.** If something inside a card needs grouping, use a divider or a Small heading, not another box.
- **Most lists are rows, not cards.** A list is a stack of rows with a 1px `#EBEBEB` divider between them and no divider above the first or below the last. Rows sit straight on the page or inside one card.
- **Sheets (drawers):** white, 16px top corners, a grab handle, the same page padding. The backdrop is `rgba(0,0,0,0.4)`.
- No coloured panels, no tinted section backgrounds, no banners in colour. Highlights use a divider, a heading or a tag.

## 5. Icons

- Lucide line icons only, 1.75px stroke, in Text colour (or Secondary text when they sit next to Small text).
- Sizes: 24px in the nav and page header, 20px in rows and buttons, 16px next to Small text.
- No coloured squares or circles behind icons. An icon sits on its own next to its label.
- No sparkle icons, no emoji, no decorative illustrations. AI content is labelled with words ("AI summary"), not a sparkle.
- An icon never stands alone without a label or an aria-label.

## 6. Buttons and links

Three styles only.

| Style | Look | When |
|---|---|---|
| Main | `#222222` fill, white 16px label, 48px tall, 12px radius | The one action the screen is for |
| Secondary | `#F7F7F7` fill, Text label, 48px tall, 12px radius | Every other button, including Cancel |
| Text link | Accent colour, underlined on hover and focus, 44px tap area | Navigation inside text, "Show all", "See on map" |

Rules:
- **At most one Main button per screen** (a sheet counts as its own screen). If two things feel equally important, one becomes Secondary.
- Disabled buttons keep their shape, with Secondary text colour and no fill change, and say why nearby.
- Icon-only buttons (close, back, remove) are 44px circles with no fill, an icon in Text colour, and an aria-label.
- Focus ring on everything: 2px Accent outline with 2px offset.

## 7. Page header

Every screen uses the same header, top to bottom:

1. **Top bar** (48px): a back button (chevron plus the word "Back") on the left on every screen except the four nav tabs; optional icon buttons on the right.
2. **Page title** (28px, 600).
3. **Optional one-line subtitle** in Small grey text.

Then 32px, then the first section. Home's "Welcome to Day n" title follows the same pattern: the page title is "Day n", with "Welcome to" as the subtitle line.

## 8. Tags

- Fully round, 28px tall, 12px side padding, Small text, optional 16px icon.
- Neutral tags: `#F7F7F7` fill, Text label.
- Only three coloured tags exist: "For newcomers" (green), "Special event" (gold) and "Now" (accent tint).
- "Plenary" (keynotes, awards) uses a neutral grey tag, because only special events get gold.
- At most two tags on one card.

## Building blocks

Screens are built from the shared components in `src/components/kit.tsx`: PageHeader, Section, Card, List and ListRow, Button (main, secondary, link) and Tag (newcomer, special, now, neutral). All values come from the tokens at the top of `src/styles.css`.

## 9. Navigation bar

- White, a 1px `#EBEBEB` top border, no shadow, no floating pill.
- Four items, each a 24px icon above a Small label.
- The active item uses the Accent colour for both icon and label. Inactive items use Secondary text.

## 10. Motion

- Only fades and short slides (200ms, ease-out) for sheets and page changes.
- Nothing bounces, pulses or auto-plays when reduced motion is on.

---

## Quick checklist for any screen

- [ ] Only the colours in section 1, and blue only on things you can tap or that are selected
- [ ] Only the four text sizes, and bold only on headings
- [ ] 24px page padding and 32px between sections
- [ ] No card inside a card, and lists are rows with thin dividers
- [ ] Line icons in Text colour, with nothing behind them and no sparkles
- [ ] One Main button at most
- [ ] The standard page header
- [ ] Every tag and state also has a word, not just a colour

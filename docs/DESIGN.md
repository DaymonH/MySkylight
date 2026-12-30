# Design: MySkylight

Status: draft. The looks were requested by the owner on 2026-12-30. Tested with users: no.

## Brief

- **User:** one family, including children, on a shared wall screen; adults on phones.
- **Moment:** on the wall, passing through the kitchen. On the phone, a quick add or change.
- **Job:** know what is happening today and get chores done.
- **Main action:** wall: tick off a chore. Phone: add or change an event, chore, list item or meal.
- **Success number:** not decided.
- **Limits:** one developer. The wall tablet runs Kiwi (Chrome); CSS must work in Chrome 111.

## Platforms

| Surface | Screen | Read from | Navigation |
| --- | --- | --- | --- |
| Wall `/device` | 24 to 27 inch, maybe 32 (owner's estimate, not measured) | 1 to 2 m | side rail |
| Phone `/app` | 320 px wide and up | in the hand | bottom bar below `sm`, header menu above |

Light and dark on both.

## Taste

- **Likes:** the owner wants to choose between four looks in Settings rather than fix one.
- **Dislikes:** not decided.
- **Rejected looks, and why:** none.

## Identity

Not decided: the one idea, the mark and the app icon.

## Looks

A look sets type, shape, spacing and how panels are drawn. It is separate from the colour theme, is chosen
in Settings, and is stored per device (`skylight:settings:look`). Rules live in `app/looks.css`.

| Look | Headings | Panels | What it is for |
| --- | --- | --- | --- |
| Warm (default) | Fraunces, serif | rounded cards with a soft shadow | the original design |
| Calm | Inter 500 | no boxes, hairlines | quiet, few lines |
| Bold | Inter 800, larger clock | 2 px edges, a colour band for each person | reading at a distance |
| Compact | Inter 600 | flat, tight spacing, small corners | most on one screen |

Rules for new screens:

- Draw a panel with `bg-card ... shadow-sm`, so every look can restyle it.
- Mark chore rows `data-ui="chore"`, event rows `data-ui="event"`, person headers `data-ui="person-head"`
  with `style={personBand(color)}`.
- Use the spacing and radius utilities, not fixed pixel values: looks change `--spacing` and `--radius`.
- Check all four looks, light and dark.

## Type

Inter for text; Fraunces for headings in the Warm look. On the wall the root size is 16 px times
`--kiosk-scale`:

| Wall text size | Scale |
| --- | --- |
| Normal (default) | 1.2 |
| Large | 1.35 |
| Largest | 1.5 |

## Colour

Seven colour themes, each with light and dark tokens in `app/globals.css`. Text on a member or event colour
uses `fillWithText` (`lib/colors.ts`), which keeps 4.5:1.

## Space and shape

Tailwind spacing scale. Touch targets at least 44 px (`touch-target` utility).

## Pictures and icons

Lucide icons. Chores may carry an emoji chosen by the family.

## Motion, haptics, sound

Star pop and confetti on completion; both stop with reduce motion.

## Voice

The UI says "chore" and "to-do", never "task". The rest is not decided.

## Screens

See `docs/FEATURES.md`.

## Components

`components/ui/` (shadcn), `components/load-state.tsx` (error, offline, loading),
`components/today/scroll-hint.tsx` ("More" on the wall).

## Not decided yet

- The one idea, the mark and the app icon (the installed icon is still an older "SC" mark).
- What each phone screen leads with, the new-chore field order, the offline state.
- Dislikes, voice, success number.

## Decision log

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-30 | Weeks start on Monday | match meals |
| 2026-12-30 | Wall Today keeps both columns and folds finished items | fit more without hiding either |
| 2026-12-30 | Wall Settings stays open to children | owner's choice |
| 2026-12-30 | Four selectable looks, plus a wall text size | owner wants each look available; screen size not measured |

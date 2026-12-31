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

- **Likes:** the Warm look (the default). All four looks stay selectable in Settings.
- **Dislikes:** wasted space, such as a phone column that holds only the word "Today".
- **Rejected looks, and why:** none.

## Identity

The mark and app icon is a white calendar on a coral rounded square (`public/icon-*.png`, `app/favicon.ico`).
The one idea is **a colour for each person**: wherever something belongs to someone (events, chores,
stars, wall columns), their colour and initial or name show it. Colour never stands alone. Member
colours are not reused to decorate things that belong to nobody.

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

## Phone screens

- Content first: today's items on top. Filters open from one button and stay open while a filter is on.
  "Missed" chores fold to one line below today. No explanation sentence under a page title.
- Full width: a label that heads a group goes above it on a phone, not in a side column.
- New chore: title, who, how often, when. Everything else behind "More options".
- Offline: a bar says so and counts unsent changes (`components/offline-bar.tsx`); list items added
  offline show "Waiting to send". Changes are held in memory, so the app must stay open.

## Voice

Plain and friendly: short, warm sentences and no jokes ("All done for today."). An error says what failed
and what to do next. The UI says "chore" and "to-do", never "task".

## Screens

See `docs/FEATURES.md`.

## Components

`components/ui/` (shadcn), `components/load-state.tsx` (error, offline, loading),
`components/today/scroll-hint.tsx` ("More" on the wall).

## Not decided yet

- The success number.
- The wall rail still shows a letter M, not the calendar mark.

## Decision log

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-30 | Weeks start on Monday | match meals |
| 2026-12-30 | Wall Today keeps both columns and folds finished items | fit more without hiding either |
| 2026-12-30 | Wall Settings stays open to children | owner's choice |
| 2026-12-30 | Four selectable looks, plus a wall text size | owner wants each look available; screen size not measured |
| 2026-12-30 | Phone screens put content first | the first event started past half of a small screen |
| 2026-12-30 | New chore form asks who and how often first | owner's choice |
| 2026-12-30 | Coral calendar mark replaces the "SC" icon | the old icon belonged to another app |
| 2026-12-30 | Offline state is shown | a silent queue invited double entry |
| 2026-12-30 | Warm stays the default look | owner likes it most |
| 2026-12-30 | Phone schedule puts the day above its events | the side column wasted width |
| 2026-12-30 | Identity: a colour for each person | owner's choice |
| 2026-12-30 | Voice: plain and friendly | owner's choice |

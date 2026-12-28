# Colony design tokens — verified from Figma

Read directly from the Figma file "Colony Master" (Rejoice's copy), Local variables + Text styles, on 24 Dec 2026.
These are the source of truth. Do not invent colours or sizes outside this list.

## Colour — collection "Color", mode "Dark Mode" (67 variables)

| Group | 100 | 200 | 300 | 400 | 500 | 600 |
|---|---|---|---|---|---|---|
| Primary (amber) | #F5DDB8 | #EBC086 | #DFA866 | **#D4934A** | #B87E3D | #9B6830 |
| Secondary (teal) | #DEF5F3 | #BFEDE7 | #A2E2DA | **#7DD9D1** | #4FBFB6 | #2E8E87 |
| Success | #DCEAD4 | #BFDBB0 | #9DCB89 | **#7CB369** | #5E9450 | #426A38 |
| Warning | #FAEDC0 | #F4DC8E | #EED167 | **#E8C547** | #C4A535 | #8E7821 |
| Danger | #F5D4D4 | #ECAEAE | #E08585 | **#D45B5B** | #B04545 | #803030 |
| Lavender | #EBE3F3 | #D7C8E5 | #B8A4D0 | **#9B7FB8** | #7C5DA0 | #5C4378 |

Bold = the main brand step (400).

| Token | Value |
|---|---|
| Active menu | #DFA866 |
| Background / Default | #151210 |
| Surface / 1 | #1F1A16 |
| Surface / 2 | #2A2420 |
| Surface / 3 | #36302A |
| Text / Primary | #F5EFE7 |
| Text / Secondary | #B8AFA3 |
| Text / Tertiary | #7A7269 |
| Text / Disabled | #524C45 |
| Text / On-Brand | #050507 |
| Border / Subtle | #2A2420 |
| Border / Default | #3A332C |
| Border / Strong | #524A42 |

### Light (cream) tokens — group "Light Mode" (use for cream website sections)
| Token | Value |
|---|---|
| Light Background default | #FAF8F5 |
| Light surface 1 | #FFFFFF |
| Light surface 2 | #EFECE5 |
| Light surface 3 | #E7E3DA |
| TextField-Badges | #FDFCFA |
| Light text primary | #1C1B19 |
| Light text secondary | #5B584F |
| Light text tertiary | #807C72 |
| Light text disabled | #C7BFB3 |
| Light text on-brand | #050507 |
| Light Border Subtle | #EFECE5 |
| Light Border default | #E4E1D8 |
| Light Border strong | #D2CDBF |
| Red-Text / Red-Bg | #B42318 / #FEE4E2 |
| Warning-Text / Warning-Bg | #8A4B0F / #FCEACB |
| Success-Text | #067647 |

(The file also has a "Midnight Merge" collection — an alternate blue theme. Not used.)

## Typography — collection "Typography" (16 variables)
- **font-family / primary: Manrope** (product UI and body text everywhere)
- font-size: xs 12 · sm 14 · base 16 · lg 18 · xl 20 · 2xl 24 · 3xl 30
- font-weight: regular 400 · medium 500 · semi-bold 600 · bold 700
- letter-spacing: tight 1 · medium 1.5 · wide 2 · caps 5 (Figma % values)

### Text styles (17, all Manrope)
| Style | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|
| text/3xl | 30 | bold | auto | 0% |
| text/2xl | 24 | bold | 150% | 1% |
| text/xl | 20 | semibold | 150% | 1% |
| text/lg | 18 | semibold | 150% | 1% |
| text/base-semibold | 16 | semibold | 160% | 1.5% |
| text/base | 16 | regular | 150% | 1.5% |
| text/sm-semibold | 14 | semibold | 150% | 2% |
| text/sm | 14 | regular | 150% | 2% |
| text/xs-semibold | 12 | medium | 150% | 2% |
| text/xs | 12 | regular | 150% | 2% |
| text/xs-caps | 12 | medium | 150% | 5% |
| button/primary | 16 | medium | 150% | 2% |
| button/secondary | 16 | medium | 150% | 1% |
| label/action | 14 | medium | 150% | 1% |
| link/base | 16 | medium | 150% | 1.5% |
| link/sm | 14 | medium | 150% | 2% |
| link/xs | 12 | medium | 150% | 2% |

`text/xs-semibold` is medium in Figma despite its name. `text/xs-caps` is uppercase.

### Website display font
- **Cormorant Garamond SemiBold** — the serif used for the "COLONY" wordmark and big section headings on the dark orb landing page (verified on the Pricing heading "Unlock your full potential.").
- **Decided 2026-12-24:** in this build Cormorant is used only for the COLONY name (hero and logo). Every heading is Manrope, as in design E, including headings that A sets in the serif.
- Your first homepage (H) used a monospace "Colony" wordmark — not used in this build unless chosen.

## Corner radii (read from Figma screens)
| Token | Value | Used for |
|---|---|---|
| sm | 6 | active tab, checkbox |
| md | 10 | inputs |
| lg | 12 | buttons, cards, tab bar |
| xl | 16 | FAQ accordion |

Badges, avatar chips and round icon buttons are fully rounded.

## Component values (read from Figma screens)
| Piece | Values |
|---|---|
| Button | 48 high, padding 24/12, gap 10. Small: 41 high, padding 20/10. Solid: Primary 400, hover 300, focus 500. Outline: Surface 1, Border Default; hover Surface 2, focus Surface 3. Disabled: Surface 3 with Text Disabled |
| Input | 54 high, padding 20/15, gap 10, Surface 2 fill, 1px Surface 3 border |
| Badge | 31 high, padding 10/5, label/action text, 8% tint of the status colour (step 500). Medium text is Warning-Bg #FCEACB (sampled from the PNGs) |
| Card | Surface 1, Surface 3 border. Small: padding 16, border 1.5. Large: padding 24, border 1 |
| Avatar chip | 38 high, padding 3/12/3/3, gap 6, Surface 2 |
| Tabs | 49 high, padding 6, gap 6, border 1.5. Tab: 37 high, padding 12/8. Active: 10% Primary 400 tint, Primary 400 text |
| Accordion | Surface 1, padding 24, 20 between question and answer, 16 between items |
| Toggle | 25 x 12.5, Primary 400 track, white knob |
| Round close button | 48, Surface 2, 1px Surface 3 border |

### Agreed changes from Figma (readability, 24 Dec 2026)
- High and Blocked badge text: Danger 300 (High used a red outside the 67 colours; Blocked used Danger 400).
- Low badge text: Success 400 (was Success 500).
- Selected status chip: Text On-Brand on Primary 500 (was Text Primary).
- Input focus: Primary 400 border. Input error: Danger 400 border, Danger 300 message. Figma only has light versions.

## Effect styles (names in Figma)
for blur · mobile nav dropshadow · for nav · Mobile light mode shadow · mobile bottom lightmode shadow · glass effect (2 inner shadows + background blur) · Mockup shadow · pill effect.
Exact shadow values weren't extracted; match them visually from the reference PNGs and keep shadows warm-toned and soft.

## Colour styles (names in Figma)
Napkin Background · napkin white background · active plan · blue / purple / pink / green / peach gradient · colony color gradient · Colony. Gradient values weren't extracted; use them only where a reference PNG shows them (e.g. the "A quiet moment" dashboard card).

# Accessibility

Rules for contrast, structure, focus, targets, labels, alt text and resizable text. They apply to every component; component files only add what is specific to them.

Sources: [Principles](https://m3.material.io/foundations/overview/principles) · [Assistive technology](https://m3.material.io/foundations/overview/assistive-technology) · [Designing overview](https://m3.material.io/foundations/designing/overview) · [Color contrast](https://m3.material.io/foundations/designing/color-contrast) · [Structure](https://m3.material.io/foundations/designing/structure) · [Flow](https://m3.material.io/foundations/designing/flow) · [Elements](https://m3.material.io/foundations/designing/elements) · [Writing best practices](https://m3.material.io/foundations/writing/best-practices) · [Text truncation](https://m3.material.io/foundations/writing/text-truncation) · [Text resizing](https://m3.material.io/foundations/writing/text-resizing) · [Alt text](https://m3.material.io/foundations/content-design/alt-text) · [User needs](https://m3.material.io/foundations/building-for-all/user-needs) · [Co-design](https://m3.material.io/foundations/building-for-all/co-design)

## Numbers

| Attribute | Value |
| --- | --- |
| Large text (from 14pt bold or 18pt regular) and graphics | at least 3:1 against the background |
| Small text | at least 4.5:1 against the background |
| Container of a clustered control (for example one button in a group) | at least 3:1 against the background |
| Container of a standalone, prominent control (FAB) | no 3:1 requirement |
| Disabled states, decorative parts of images | no contrast requirement |
| Touch target | at least 48 x 48dp (about 9mm; recommended physical range 7-10mm) |
| Pointer target (mouse, stylus) | at least 44 x 44dp |
| iOS touch target | 44 x 44dp |
| Typical icon | 24dp visible inside a 48dp target; a 40dp icon also gets a 48dp target |
| Space between targets | 8dp or more in most cases |
| Text enlargement to support | at least 200% |
| Alt text length | see the conflict under "Alt text" |

In HCT terms, a tone difference of 40 guarantees at least 3:1 and a difference of 50 guarantees at least 4.5:1 (see [glossary](glossary.md)).

> Conflict: this page accepts 44 x 44dp for pointer targets, while the [density page](layout.md#density) asks for 48 x 48 CSS px as the default. Using 48 satisfies both.

## Principles

- Let people adapt the default experience: offer settings instead of one fixed behaviour.
- Research needs before you design the solution, and use unexpected problems as input for the next version.
- Treat WCAG as the starting level, not the goal.
- Use native controls and semantic HTML first. A custom element for a standard task (a banner that acts as a dialog) needs extra assistive technology testing.
- Annotate designs with focus, keys, roles and labels before handing them over.

### People and testing

- Test with people who differ in age, culture, disability, education and literacy, ethnicity, gender, geography, physical attributes, race, religion, sexual orientation, socioeconomic status and technology skill.
- Involve overlooked communities early and through every stage, not only in a final test. Ask who is excluded, what harm that causes, and how feedback changes priorities.
- For AI or ML features, plan how to reduce bias.

## Assistive technology to support

| Technology | How it moves through the UI |
| --- | --- |
| Keyboard, D-pad, trackball | Linear, from one interactive element to the next |
| Screen reader (speech or braille) | Reads visible text plus hidden labels, headings and alt text, in source order |
| Switch input | Highlights items one after another until the user picks one |
| Magnifier, voice input, input tracking | Needs large targets, and visible names that match what users say (inferred) |

## Structure

- Write the HTML in the intended reading order. CSS changes the look, not what a screen reader follows.
- Put important actions at the top or bottom of the screen, and place related items of equal rank next to each other.
- Keep task flows short. Each extra button, image or line of text adds complexity.
- Never carry meaning with one cue only: combine colour, shape, text and motion.

### Landmarks

| Role | Contains | How many |
| --- | --- | --- |
| `navigation` | Lists of navigation links | Several allowed; label each |
| `search` | A search field | |
| `main` | The main content | One |
| `banner` | Header content repeated between pages | One |
| `complementary` | Sidebar that also makes sense alone | |
| `contentinfo` | Footer information about the site | One |
| `region` | Important content block, may sit inside `main` | Always label |
| `form` | Collects user information | |

- Label every region, and every landmark role that occurs more than once ("Primary", "Pagination").
- Leave the role name out of the label.

### Headings

- Use a single H1 for the page title (recommended).
- Go down in order, H1 to H6, without skipping a level.
- Choose the level from the content hierarchy. The visual size may differ.
- If a heading text is not meaningful, change it for everyone or give it an accessible label.

## Focus and keyboard

| Key | Action |
| --- | --- |
| Tab | Next interactive element or group |
| Shift + Tab | Previous interactive element or group |
| Arrow keys | Move inside a component: menu items, cells, sub-elements of a group |
| Enter | Activate a link or button; submit a form when a form item has focus |
| Space / Enter | Toggle a focused switch |

- Keep the default tab order, which follows the DOM. Change it only for a pattern that really differs.
- Decide the initial focus of a screen from its most common goal (a search page starts in the search field).
- Decide the initial focus of each component with several interactive elements, such as a dialog or a complex card.
- When a dialog opens, move focus into it, usually to a specific control. When it closes or is cancelled, return focus to the element that opened it.
- For a dense set of related items, make the group one tab stop and move inside it with arrow keys.
- Check that primary and secondary journeys can be completed by keyboard alone.
- For the focus ring and state layers, see [interaction](interaction.md#focus-indicator).

### Shortcuts

- Use at least two keys by default. Single-key shortcuts fire by accident for speech and keyboard users.
- Document all custom shortcuts in a list, tutorial or help page.
- If a single-key shortcut exists, offer at least one of these, best first: remap it to include a non-printable key; make it active only while the relevant component has focus; let the user turn it off (temporary fix only).

## Labels and roles

| Needs an accessible label | Does not need one |
| --- | --- |
| Icon-only or unclear buttons | Plain, non-interactive text |
| Interactive images | Buttons with clear text ("Download image") |
| Progress bars, error cues and other visual signals | Decorative icons and images: hide them |
| Status icons and meaningful images | |
| Generic links ("Learn more") | |
| Repeated generic buttons (several "Save" on one page) | |

- Describe the purpose, not the picture: "Search", not "Magnifying glass"; "Voice search", not "Microphone".
- Leave out the control type. The role already announces it, so "Got it button" is read as "Got it button button".
- Give every interactive element a role. Elements that look alike but behave differently need different roles.
- Keep labels short: content, purpose, behaviour.

## Alt text

- Skip alt text when removing the image loses no information. Use `alt=""` so screen readers ignore it.
- Describe the meaning in this context, not every detail. In a shop, describe the product only.
- Do not begin with "image of" or "picture of". Naming the type is fine when it helps: chart, infographic, map, graph, screenshot, headshot, diagram.
- Never leave a file name as alt text.
- Change the alt text when the same image is used in another context.
- Use the same words as the caption and nearby text ("vintage" or "antique", not both), but do not repeat the caption.
- Put essential text that is embedded in an image into the alt text. Better: keep it out of the image.
- Write captions that also help people who can see the image.

> Conflict: the Writing page limits alt text to 125 characters; the Alt text page says 140. Staying within 125 satisfies both.

### Charts

- Pattern: summary of the data type, plus the reason for showing it. Include a few key values, not every data point.
- Chart that supports a story: state the takeaway and its main numbers.
- Chart for analysis: describe the structure, say that there is no single takeaway if so, and link to the data. Do not add your own conclusion.
- Prefer interactive charts with tooltips per data point for complex data.

### Motion and video

- Give informative GIFs and animations alt text like a title: what happens, not each step.
- Long videos need a video description track instead of alt text.

### Contrast inside images

- Essential text and shapes in an illustration follow the 3:1 and 4.5:1 rules. Decorative parts do not.

## Resizable text

- Scale font size and line height together by the same factor. 14pt at 2x is 28pt.
- Keep padding and gaps at their 1x size. A button keeps 8dp above and below and 24dp at the sides at 1x, 1.3x and 2x.
- Do not scale components without text: icon buttons, checkboxes, radio buttons, progress indicators.
- If the OS does not control text size, offer multipliers such as 1.5x and 2x. Calculate from the default size at density 0.
- Avoid the four usual faults: container that does not grow and clips; text that ignores the setting; overlapping elements; unwanted truncation.

| Method | Use it for |
| --- | --- |
| Grow the container | Default for cards, buttons, list items |
| Reflow | Rows that no longer fit: stack side-by-side buttons |
| Scroll | Long content that cannot fit. Vertical is better; never ask for both directions |
| Enlarged label in a tooltip on touch and hold | Places with fixed space: [top app bar](../components/app-bars.md), [navigation bar](../components/navigation-bar.md), [navigation rail](../components/navigation-rail.md), fixed [tabs](../components/tabs.md). The label itself stays at 1x |

## Wrapping and truncation

- No content or function may be lost when users change text size, spacing or language.
- Wrap text that is critical, or when there is room. If it still does not fit, add a way to see the rest.
- Use an ellipsis only when a tooltip or link reveals the full text. An ellipsis without that is not accessible, and even with it some people struggle.
- Let containers change size to fit their content, and use all the space they have before cutting text.

## Do and don't

**Do**
- Use the platform dialog for confirmations: assistive technology already knows it.
- Give each button in a cluster 3:1 contrast with the background, so that users can tell the buttons apart.
- Mark decorative images as hidden, so that they add no noise.

**Don't**
- Put essential information only inside an image: screen readers cannot read it.
- Cut off a checkbox label with an ellipsis and no way to read the rest.
- Rely on visual layout to convey order: the DOM decides it.

## Look at

- [Target size and spacing](../full/media/foundations-designing/m0qv7efk-6.png): 48dp targets with 8dp between them
- [Landmark map](../full/media/foundations-designing/lwj3ys8l-2.png): banner, search, navigation, main, region and complementary on one page
- [Group as one tab stop](../full/media/foundations-designing/lwj44h3h-8.png): Tab to the group, arrows inside it
- [Labels and roles](../full/media/foundations-designing/m5r5d64m-9-1.png): icon buttons with their label and role
- [Text at 1x, 1.3x and 2x](../full/media/foundations-writing/lwj5gt05-9.png): padding stays 8dp and 24dp
- [Resizing faults](../full/media/foundations-writing/lwj5iwyv-14.png): clipping, fixed text, overlap, truncation

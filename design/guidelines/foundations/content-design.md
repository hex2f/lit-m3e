# Content design

How to write UI text: style, word choice, punctuation, text for translation, and notifications. The rules are for American English UI text.

Sources: [Overview](https://m3.material.io/foundations/content-design/overview) · [UX writing best practices](https://m3.material.io/foundations/content-design/style-guide/ux-writing-best-practices) · [Word choice](https://m3.material.io/foundations/content-design/style-guide/word-choice) · [Grammar and punctuation](https://m3.material.io/foundations/content-design/style-guide/grammar-and-punctuation) · [Global writing](https://m3.material.io/foundations/content-design/global-writing/overview) · [Global word choice](https://m3.material.io/foundations/content-design/global-writing/word-choice) · [Notifications](https://m3.material.io/foundations/content-design/notifications)

Fall back to AP style for anything not covered here. For alt text and accessible labels, see [accessibility](accessibility.md#alt-text).

## Core rules

- Write in sentence case everywhere: titles, headings, labels, menu items, navigation, app bars, buttons. Product and brand names keep their capitals.
- Never use blocks of capitals: they are not accessible.
- State what will happen and how to undo it, in neutral words. Do not warn, scare or steer. Example: title "Move to trash?", text that says the item is deleted after 30 days.
- Use specific headings and subheads so that people can scan.
- Spell words out while there is room. Avoid "e.g." and "etc.": write "for example" and "and more". AM and PM are fine.

## Pronouns

- Address the user as "you" and "your".
- Do not mix "my" and "your" in the same context. Choose "your", or drop the pronoun.
- Avoid "I", "we" and "our" as the voice of the product.
- Exception: first person in agreements, to stress ownership ("I agree to the terms of service").

## Punctuation and grammar

| Topic | Rule |
| --- | --- |
| Period | Leave it out after a single sentence: labels, tooltips, bullets, dialog text, links. Use it for several sentences, or a long or complex one |
| Contractions | Use them ("can't"). Write "do not" only when caution needs weight |
| Serial comma | Use it in lists of three or more, except before an ampersand |
| Comma and quotes | Comma goes inside the quotation marks |
| Numbers | Commas from 1,000 to 1 million. None in street addresses, radio frequencies or years. Above 1 million, "23M" is fine when only the scale matters |
| Colon | None after a heading for a list; use one before a list inside body text |
| Exclamation mark | Only for greetings and real achievements. Not in empty states or common tasks |
| Ellipsis | For an action in progress or unfinished text. No space before it. Not on buttons or menu items, even if they open a dialog or start a process |
| Parentheses | To define an acronym or jargon, or name a source. Not for side notes |
| Ampersand | Allowed in headlines, column and table headers, navigation labels and buttons when space is short. Use "and" in sentences, before the last item of a list of three or more, and in email subjects |
| Em dash | Avoid. Use a comma, a period or a new sentence |
| En dash | Ranges, without spaces: 9 AM–Noon |
| Hyphen | Never with spaces around it. Also for negative numbers (-100) |
| Emphasis | Bold. Italics only for a single word or phrase such as a name or title, never a full sentence |

### Hyphens

| Phrase | Hyphenate? | Examples |
| --- | --- | --- |
| Several words acting as one adjective | Yes | case-by-case basis |
| Well-known adjective phrase or proper noun | No | cell phone number |
| Noun made from a verb and an adverb | Yes | sign-off, check-in |
| Adjective phrase used as a noun | Yes | higher-up |
| Long fixed noun phrase | Yes | jack-of-all-trades |
| Verb phrase | No | check in to the room (never "into") |

## Text that will be translated

- Plan for growth: other languages average about 1.5 times the length of English.
- Use short sentences, bullets and headed sections.
- Use examples that work worldwide ("holidays", not one culture's holiday). Otherwise explain the reference in the message description so that translators can replace it.
- Always describe these for translators: locations, names and nicknames, currencies, temperatures, date formats, internet or cable providers.
- Avoid abbreviations, except common ones for time. Explain any you keep in the message description.
- Repeat the noun instead of "it", especially when you describe a user action or an error ("Couldn't move photo").
- Do not start a sentence with "this" or "that" unless the noun follows directly.
- Avoid idioms and slang. Plain words can still be playful next to an illustration.
- Avoid "please", "sorry" and "thank you", above all in errors. "Please" is fine when you ask for something inconvenient.
- Replace technical terms with plain words.
- Do not use one word in two senses in the same text ("filter" as noun and verb). Give context for words such as "home".

## Notifications

A notification must be about the user, precise, timely, actionable and relevant. It is never an unrequested ad, and it is easy to turn off.

| Part | Suggested limit |
| --- | --- |
| Title | under 29 characters |
| Collapsed body | under 40 characters |
| Expanded body | under 80 characters; begin with the collapsed text and extend it |
| Buttons | 1-2 buttons of 1-2 words each |
| SMS, Latin script | under 160 characters |
| SMS, non-Latin script | under 134 characters |

- Put the point first. People skim in an F shape and endings get truncated.
- Make the next action clear, and add the reason to act if you know it.
- Do not repeat the app name: the system already shows it.
- Target a segment and be specific (the neighbourhood, not the city).
- Put dynamic text in the body. If the title must have it, add at most one more word, and prepare a fallback for when it does not fit. A truncated title does not expand.
- Name the weekday instead of "today" or "tomorrow": about 20% of users see a notification on a later day. Exception: it dismisses itself at a set time.
- Do not send notifications or emails during onboarding.
- Offer opt-out in context, and say what the user gains or loses.
- Keep SMS for urgent matters. Leave out full email addresses and long links, and tell translators the limit.
- Use emoji rarely, to add to words and never to replace them. Faces and hand gestures test better than objects. Never use sad faces or stress bad news with emoji.
- Do not joke.

## Do and don't

**Do**
- Write "Your mail isn't available. Try checking your Wi-Fi connection.": it names the owner and the next step.
- Keep the message description up to date: it is the translator's only context.

**Don't**
- Ask "Are you sure?" and play down the result: it hides the consequence.
- Shorten months and days on buttons when the full word fits.

## Look at

- [Text roles on common components](../full/media/foundations-content-design-overview/lvxen940-1p-content-design.png): where headline, label and supporting text go
- [Consequence in a dialog](../full/media/foundations-content-design-style-guide/lvw0frl1-1-do.png): good title and body
- [English next to German](../full/media/foundations-content-design-global-writing/lvuo5uis-4.png): text growth
- [Good notification](../full/media/foundations-content-design-notifications/lw53ls3l-10.png): short and dense

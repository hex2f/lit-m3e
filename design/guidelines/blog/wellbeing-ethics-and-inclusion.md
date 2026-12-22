# Wellbeing, ethics, inclusion and localisation

Defaults that respect people, sample content that represents them, and layouts that survive translation. From the Material blog, 2020-2022. Related current rules are in [foundations/content-design.md](../foundations/content-design.md) and [foundations/rtl.md](../foundations/rtl.md).

Sources: [Effective Localization (2021)](https://m3.material.io/blog/localization-principles-techniques) · [Principles for Digital Wellbeing (2020)](https://m3.material.io/blog/digital-wellbeing-ux-principles) · [Digital Wellbeing and Material (2020)](https://m3.material.io/blog/digital-wellbeing-design-systems) · [Filters and Selfies (2020)](https://m3.material.io/blog/digital-wellbeing-face-retouching) · [Finding Ethical Design (2020)](https://m3.material.io/blog/finding-ethical-design) · [Adjusting the Focus (2021)](https://m3.material.io/blog/inclusive-imagery-at-google) · Sample people [1](https://m3.material.io/blog/asset-people-1), [2](https://m3.material.io/blog/asset-people-2), [3 (2022)](https://m3.material.io/blog/asset-people-3)

## Localisation

From [Effective Localization, 2021](https://m3.material.io/blog/localization-principles-techniques).

- Plan for text to grow by 30%, or to double. Some languages are shorter but taller.
- Leave spare room in buttons and tabs.
- Set a maximum width, let the label wrap and let the height grow. Never cut text off. The example is a button that takes two lines in Malayalam.
- Do not break lines inside Chinese, Japanese or Korean words. The post suggests the Budou library.
- Use Noto for scripts your font lacks. System fallbacks mix weights within a line.
- Pair an icon with a word when its meaning is cultural. A flame does not mean "trending" in Poland.
- Do not replace words with emoji.
- Format dates, numbers and currency with locale data (CLDR). In the browser that is `Intl` (inferred).
- Mirror the layout for right-to-left languages.
- Expect different preferences for density between regions.
- Test translated screens with native speakers.

Material's type scale now also has [language height categories](https://m3.material.io/styles/typography/type-scale-tokens) for taller scripts.

## Defaults and settings

From [Principles for Digital Wellbeing, 2020](https://m3.material.io/blog/digital-wellbeing-ux-principles) unless noted.

- Make the default the option that is best for the person. Example: YouTube offers a setting that silences notifications, preset to 10 PM-8 AM.
- Show people their own behaviour, so they can compare it with their goals.
- Make controls easy to find. In a 2019 study 1 in 3 people had changed or tried to change their tech use, and over 80% of those who acted found it helpful.
- Adapt to time of day, device and place. What works in the morning may not in the evening.
- Judge a feature by three needs: competence, relatedness and autonomy. ([Digital Wellbeing and Material, 2020](https://m3.material.io/blog/digital-wellbeing-design-systems))

## Features that change how people look

From [Filters and Selfies, 2020](https://m3.material.io/blog/digital-wellbeing-face-retouching). In its studies 80% of parents were worried about filters.

- Turn them off by default.
- Use neutral names and icons: "Face retouching", "low", "high". No "beautification", no sparkles.
- Show clearly when the effect is on, both live and after capture.
- Let people compare still images with and without it after capture.

## Ethics

From [Finding Ethical Design, 2020](https://m3.material.io/blog/finding-ethical-design).

- Count every person or place the project affects as a stakeholder, not only the user.
- Do not dismiss a need as an edge case.
- Ask where a best practice came from before you apply it.

## People in imagery and sample content

- Have people with the identity you show review the image. Google's own guidance took 12 focus groups and 16 follow-up interviews. ([Adjusting the Focus, 2021](https://m3.material.io/blog/inclusive-imagery-at-google))
- Get assistive devices right in detail. A reviewer spotted a wheelchair headrest that was too high. (same post)
- Show whole people, not a single trait or stereotype. (same post)
- Give sample people names and lives. Think of "people", not "users". ([Sample people 1, 2022](https://m3.material.io/blog/asset-people-1))
- Choose names that fit more than one gender or nationality, and check that none belongs to a notable person. (same post)
- Do not fill mockups only with your own city and interests. (same post)
- Mix lighting, styles and subjects of photos, so avatars look real. ([Sample people 2, 2022](https://m3.material.io/blog/asset-people-2))
- Store sample people as components, with names, relationships and notes on use. ([Sample people 3, 2022](https://m3.material.io/blog/asset-people-3))

## Look at

- [Button that grows for a longer translation](../full/media/blog-localization-principles-techniques/image-1.png) and [text cut off after translation](../full/media/blog-localization-principles-techniques/image-2.png)

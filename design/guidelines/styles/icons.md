# Icons

Icons identify actions and categories in a small space. Material Symbols, a variable font, is the default set; the older Material Icons still exist but have no variable axes.

Sources: [Overview](https://m3.material.io/styles/icons/overview) · [Designing icons](https://m3.material.io/styles/icons/designing-icons) · [Applying icons](https://m3.material.io/styles/icons/applying-icons) | Catalogue: [fonts.google.com/icons](https://fonts.google.com/icons)

## Sizes and targets

| Icon size | Use | Target size |
| --- | --- | --- |
| 20dp | Dense layouts, mainly desktop | 40dp, when mouse and keyboard are the main input |
| 24dp | Standard | 48dp |
| 40dp, 48dp | Large screens, next to display or headline type, highlighted primary actions | Not given |

> Conflict: the alt text of the 20dp target image repeats "24dp inside 48dp". The image and the text say 20dp inside 40dp.

## Style

| Style | Corners | Choose it for |
| --- | --- | --- |
| Outlined | 2dp outside, square inside | Dense UIs, a light and clean look |
| Rounded | Rounded outside and inside | Heavier type, curved logos, circular elements |
| Sharp | 0dp outside and inside | Rectangular, crisp designs |

- Use one style for the whole set.
- Let the style follow the type and the shapes of the product.
- Keep some symbols filled for recognition: full-body people and proprietary icons.

## Axes

| Axis | Range | Default | Use |
| --- | --- | --- | --- |
| Weight | 100–700 | 400, a 2dp stroke at 24dp | Match the weight of the text next to it |
| Fill | 0–1 | 0 | Show state: 0 unselected, 1 selected. Animate between them |
| Grade | A demo video runs from -48 to 168; the site states no range | 0 | Fine adjustment of thickness with little effect on size |
| Optical size | 20–48dp | — | Set it to the rendered size, so that the stroke stays right |

- Use at least weight 200 at 24dp. Weight 100 is too thin.
- Be careful with heavy weights at 24dp: details close up.
- Use one weight for icons that appear together.
- Use grade 0 for a dark icon on a light background and -25 for a light icon on a dark background. Light shapes on dark look bigger than they are.
- Use a positive grade to emphasise an active icon.
- If the text font has a grade, give the symbols the same one.
- Do not scale a 24dp icon up. Its strokes become too heavy; change the optical size instead.

## With text

- Give icon and text the same size and the same optical weight.
- Shift the icon's baseline down by about 11.5% of the text size. On a shared baseline the icon sits too high.

## Labels

- Label every navigation item.
- Label abstract icons.
- Below 20dp, label complex icons and icons for key actions. Simple ones, such as rating stars, may stand alone while they stay recognisable.
- Leave labels out only where less visual weight is really needed and the meaning cannot be mistaken.

## Localisation

- Test icons with different ages, cultures and languages, and with people who use the internet little.
- Adapt the object to the market: checkout can be a cart, a bag or a basket.
- Colours and symbols change meaning. Red is not the warning colour everywhere, and an owl does not stand for wisdom everywhere.
- For mirroring in right-to-left layouts see [RTL](../foundations/rtl.md).

## Drawing a new icon

Check the catalogue first; it has more than 2,000 variations.

| Part (24dp grid) | Value |
| --- | --- |
| Trim area | 24 × 24dp. Nothing goes outside |
| Live area | 20 × 20dp |
| Padding | 2dp on each side. Content may enter it only to gain visual weight |
| Square keyline | 18 × 18dp |
| Circle keyline | 20dp diameter |
| Vertical rectangle | 16dp wide, 20dp high |
| Horizontal rectangle | 20dp wide, 16dp high |
| Stroke | 2dp, for curves, angles, inner and outer strokes |
| Outer corner radius | 2dp |
| Stroke ends | Square |

- Draw at 100% scale and place the shapes on whole pixels.
- Do not round the corners of strokes in shapes 2dp wide or less.
- Where detail needs room, a thinner stroke is allowed as an optical correction. The paperclip and the ramen bowl use 1.5dp. Do not skew the basic shapes.
- Simplify. Use bold geometric shapes, seen from the front, without tilt or perspective.

## Do and don't

Do
- Use fill to separate selected from unselected in navigation.
- Keep stroke weight and corner radius equal across the set.

Don't
- Mix styles or weights in one set: it looks accidental.
- Draw literal, detailed or organic shapes: they do not read at 24dp.
- Round corners too much: the symbol loses legibility.
- Let an icon leave the trim area: it can be cut off.

## Look at

- Axes, [video](../full/media/styles-icons/m15hn3i9-m0zqvlds-gm3-styles-icons-googlesymbols-3-v01.mp4) and [frames](../full/media/styles-icons/m15hn3i9-m0zqvlds-gm3-styles-icons-googlesymbols-3-v01.mp4.strip.jpg): one symbol at different weight, fill, grade and optical size
- Navigation bar, [video](../full/media/styles-icons/lxyion1g-gm3-styles-icons-googlesymbols-5-v01.mp4) and [frames](../full/media/styles-icons/lxyion1g-gm3-styles-icons-googlesymbols-5-v01.mp4.strip.jpg): fill follows the selection
- [Target 24 in 48dp](../full/media/styles-icons/mlthiy3k-27.png) and [20 in 40dp](../full/media/styles-icons/mlthk52l-28.png)
- [Baseline shift](../full/media/styles-icons/mlhjdahx-23.png): icon beside text, moved down 11.5%
- [Keylines](../full/media/styles-icons/mlhihvvy-16.png): the four base shapes on the 24dp grid

# Examples

Figma page: [Examples](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55594-2480) · 20 components · 202 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Examples/Home-Mobile](#examples-home-mobile) | current | 1 | [spec](specs/examples-home-mobile.spec.json) | [tokens](tokens/examples-home-mobile.tokens.json) |
| [Examples/Upcoming-Mobile](#examples-upcoming-mobile) | current | 1 | [spec](specs/examples-upcoming-mobile.spec.json) | [tokens](tokens/examples-upcoming-mobile.tokens.json) |
| [Examples/Detailed view-Mobile](#examples-detailed-view-mobile) | current | 1 | [spec](specs/examples-detailed-view-mobile.spec.json) | [tokens](tokens/examples-detailed-view-mobile.tokens.json) |
| [Examples/Reviews-Mobile](#examples-reviews-mobile) | current | 1 | [spec](specs/examples-reviews-mobile.spec.json) | [tokens](tokens/examples-reviews-mobile.tokens.json) |
| [Examples/Library-Mobile](#examples-library-mobile) | current | 1 | [spec](specs/examples-library-mobile.spec.json) | [tokens](tokens/examples-library-mobile.tokens.json) |
| [Examples/Gallery-Mobile](#examples-gallery-mobile) | current | 1 | [spec](specs/examples-gallery-mobile.spec.json) | [tokens](tokens/examples-gallery-mobile.tokens.json) |
| [Examples/Messaging-Mobile](#examples-messaging-mobile) | current | 1 | [spec](specs/examples-messaging-mobile.spec.json) | [tokens](tokens/examples-messaging-mobile.tokens.json) |
| [Examples/Gallery-Web](#examples-gallery-web) | current | 1 | [spec](specs/examples-gallery-web.spec.json) | [tokens](tokens/examples-gallery-web.tokens.json) |
| [Examples/Home-Web](#examples-home-web) | current | 1 | [spec](specs/examples-home-web.spec.json) | [tokens](tokens/examples-home-web.tokens.json) |
| [Examples/Upcoming-Web](#examples-upcoming-web) | current | 1 | [spec](specs/examples-upcoming-web.spec.json) | [tokens](tokens/examples-upcoming-web.tokens.json) |
| [Examples/Library-Web](#examples-library-web) | current | 1 | [spec](specs/examples-library-web.spec.json) | [tokens](tokens/examples-library-web.tokens.json) |
| [Examples/Detailed view-Web](#examples-detailed-view-web) | current | 1 | [spec](specs/examples-detailed-view-web.spec.json) | [tokens](tokens/examples-detailed-view-web.tokens.json) |
| [Examples/Reviews-Web](#examples-reviews-web) | current | 1 | [spec](specs/examples-reviews-web.spec.json) | [tokens](tokens/examples-reviews-web.tokens.json) |
| [Examples/Messaging-Web](#examples-messaging-web) | current | 1 | [spec](specs/examples-messaging-web.spec.json) | [tokens](tokens/examples-messaging-web.tokens.json) |
| [Device layout base](#device-layout-base) | current | 120 | [spec](specs/device-layout-base.spec.json) | [tokens](tokens/device-layout-base.tokens.json) |
| [Generic layout base](#generic-layout-base) | current | 60 | [spec](specs/generic-layout-base.spec.json) | [tokens](tokens/generic-layout-base.tokens.json) |
| [Taskbar](#taskbar) | current | 1 | [spec](specs/taskbar.spec.json) | [tokens](tokens/taskbar.tokens.json) |
| [App indicator](#app-indicator) | current | 3 | [spec](specs/app-indicator.spec.json) | [tokens](tokens/app-indicator.tokens.json) |
| [App Header](#app-header) | current | 1 | [spec](specs/app-header.spec.json) | [tokens](tokens/app-header.tokens.json) |
| [Pane](#pane) | current | 3 | [spec](specs/pane.spec.json) | [tokens](tokens/pane.tokens.json) |

<a id="examples-home-mobile"></a>

## Examples/Home-Mobile

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-82356)

![Examples/Home-Mobile](renders/examples-home-mobile.png)

[Dark, redrawn](renders/examples-home-mobile.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Home-Mobile 412×1788 [column, padding 0 0 0 0, gap 0]
  Status bar 412×52 → Building Blocks/status-bar [row, padding 10 24 10 24, gap auto]
  App bar 412×112 → App bar [column, padding 0 0 12 0, gap 8]
  Section 1 412×188 [column, padding 0 0 16 0, gap 0]
    Title header 412×48 [row, padding 0 16 0 16, gap 0]
      Title 116×28 "Section title"
      Icon button - standard 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    Carousel 412×124 [row, padding 0 0 0 16, gap 8]
      Item 01 96×124 [column, padding 0 0 0 0, gap 8]
        Avatar 96×96
          Image 96×96
        Label 96×20 "Label"
      Item 02 96×124 [column, padding 0 0 0 0, gap 8]
        Avatar 96×96
          Image 96×96
        Label 96×20 "Label"
      Item 03 96×124 [column, padding 0 0 0 0, gap 8]
        Avatar 96×96
          Image 96×96
        Label 96×20 "Label"
      Item 04 96×96 [column, padding 0 0 0 0, gap 8]
        Avatar 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
      Item 05 96×96 [column, padding 0 0 0 0, gap 8]
        Avatar 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
      Item 06 96×96 [column, padding 0 0 0 0, gap 8]
        Avatar 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
      Item 07 96×96 [column, padding 0 0 0 0, gap 8]
        Avatar 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
      Item 08 96×96 [column, padding 0 0 0 0, gap 8]
        Avatar 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
  Section 2 412×317 [column, padding 0 0 0 0, gap 0]
    Title header 412×48 [row, padding 0 16 0 16, gap 0]
      Title 116×28 "Section title"
      Icon button - standard 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    Carousel 412×221 → Carousel [row, padding 8 16 8 16, gap 8]
    Carousel text 412×48 [row, padding 0 16 0 16, gap 8]
      Item text 1 316×48 [row, padding 0 0 0 0, gap 0]
        Text content 268×44 [column, padding 0 0 0 0, gap 0]
          Label 268×24 "Artist"
          Supporting-text 268×20 "Title"
        Icon button - tonal 48×48 → Icon button - tonal [row, padding 0 0 0 0, gap 0]
      Item text 2 56×48 [row, padding 0 0 0 0, gap 0]
  Section 3 412×184 [column, padding 0 0 0 0, gap 0]
    Title header 412×48 [row, padding 0 16 0 16, gap 0]
      Title 116×28 "Section title"
      Icon button - standard 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    Cards 412×136 [row, padding 8 16 8 16, gap 8]
      Card 01 96×120 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
… 157 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `1788` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Status bar | layout.padding |  | `10 24 10 24` |
| Status bar | layout.gap |  | `auto` |
| App bar | layout.padding |  | `0 0 12 0` |
| App bar | layout.gap |  | `8` |
| Section 1 | layout.padding |  | `0 0 16 0` |
| Section 1 | fill |  | `md.sys.color.surface` |
| Section 1/Title header | layout.padding |  | `0 16 0 16` |
| Section 1/Title header | fill |  | `md.sys.color.surface` |
| Section 1/Title header/Title | fill |  | `md.sys.color.on-surface` |
| Section 1/Title header/Title | typography |  | `md.sys.typescale.title-large` |
| Section 1/Title header/Icon button - standard | width |  | `48` |
| Section 1/Title header/Icon button - standard | height |  | `48` |
| Section 1/Carousel | layout.padding |  | `0 0 0 16` |
| Section 1/Carousel | layout.gap |  | `8` |
| Section 1/Carousel/Item 01 | layout.gap |  | `8` |
| Section 1/Carousel/Item 01/Avatar | width |  | `96` |
| Section 1/Carousel/Item 01/Avatar | height |  | `96` |
| Section 1/Carousel/Item 01/Avatar | shape |  | `full (1000)` |
| Section 1/Carousel/Item 01/Avatar | fill |  | `image(FILL)` |
| Section 1/Carousel/Item 01/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section 1/Carousel/Item 01/Label | fill |  | `md.sys.color.on-surface` |
| Section 1/Carousel/Item 01/Label | typography |  | `md.sys.typescale.label-large` |
| Section 1/Carousel/Item 02 | layout.gap |  | `8` |
| Section 1/Carousel/Item 02/Avatar | width |  | `96` |
| Section 1/Carousel/Item 02/Avatar | height |  | `96` |
| Section 1/Carousel/Item 02/Avatar | shape |  | `full (1000)` |
| Section 1/Carousel/Item 02/Avatar | fill |  | `image(FILL)` |
| Section 1/Carousel/Item 02/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section 1/Carousel/Item 02/Label | fill |  | `md.sys.color.on-surface` |
| Section 1/Carousel/Item 02/Label | typography |  | `md.sys.typescale.label-large` |
| Section 1/Carousel/Item 03 | layout.gap |  | `8` |
| Section 1/Carousel/Item 03/Avatar | width |  | `96` |
| Section 1/Carousel/Item 03/Avatar | height |  | `96` |
| Section 1/Carousel/Item 03/Avatar | shape |  | `full (1000)` |
| Section 1/Carousel/Item 03/Avatar | fill |  | `image(FILL)` |
| Section 1/Carousel/Item 03/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section 1/Carousel/Item 03/Label | fill |  | `md.sys.color.on-surface` |
| Section 1/Carousel/Item 03/Label | typography |  | `md.sys.typescale.label-large` |
| Section 1/Carousel/Item 04 | layout.gap |  | `8` |
| Section 1/Carousel/Item 04/Avatar | width |  | `96` |
| Section 1/Carousel/Item 04/Avatar | height |  | `96` |
| Section 1/Carousel/Item 04/Avatar | shape |  | `full (1000)` |
| Section 1/Carousel/Item 04/Avatar | fill |  | `image(FILL)` |
| Section 1/Carousel/Item 04/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section 1/Carousel/Item 04/Label | fill |  | `md.sys.color.on-surface` |
| Section 1/Carousel/Item 04/Label | typography |  | `md.sys.typescale.label-large` |
| Section 1/Carousel/Item 05 | layout.gap |  | `8` |
| Section 1/Carousel/Item 05/Avatar | width |  | `96` |
| Section 1/Carousel/Item 05/Avatar | height |  | `96` |
| Section 1/Carousel/Item 05/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Section 1/Carousel/Item 05/Avatar | fill |  | `image(FILL)` |
| Section 1/Carousel/Item 05/Avatar/Image | shape |  | `full (1000)` |
| Section 1/Carousel/Item 05/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section 1/Carousel/Item 05/Label | fill |  | `md.sys.color.on-surface` |
| Section 1/Carousel/Item 05/Label | typography |  | `md.sys.typescale.label-large` |
| Section 1/Carousel/Item 06 | layout.gap |  | `8` |
| Section 1/Carousel/Item 06/Avatar | width |  | `96` |
| Section 1/Carousel/Item 06/Avatar | height |  | `96` |
| Section 1/Carousel/Item 06/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Section 1/Carousel/Item 06/Avatar | fill |  | `image(FILL)` |
| Section 1/Carousel/Item 06/Avatar/Image | shape |  | `full (1000)` |
| Section 1/Carousel/Item 06/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section 1/Carousel/Item 06/Label | fill |  | `md.sys.color.on-surface` |
| Section 1/Carousel/Item 06/Label | typography |  | `md.sys.typescale.label-large` |
| Section 1/Carousel/Item 07 | layout.gap |  | `8` |
| Section 1/Carousel/Item 07/Avatar | width |  | `96` |
| Section 1/Carousel/Item 07/Avatar | height |  | `96` |
| Section 1/Carousel/Item 07/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Section 1/Carousel/Item 07/Avatar | fill |  | `image(FILL)` |
| Section 1/Carousel/Item 07/Avatar/Image | shape |  | `full (1000)` |
| Section 1/Carousel/Item 07/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section 1/Carousel/Item 07/Label | fill |  | `md.sys.color.on-surface` |
| Section 1/Carousel/Item 07/Label | typography |  | `md.sys.typescale.label-large` |
| Section 1/Carousel/Item 08 | layout.gap |  | `8` |

325 more rows in [tokens/examples-home-mobile.tokens.json](tokens/examples-home-mobile.tokens.json).


<a id="examples-upcoming-mobile"></a>

## Examples/Upcoming-Mobile

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-48121)

![Examples/Upcoming-Mobile](renders/examples-upcoming-mobile.png)

[Dark, redrawn](renders/examples-upcoming-mobile.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Upcoming-Mobile 412×954 [column, padding 0 0 0 0, gap 0]
  Status bar 412×52 → Building Blocks/status-bar [row, padding 10 24 10 24, gap auto]
  App bar 412×112 → App bar [column, padding 0 0 12 0, gap 8]
  Carousel Hero 412×257 [column, padding 0 0 0 0, gap -4]
    Carousel 412×221 → Carousel [row, padding 8 16 8 16, gap 8]
    Action 412×40 [column, padding 0 16 0 16, gap 8]
      Button - text 86×40 → Button - text [row, padding 0 0 0 0, gap 0]
  Section header 412×48 [row, padding 0 16 0 16, gap 0]
    Title 116×28 "Section title"
    Icon button - standard 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  List 412×461 [column, padding 0 0 16 0, gap 0]
    List item 412×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 412×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 412×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 412×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 412×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  Gesture bar 412×24 → Building Blocks/navigation
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `954` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Status bar | layout.padding |  | `10 24 10 24` |
| Status bar | layout.gap |  | `auto` |
| App bar | layout.padding |  | `0 0 12 0` |
| App bar | layout.gap |  | `8` |
| Carousel Hero | layout.gap |  | `-4` |
| Carousel Hero/Carousel | layout.padding |  | `8 16 8 16` |
| Carousel Hero/Carousel | layout.gap |  | `8` |
| Carousel Hero/Action | layout.padding |  | `0 16 0 16` |
| Carousel Hero/Action | layout.gap |  | `8` |
| Section header | layout.padding |  | `0 16 0 16` |
| Section header/Title | fill |  | `md.sys.color.on-surface` |
| Section header/Title | typography |  | `md.sys.typescale.title-large` |
| Section header/Icon button - standard | width |  | `48` |
| Section header/Icon button - standard | height |  | `48` |
| List | layout.padding |  | `0 0 16 0` |
| List/List item | minHeight |  | `88` |
| List/List item | fill |  | `md.sys.color.surface` |
| List/List item#2 | minHeight |  | `88` |
| List/List item#2 | fill |  | `md.sys.color.surface` |
| List/List item#3 | minHeight |  | `88` |
| List/List item#3 | fill |  | `md.sys.color.surface` |
| List/List item#4 | minHeight |  | `88` |
| List/List item#4 | fill |  | `md.sys.color.surface` |
| List/List item#5 | minHeight |  | `88` |
| List/List item#5 | fill |  | `md.sys.color.surface` |


<a id="examples-detailed-view-mobile"></a>

## Examples/Detailed view-Mobile

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-47726)

![Examples/Detailed view-Mobile](renders/examples-detailed-view-mobile.png)

[Dark, redrawn](renders/examples-detailed-view-mobile.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Detailed view-Mobile 412×1072 [column, padding 0 0 0 0, gap 0]
  Status bar 412×52 → Building Blocks/status-bar [row, padding 10 24 10 24, gap auto]
  App bar 412×64 → App bar [row, padding 8 4 8 4, gap auto]
  Header 412×152 [row, padding 8 16 8 16, gap 24]
    Image 136×136
    Text column 220×124 [column, padding 0 0 0 0, gap 24]
      Headline + Supporting text 220×60 [column, padding 0 0 0 0, gap 4]
        Headline 220×32 "Headline"
        Supporting text 220×24 "supporting text"
      Button 95×40 → Button [row, padding 0 0 0 0, gap 0]
  Text content 412×240 [column, padding 8 16 8 16, gap 8]
    Published date 380×16 "Published date"
    Detailed paragraph 380×200 "Lorem ipsum dolor sit amet, consectetur "
  Simple card grid 412×472 [column, padding 0 0 32 0, gap 0]
    Title header 412×48 [row, padding 0 16 0 16, gap 0]
      Title 127×32 "Section title"
      Icon button - standard 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    column 01 412×392 [column, padding 0 16 0 16, gap 16]
      List item 01 380×120 [column, padding 0 0 0 0, gap 4]
        Text and image 380×120 [row, padding 0 0 0 0, gap 16]
          Image 120×120
          Content 244×120 [column, padding 0 0 0 0, gap auto]
            Title+description 244×72 [column, padding 0 0 0 0, gap 4]
              Title 244×28 "Title"
              Secondary Text 244×40 "Description duis aute irure dolor in rep"
            Leading & Trailing icons 244×24 [row, padding 0 0 0 0, gap auto]
              Leading 220×24 [row, padding 0 0 0 0, gap 4]
                Icon 24×24 icon:add_circle
                Date 34×16 "Today"
                Separator 5×16 "•"
                Time 145×16 "23 min"
              Icon 24×24 icon:play_arrow_filled
      List item 02 380×120 [column, padding 0 0 0 0, gap 4]
        Text and image 380×120 [row, padding 0 0 0 0, gap 16]
          Image 120×120
          Content 244×120 [column, padding 0 0 0 0, gap auto]
            Title+description 244×72 [column, padding 0 0 0 0, gap 4]
              Title 244×28 "Title"
              Secondary Text 244×40 "Description duis aute irure dolor in rep"
            Leading & Trailing icons 244×24 [row, padding 0 0 0 0, gap auto]
              Leading 220×24 [row, padding 0 0 0 0, gap 4]
                Icon 24×24 icon:add_circle
                Date 34×16 "Today"
                Separator 5×16 "•"
                Time 145×16 "23 min"
              Icon 24×24 icon:play_arrow_filled
      List item 03 380×120 [column, padding 0 0 0 0, gap 4]
        Text and image 380×120 [row, padding 0 0 0 0, gap 16]
          Image 120×120
          Content 244×120 [column, padding 0 0 0 0, gap auto]
            Title+description 244×72 [column, padding 0 0 0 0, gap 4]
              Title 244×28 "Title"
              Secondary Text 244×40 "Description duis aute irure dolor in rep"
            Leading & Trailing icons 244×24 [row, padding 0 0 0 0, gap auto]
              Leading 220×24 [row, padding 0 0 0 0, gap 4]
                Icon 24×24 icon:add_circle
                Date 34×16 "Today"
                Separator 5×16 "•"
                Time 145×16 "23 min"
              Icon 24×24 icon:play_arrow_filled
… 11 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `1072` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Status bar | layout.padding |  | `10 24 10 24` |
| Status bar | layout.gap |  | `auto` |
| App bar | layout.padding |  | `8 4 8 4` |
| App bar | layout.gap |  | `auto` |
| Header | layout.padding |  | `8 16 8 16` |
| Header | layout.gap |  | `24` |
| Header | fill |  | `md.sys.color.surface` |
| Header/Image | shape |  | `28` |
| Header/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Header/Text column | layout.gap |  | `24` |
| Header/Text column/Headline + Supporting text | layout.gap |  | `4` |
| Header/Text column/Headline + Supporting text/Headline | fill |  | `md.sys.color.on-surface` |
| Header/Text column/Headline + Supporting text/Headline | typography |  | `md.sys.typescale.headline-small` |
| Header/Text column/Headline + Supporting text/Supporting text | fill |  | `md.sys.color.on-surface-variant` |
| Header/Text column/Headline + Supporting text/Supporting text | typography |  | `md.sys.typescale.title-medium` |
| Text content | layout.padding |  | `8 16 8 16` |
| Text content | layout.gap |  | `8` |
| Text content | fill |  | `md.sys.color.surface` |
| Text content/Published date | fill |  | `md.sys.color.on-surface-variant` |
| Text content/Published date | typography |  | `md.sys.typescale.label-small` |
| Text content/Detailed paragraph | fill |  | `md.sys.color.on-surface` |
| Text content/Detailed paragraph | typography |  | `md.sys.typescale.body-medium` |
| Simple card grid | layout.padding |  | `0 0 32 0` |
| Simple card grid | fill |  | `md.sys.color.surface` |
| Simple card grid/Title header | layout.padding |  | `0 16 0 16` |
| Simple card grid/Title header/Title | fill |  | `md.sys.color.on-surface` |
| Simple card grid/Title header/Title | typography |  | `md.sys.typescale.headline-small` |
| Simple card grid/Title header/Icon button - standard | width |  | `48` |
| Simple card grid/Title header/Icon button - standard | height |  | `48` |
| Simple card grid/column 01 | layout.padding |  | `0 16 0 16` |
| Simple card grid/column 01 | layout.gap |  | `16` |
| Simple card grid/column 01/List item 01 | layout.gap |  | `4` |
| Simple card grid/column 01/List item 01 | shape |  | `12` |
| Simple card grid/column 01/List item 01/Text and image | layout.gap |  | `16` |
| Simple card grid/column 01/List item 01/Text and image/Image | shape |  | `16` |
| Simple card grid/column 01/List item 01/Text and image/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Simple card grid/column 01/List item 01/Text and image/Content | layout.gap |  | `auto` |
| Simple card grid/column 01/List item 01/Text and image/Content/Title+description | layout.gap |  | `4` |
| Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Title | fill |  | `md.sys.color.on-surface` |
| Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Title | typography |  | `md.sys.typescale.title-large` |
| Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Secondary Text | maxHeight |  | `52` |
| Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Secondary Text | fill |  | `md.sys.color.on-surface-variant` |
| Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Secondary Text | typography |  | `md.sys.typescale.body-medium` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons | width |  | `244` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons | height |  | `24` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons | layout.gap |  | `auto` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading | layout.gap |  | `4` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Icon | width |  | `24` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Icon | height |  | `24` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Icon | icon.color |  | `md.sys.color.on-surface` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Date | fill |  | `md.sys.color.on-surface-variant` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Date | typography |  | `md.sys.typescale.body-small` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Separator | fill |  | `md.sys.color.on-surface-variant` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Separator | typography |  | `md.sys.typescale.body-small` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Time | fill |  | `md.sys.color.on-surface-variant` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Time | typography |  | `md.sys.typescale.body-small` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Icon | width |  | `24` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Icon | height |  | `24` |
| Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Icon | icon.color |  | `md.sys.color.on-surface` |
| Simple card grid/column 01/List item 02 | layout.gap |  | `4` |
| Simple card grid/column 01/List item 02 | shape |  | `12` |
| Simple card grid/column 01/List item 02/Text and image | layout.gap |  | `16` |
| Simple card grid/column 01/List item 02/Text and image/Image | shape |  | `16` |
| Simple card grid/column 01/List item 02/Text and image/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Simple card grid/column 01/List item 02/Text and image/Content | layout.gap |  | `auto` |
| Simple card grid/column 01/List item 02/Text and image/Content/Title+description | layout.gap |  | `4` |
| Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Title | fill |  | `md.sys.color.on-surface` |
| Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Title | typography |  | `md.sys.typescale.title-large` |
| Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Secondary Text | maxHeight |  | `52` |
| Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Secondary Text | fill |  | `md.sys.color.on-surface-variant` |
| Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Secondary Text | typography |  | `md.sys.typescale.body-medium` |
| Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons | width |  | `244` |
| Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons | height |  | `24` |
| Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons | layout.gap |  | `auto` |

61 more rows in [tokens/examples-detailed-view-mobile.tokens.json](tokens/examples-detailed-view-mobile.tokens.json).


<a id="examples-reviews-mobile"></a>

## Examples/Reviews-Mobile

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-45927)

![Examples/Reviews-Mobile](renders/examples-reviews-mobile.png)

[Dark, redrawn](renders/examples-reviews-mobile.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Reviews-Mobile 412×983 [column, padding 0 0 0 0, gap 0]
  Header 412×364 [column, padding 0 0 8 0, gap 0]
    Content 412×356 [column, padding 0 0 0 0, gap auto]
      Top app bar 412×116 [column, padding 0 0 0 0, gap 0]
        Status bar 412×52 → Building Blocks/status-bar [row, padding 10 24 10 24, gap auto]
        App bar 412×64 → App bar [row, padding 8 4 8 4, gap auto]
      Header 412×132 [column, padding 16 16 16 16, gap 8]
        Title & subtitle 380×60 [column, padding 0 0 0 0, gap 0]
          Title 380×44 "Title"
          Caption 380×16 "Subtitle"
        Assistive chips 382×32 [row, padding 0 0 0 0, gap 8]
          Assistive chip 01 187×32 → Assistive chip/Elevated/Label & icon/Enabled [row, padding 0 0 0 0, gap 0]
          Assistive chip 02 187×32 → Assistive chip/Elevated/Label & icon/Enabled [row, padding 0 0 0 0, gap 0]
       Image (Album art) 412×356
  Seaction header 412×64 [column, padding 8 16 8 16, gap 0]
    Section title 380×28 "Section title"
    Distance 412×20 "Within 5 miles  • $$-$$$"
  Segmented button block 412×64 [row, padding 12 16 12 16, gap 0]
    Connected button group/Round/Small/2 380×40 → Connected button group/Round/Small/2 [row, padding 0 0 0 0, gap 2]
  List item 412×105 [column, padding 0 0 0 0, gap 0]
    state-layer 412×104 [row, padding 12 24 12 16, gap 16]
      Leading element 80×80 [column, padding 0 0 0 0, gap 0]
        Image 80×80
      Content 236×76 [column, padding 0 0 0 0, gap 8]
        Headline and reviews 236×28 [row, padding 0 0 0 0, gap 8]
          Headline 128×28 "List item"
          Reviews stars 100×20 [row, padding 0 0 0 0, gap 0]
            Review star 01 20×20 icon:star_filled
            Review star 02 20×20 icon:star_filled
            Review star 03 20×20 icon:star_filled
            Review star 04 20×20 icon:star_filled
            Review star 05 20×20 icon:star_filled
        Supporting text 236×40 [column, padding 0 0 0 0, gap 0]
          Details 236×20 [row, padding 0 0 0 0, gap 4]
            Category 236×20 "Category • $$ • 1.2 miles away  "
          Supporting text 236×20 "Supporting line text lorem ipsum dolor s"
      Trailing element 24×64 [row, padding 0 0 0 0, gap 10]
        Trailing supporting text 27×16 "100+" (hidden)
        Icon 24×24 icon:favorite
    Divider 412×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0]
  List item 412×105 [column, padding 0 0 0 0, gap 0]
    state-layer 412×104 [row, padding 12 24 12 16, gap 16]
      Leading element 80×80 [column, padding 0 0 0 0, gap 0]
        Image 80×80
      Content 236×76 [column, padding 0 0 0 0, gap 8]
        Headline and reviews 236×28 [row, padding 0 0 0 0, gap 8]
          Headline 128×28 "List item"
          Reviews stars 100×20 [row, padding 0 0 0 0, gap 0]
            Review star 01 20×20 icon:star_filled
            Review star 02 20×20 icon:star_filled
            Review star 03 20×20 icon:star_filled
            Review star 04 20×20 icon:star_filled
            Review star 05 20×20 icon:star_filled
        Supporting text 236×40 [column, padding 0 0 0 0, gap 0]
          Details 236×20 [row, padding 0 0 0 0, gap 4]
            Category 236×20 "Category • $$ • 1.2 miles away  "
          Supporting text 236×20 "Supporting line text lorem ipsum dolor s"
      Trailing element 24×64 [row, padding 0 0 0 0, gap 10]
        Trailing supporting text 27×16 "100+" (hidden)
        Icon 24×24 icon:favorite
… 26 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `983` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Header | layout.padding |  | `0 0 8 0` |
| Header | shape |  | `28 28 0 0` |
| Header | fill |  | `md.sys.color.surface` |
| Header/Content | layout.gap |  | `auto` |
| Header/Content | shape |  | `28` |
| Header/Content/Top app bar | shape |  | `16 16 0 0` |
| Header/Content/Top app bar | fill |  | `gradient_linear(#ffffff00 0%, #4e4e4e40 40%, #00000080 100%)` |
| Header/Content/Top app bar/Status bar | layout.padding |  | `10 24 10 24` |
| Header/Content/Top app bar/Status bar | layout.gap |  | `auto` |
| Header/Content/Top app bar/App bar | layout.padding |  | `8 4 8 4` |
| Header/Content/Top app bar/App bar | layout.gap |  | `auto` |
| Header/Content/Header | layout.padding |  | `16 16 16 16` |
| Header/Content/Header | layout.gap |  | `8` |
| Header/Content/Header | fill |  | `gradient_linear(#ffffff00 0%, #4e4e4e40 36%, #00000080 100%)` |
| Header/Content/Header/Title & subtitle/Title | fill |  | `#ffffff` |
| Header/Content/Header/Title & subtitle/Title | typography |  | `Roboto/SemiBold 45/52 tracking 0` |
| Header/Content/Header/Title & subtitle/Caption | opacity |  | `0.8` |
| Header/Content/Header/Title & subtitle/Caption | fill |  | `md.sys.color.inverse-on-surface` |
| Header/Content/Header/Title & subtitle/Caption | typography |  | `md.sys.typescale.body-small` |
| Header/Content/Header/Assistive chips | layout.gap |  | `8` |
| Header/Content/Header/Assistive chips/Assistive chip 01 | shape |  | `8` |
| Header/Content/Header/Assistive chips/Assistive chip 01 | fill |  | `md.sys.color.surface-container-low` |
| Header/Content/Header/Assistive chips/Assistive chip 01 | elevation |  | `md.sys.elevation.level1` |
| Header/Content/Header/Assistive chips/Assistive chip 02 | shape |  | `8` |
| Header/Content/Header/Assistive chips/Assistive chip 02 | fill |  | `md.sys.color.surface-container-low` |
| Header/Content/Header/Assistive chips/Assistive chip 02 | elevation |  | `md.sys.elevation.level1` |
| Header/Content/Image (Album art) | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Seaction header | layout.padding |  | `8 16 8 16` |
| Seaction header | fill |  | `md.sys.color.surface` |
| Seaction header/Section title | fill |  | `md.sys.color.on-surface` |
| Seaction header/Section title | typography |  | `md.sys.typescale.title-large` |
| Seaction header/Distance | fill |  | `md.sys.color.on-surface-variant` |
| Seaction header/Distance | typography |  | `md.sys.typescale.title-small` |
| Segmented button block | layout.padding |  | `12 16 12 16` |
| Segmented button block | fill |  | `md.sys.color.surface` |
| Segmented button block/Connected button group-Round-Small-2 | layout.gap |  | `2` |
| Segmented button block/Connected button group-Round-Small-2 | shape |  | `20` |
| List item | minHeight |  | `88` |
| List item/state-layer | width |  | `412` |
| List item/state-layer | height |  | `104` |
| List item/state-layer | layout.padding |  | `12 24 12 16` |
| List item/state-layer | layout.gap |  | `16` |
| List item/state-layer/Leading element/Image | shape |  | `16` |
| List item/state-layer/Leading element/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| List item/state-layer/Content | layout.gap |  | `8` |
| List item/state-layer/Content/Headline and reviews | layout.gap |  | `8` |
| List item/state-layer/Content/Headline and reviews/Headline | fill |  | `md.sys.color.on-surface` |
| List item/state-layer/Content/Headline and reviews/Headline | typography |  | `md.sys.typescale.title-large` |
| List item/state-layer/Content/Headline and reviews/Reviews stars/Review star 01 | icon.color |  | `md.sys.color.secondary` |
| List item/state-layer/Content/Headline and reviews/Reviews stars/Review star 02 | icon.color |  | `md.sys.color.secondary` |
| List item/state-layer/Content/Headline and reviews/Reviews stars/Review star 03 | icon.color |  | `md.sys.color.secondary` |
| List item/state-layer/Content/Headline and reviews/Reviews stars/Review star 04 | icon.color |  | `md.sys.color.secondary` |
| List item/state-layer/Content/Headline and reviews/Reviews stars/Review star 05 | icon.color |  | `md.sys.color.secondary` |
| List item/state-layer/Content/Supporting text/Details | layout.gap |  | `4` |
| List item/state-layer/Content/Supporting text/Details/Category | fill |  | `md.sys.color.on-surface-variant` |
| List item/state-layer/Content/Supporting text/Details/Category | typography |  | `md.sys.typescale.body-medium` |
| List item/state-layer/Content/Supporting text/Supporting text | fill |  | `md.sys.color.on-surface-variant` |
| List item/state-layer/Content/Supporting text/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| List item/state-layer/Trailing element | layout.gap |  | `10` |
| List item/state-layer/Trailing element/Trailing supporting text | fill |  | `md.sys.color.on-surface-variant` |
| List item/state-layer/Trailing element/Trailing supporting text | typography |  | `md.sys.typescale.label-small` |
| List item/state-layer/Trailing element/Icon | width |  | `24` |
| List item/state-layer/Trailing element/Icon | height |  | `24` |
| List item/state-layer/Trailing element/Icon | icon.color |  | `md.sys.color.on-surface-variant` |
| List item/Divider | width |  | `412` |
| List item/Divider | height |  | `1` |
| List item/Divider | layout.padding |  | `0 16 0 16` |
| List item#2 | minHeight |  | `88` |
| List item#2/state-layer | width |  | `412` |
| List item#2/state-layer | height |  | `104` |
| List item#2/state-layer | layout.padding |  | `12 24 12 16` |
| List item#2/state-layer | layout.gap |  | `16` |
| List item#2/state-layer/Leading element/Image | shape |  | `16` |
| List item#2/state-layer/Leading element/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |

58 more rows in [tokens/examples-reviews-mobile.tokens.json](tokens/examples-reviews-mobile.tokens.json).


<a id="examples-library-mobile"></a>

## Examples/Library-Mobile

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-48333)

![Examples/Library-Mobile](renders/examples-library-mobile.png)

[Dark, redrawn](renders/examples-library-mobile.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Library-Mobile 412×1020 [column, padding 0 0 0 0, gap 0]
  Status bar 412×52 → Building Blocks/status-bar [row, padding 10 24 10 24, gap auto]
  App bar 412×64 → App bar [row, padding 8 4 8 4, gap auto]
  Filter chips carousel 412×48 [row, padding 8 8 8 8, gap 4]
    Filter chip 01 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Filter chip 02 85×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Filter chip 03 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Filter chip 04 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Filter chip 05 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Filter chip 06 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Filter chip 07 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Filter chip 08 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Filter chip 09 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Filter chip 10 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
  Sorting controls 412×72 [row, padding 8 8 8 8, gap 0]
    Container 396×56 [row, padding 8 0 8 0, gap auto]
      Button - text 95×40 → Button - text [row, padding 0 0 0 0, gap 0]
      Button 2 40×40 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  Card grid 412×696 [row, padding 0 16 32 16, gap 8]
    Card 01 121.33×160 [column, padding 0 0 0 0, gap 4]
      Image 121.33×120
      Content 120×36 [column, padding 0 0 0 0, gap 0]
        Title 120×20 "Title"
        Date 120×16 "Updated today"
    Card 02 121.33×160 [column, padding 0 0 0 0, gap 4]
      Image 121.33×120
      Content 120×36 [column, padding 0 0 0 0, gap 0]
        Title 120×20 "Title"
        Date 120×16 "Updated yesterday"
    Card 03 121.33×160 [column, padding 0 0 0 0, gap 4]
      Image 121.33×120
      Content 120×36 [column, padding 0 0 0 0, gap 0]
        Title 120×20 "Title"
        Date 120×16 "Updated 2 days ago"
    Card 04 121.33×160 [column, padding 0 0 0 0, gap 4]
      Image 121.33×120
      Content 120×36 [column, padding 0 0 0 0, gap 0]
        Title 120×20 "Title"
        Date 120×16 "Updated today"
    Card 05 121.33×160 [column, padding 0 0 0 0, gap 4]
      Image 121.33×120
      Content 120×36 [column, padding 0 0 0 0, gap 0]
        Title 120×20 "Title"
        Date 120×16 "Updated yesterday"
    Card 06 121.33×160 [column, padding 0 0 0 0, gap 4]
      Image 121.33×120
      Content 120×36 [column, padding 0 0 0 0, gap 0]
        Title 120×20 "Title"
        Date 120×16 "Updated 2 days ago"
    Card 07 121.33×160 [column, padding 0 0 0 0, gap 4]
      Image 121.33×120
      Content 120×36 [column, padding 0 0 0 0, gap 0]
        Title 120×20 "Title"
        Date 120×16 "Updated today"
    Card 08 121.33×160 [column, padding 0 0 0 0, gap 4]
      Image 121.33×120
      Content 120×36 [column, padding 0 0 0 0, gap 0]
        Title 120×20 "Title"
        Date 120×16 "Updated yesterday"
    Card 09 121.33×160 [column, padding 0 0 0 0, gap 4]
… 21 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `1020` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Status bar | layout.padding |  | `10 24 10 24` |
| Status bar | layout.gap |  | `auto` |
| App bar | layout.padding |  | `8 4 8 4` |
| App bar | layout.gap |  | `auto` |
| Filter chips carousel | layout.padding |  | `8 8 8 8` |
| Filter chips carousel | layout.gap |  | `4` |
| Filter chips carousel | fill |  | `md.sys.color.surface` |
| Filter chips carousel/Filter chip 01 | shape |  | `8` |
| Filter chips carousel/Filter chip 01 | stroke |  | `md.sys.color.outline-variant` |
| Filter chips carousel/Filter chip 01 | stroke.width |  | `1` |
| Filter chips carousel/Filter chip 02 | shape |  | `8` |
| Filter chips carousel/Filter chip 02 | fill |  | `md.sys.color.secondary-container` |
| Filter chips carousel/Filter chip 03 | shape |  | `8` |
| Filter chips carousel/Filter chip 03 | stroke |  | `md.sys.color.outline-variant` |
| Filter chips carousel/Filter chip 03 | stroke.width |  | `1` |
| Filter chips carousel/Filter chip 04 | shape |  | `8` |
| Filter chips carousel/Filter chip 04 | stroke |  | `md.sys.color.outline-variant` |
| Filter chips carousel/Filter chip 04 | stroke.width |  | `1` |
| Filter chips carousel/Filter chip 05 | shape |  | `8` |
| Filter chips carousel/Filter chip 05 | stroke |  | `md.sys.color.outline-variant` |
| Filter chips carousel/Filter chip 05 | stroke.width |  | `1` |
| Filter chips carousel/Filter chip 06 | shape |  | `8` |
| Filter chips carousel/Filter chip 06 | stroke |  | `md.sys.color.outline-variant` |
| Filter chips carousel/Filter chip 06 | stroke.width |  | `1` |
| Filter chips carousel/Filter chip 07 | shape |  | `8` |
| Filter chips carousel/Filter chip 07 | stroke |  | `md.sys.color.outline-variant` |
| Filter chips carousel/Filter chip 07 | stroke.width |  | `1` |
| Filter chips carousel/Filter chip 08 | shape |  | `8` |
| Filter chips carousel/Filter chip 08 | stroke |  | `md.sys.color.outline-variant` |
| Filter chips carousel/Filter chip 08 | stroke.width |  | `1` |
| Filter chips carousel/Filter chip 09 | shape |  | `8` |
| Filter chips carousel/Filter chip 09 | stroke |  | `md.sys.color.outline-variant` |
| Filter chips carousel/Filter chip 09 | stroke.width |  | `1` |
| Filter chips carousel/Filter chip 10 | shape |  | `8` |
| Filter chips carousel/Filter chip 10 | stroke |  | `md.sys.color.outline-variant` |
| Filter chips carousel/Filter chip 10 | stroke.width |  | `1` |
| Sorting controls | layout.padding |  | `8 8 8 8` |
| Sorting controls | fill |  | `md.sys.color.surface` |
| Sorting controls/Container | width |  | `396` |
| Sorting controls/Container | height |  | `56` |
| Sorting controls/Container | layout.padding |  | `8 0 8 0` |
| Sorting controls/Container | layout.gap |  | `auto` |
| Card grid | layout.padding |  | `0 16 32 16` |
| Card grid | layout.gap |  | `8` |
| Card grid/Card 01 | layout.gap |  | `4` |
| Card grid/Card 01/Image | shape |  | `16` |
| Card grid/Card 01/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Card grid/Card 01/Content/Title | fill |  | `md.sys.color.on-surface` |
| Card grid/Card 01/Content/Title | typography |  | `md.sys.typescale.title-small` |
| Card grid/Card 01/Content/Date | fill |  | `md.sys.color.on-surface-variant` |
| Card grid/Card 01/Content/Date | typography |  | `md.sys.typescale.body-small` |
| Card grid/Card 02 | layout.gap |  | `4` |
| Card grid/Card 02/Image | shape |  | `16` |
| Card grid/Card 02/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Card grid/Card 02/Content/Title | fill |  | `md.sys.color.on-surface` |
| Card grid/Card 02/Content/Title | typography |  | `md.sys.typescale.title-small` |
| Card grid/Card 02/Content/Date | fill |  | `md.sys.color.on-surface-variant` |
| Card grid/Card 02/Content/Date | typography |  | `md.sys.typescale.body-small` |
| Card grid/Card 03 | layout.gap |  | `4` |
| Card grid/Card 03/Image | shape |  | `16` |
| Card grid/Card 03/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Card grid/Card 03/Content/Title | fill |  | `md.sys.color.on-surface` |
| Card grid/Card 03/Content/Title | typography |  | `md.sys.typescale.title-small` |
| Card grid/Card 03/Content/Date | fill |  | `md.sys.color.on-surface-variant` |
| Card grid/Card 03/Content/Date | typography |  | `md.sys.typescale.body-small` |
| Card grid/Card 04 | layout.gap |  | `4` |
| Card grid/Card 04/Image | shape |  | `16` |
| Card grid/Card 04/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Card grid/Card 04/Content/Title | fill |  | `md.sys.color.on-surface` |
| Card grid/Card 04/Content/Title | typography |  | `md.sys.typescale.title-small` |
| Card grid/Card 04/Content/Date | fill |  | `md.sys.color.on-surface-variant` |
| Card grid/Card 04/Content/Date | typography |  | `md.sys.typescale.body-small` |
| Card grid/Card 05 | layout.gap |  | `4` |
| Card grid/Card 05/Image | shape |  | `16` |

56 more rows in [tokens/examples-library-mobile.tokens.json](tokens/examples-library-mobile.tokens.json).


<a id="examples-gallery-mobile"></a>

## Examples/Gallery-Mobile

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-47041)

![Examples/Gallery-Mobile](renders/examples-gallery-mobile.png)

[Dark, redrawn](renders/examples-gallery-mobile.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Gallery-Mobile 412×1184 [column, padding 0 0 0 0, gap 0]
  Status bar 412×52 → Building Blocks/status-bar [row, padding 10 24 10 24, gap auto]
  App bar 412×120 → App bar [column, padding 0 0 12 0, gap 8]
  Image grid 412×724 [row, padding 4 0 4 0, gap 4]
    Image 412×176
    Image 158×176
    Image 250×176
    Image 412×176
    Image 250×176
    Image 158×176
  Section with carousel 412×200 [column, padding 0 0 16 0, gap 0]
    Section title header 412×48 [row, padding 0 16 0 16, gap 0]
      Title 116×28 "Section title"
    Card carousel 412×136 [row, padding 8 16 8 16, gap 8]
      Card 01 96×120 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
        Label 96×20 "Label"
      Card 02 96×120 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
        Label 96×20 "Label"
      Card 03 96×120 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
        Label 96×20 "Label"
      Card 04 96×96 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
      Card 05 96×96 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
      Card 06 96×96 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
      Card 07 96×96 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
      Card 08 96×96 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
      Card 09 96×96 [column, padding 0 0 0 0, gap 4]
        Item 96×96
          Image 96×96
        Label 96×20 "Label" (hidden)
  Navigation Bar: Vertical items 412×64 → Navigation Bar: Vertical items [row, padding 0 0 0 0, gap 0]
  Gesture bar 412×24 → Building Blocks/navigation
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `1184` |
| root | minWidth |  | `412` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Status bar | layout.padding |  | `10 24 10 24` |
| Status bar | layout.gap |  | `auto` |
| App bar | layout.padding |  | `0 0 12 0` |
| App bar | layout.gap |  | `8` |
| Image grid | layout.padding |  | `4 0 4 0` |
| Image grid | layout.gap |  | `4` |
| Image grid | fill |  | `md.sys.color.surface` |
| Image grid/Image | minWidth |  | `370` |
| Image grid/Image | shape |  | `12` |
| Image grid/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Image grid/Image#2 | minWidth |  | `128` |
| Image grid/Image#2 | shape |  | `12` |
| Image grid/Image#2 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Image grid/Image#3 | minWidth |  | `250` |
| Image grid/Image#3 | shape |  | `12` |
| Image grid/Image#3 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Image grid/Image#4 | minWidth |  | `370` |
| Image grid/Image#4 | shape |  | `12` |
| Image grid/Image#4 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Image grid/Image#5 | minWidth |  | `250` |
| Image grid/Image#5 | shape |  | `12` |
| Image grid/Image#5 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Image grid/Image#6 | minWidth |  | `128` |
| Image grid/Image#6 | shape |  | `12` |
| Image grid/Image#6 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section with carousel | layout.padding |  | `0 0 16 0` |
| Section with carousel | fill |  | `md.sys.color.surface` |
| Section with carousel/Section title header | layout.padding |  | `0 16 0 16` |
| Section with carousel/Section title header/Title | fill |  | `md.sys.color.on-surface` |
| Section with carousel/Section title header/Title | typography |  | `md.sys.typescale.title-large` |
| Section with carousel/Card carousel | layout.padding |  | `8 16 8 16` |
| Section with carousel/Card carousel | layout.gap |  | `8` |
| Section with carousel/Card carousel/Card 01 | layout.gap |  | `4` |
| Section with carousel/Card carousel/Card 01/Item | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16)` |
| Section with carousel/Card carousel/Card 01/Item | fill |  | `image(FILL)` |
| Section with carousel/Card carousel/Card 01/Item/Image | shape |  | `8` |
| Section with carousel/Card carousel/Card 01/Item/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section with carousel/Card carousel/Card 01/Label | fill |  | `md.sys.color.on-surface` |
| Section with carousel/Card carousel/Card 01/Label | typography |  | `md.sys.typescale.label-large` |
| Section with carousel/Card carousel/Card 02 | layout.gap |  | `4` |
| Section with carousel/Card carousel/Card 02/Item | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16)` |
| Section with carousel/Card carousel/Card 02/Item | fill |  | `image(FILL)` |
| Section with carousel/Card carousel/Card 02/Item/Image | shape |  | `8` |
| Section with carousel/Card carousel/Card 02/Item/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section with carousel/Card carousel/Card 02/Label | fill |  | `md.sys.color.on-surface` |
| Section with carousel/Card carousel/Card 02/Label | typography |  | `md.sys.typescale.label-large` |
| Section with carousel/Card carousel/Card 03 | layout.gap |  | `4` |
| Section with carousel/Card carousel/Card 03/Item | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16)` |
| Section with carousel/Card carousel/Card 03/Item | fill |  | `image(FILL)` |
| Section with carousel/Card carousel/Card 03/Item/Image | shape |  | `8` |
| Section with carousel/Card carousel/Card 03/Item/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section with carousel/Card carousel/Card 03/Label | fill |  | `md.sys.color.on-surface` |
| Section with carousel/Card carousel/Card 03/Label | typography |  | `md.sys.typescale.label-large` |
| Section with carousel/Card carousel/Card 04 | layout.gap |  | `4` |
| Section with carousel/Card carousel/Card 04/Item | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16)` |
| Section with carousel/Card carousel/Card 04/Item | fill |  | `image(FILL)` |
| Section with carousel/Card carousel/Card 04/Item/Image | shape |  | `8` |
| Section with carousel/Card carousel/Card 04/Item/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Section with carousel/Card carousel/Card 04/Label | fill |  | `md.sys.color.on-surface` |
| Section with carousel/Card carousel/Card 04/Label | typography |  | `md.sys.typescale.label-large` |
| Section with carousel/Card carousel/Card 05 | layout.gap |  | `4` |
| Section with carousel/Card carousel/Card 05/Item | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16)` |
| Section with carousel/Card carousel/Card 05/Item | fill |  | `image(FILL)` |
| Section with carousel/Card carousel/Card 05/Item/Image | shape |  | `8` |
| Section with carousel/Card carousel/Card 05/Item/Image | fill |  | `image(FILL)` |
| Section with carousel/Card carousel/Card 05/Label | fill |  | `md.sys.color.on-surface` |
| Section with carousel/Card carousel/Card 05/Label | typography |  | `md.sys.typescale.label-large` |
| Section with carousel/Card carousel/Card 06 | layout.gap |  | `4` |
| Section with carousel/Card carousel/Card 06/Item | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16)` |
| Section with carousel/Card carousel/Card 06/Item | fill |  | `image(FILL)` |
| Section with carousel/Card carousel/Card 06/Item/Image | shape |  | `8` |
| Section with carousel/Card carousel/Card 06/Item/Image | fill |  | `image(FILL)` |
| Section with carousel/Card carousel/Card 06/Label | fill |  | `md.sys.color.on-surface` |

24 more rows in [tokens/examples-gallery-mobile.tokens.json](tokens/examples-gallery-mobile.tokens.json).


<a id="examples-messaging-mobile"></a>

## Examples/Messaging-Mobile

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-46684)

![Examples/Messaging-Mobile](renders/examples-messaging-mobile.png)

[Dark, redrawn](renders/examples-messaging-mobile.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Messaging-Mobile 412×910 [column, padding 0 0 0 0, gap 0]
  Status bar 412×52 → Building Blocks/status-bar [row, padding 10 24 10 24, gap auto]
  App bar 412×64 → App bar [row, padding 8 4 8 4, gap auto]
  Reply message 412×68 [row, padding 16 16 8 16, gap 8]
    Image 36×36
    Send chat bubble 115×44 [row, padding 8 16 8 16, gap 0]
      chat text 83×24 "So excited!"
  Subhead 412×28 [row, padding 4 16 4 16, gap 8]
    Subhead 380×20 "Yesterday"
  Reply message 412×60 [row, padding 8 16 8 16, gap 8]
    Image 36×36
    Send chat bubble 206×44 [row, padding 8 16 8 16, gap 0]
      chat text 174×24 "What should we make?"
  Reply message 412×60 [row, padding 8 16 8 16, gap 8]
    Image 36×36
    Send chat bubble 83×44 [row, padding 8 16 8 16, gap 0]
      chat text 51×24 "Pasta?"
  Message wth link 412×334 [column, padding 8 16 8 16, gap 4]
    Message card 224×270 [column, padding 12 12 12 12, gap 6]
      Image 200×200
      Text content 200×40 [column, padding 0 0 0 0, gap 0]
        Homemade Dumplings 200×20 "Homemade Dumplings"
        everydumplingever.com 200×20 "everydumplingever.com"
    Send chat bubble 206×44 [row, padding 8 16 8 16, gap 0]
      chat text 174×24 "or we could make this?"
  Reply message 412×60 [row, padding 8 16 8 16, gap 8]
    Image 36×36
    Send chat bubble 136×44 [row, padding 8 16 8 16, gap 0]
      chat text 104×24 "Sounds good!"
  Predicitive responses 412×72 [row, padding 16 16 12 16, gap 8]
    Bubble 1 106×44 [row, padding 8 16 8 16, gap 0]
      Text 74×24 "Let’s do it"
    Bubble 2 78×44 [row, padding 8 16 8 16, gap 0]
      Text 46×24 "Great!"
    Bubble 3 78×44 [row, padding 8 16 8 16, gap 0]
      Text 46×24 "Great!"
  Bar 412×88 [row, padding 16 16 16 16, gap 16]
    add_circle 24×24 icon:add_circle
    mood 24×24 icon:mood
    Search bar 300×56 → Search bar [row, padding 0 0 0 0, gap 4]
  Gesture bar 412×24 → Building Blocks/navigation
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `910` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Status bar | layout.padding |  | `10 24 10 24` |
| Status bar | layout.gap |  | `auto` |
| App bar | layout.padding |  | `8 4 8 4` |
| App bar | layout.gap |  | `auto` |
| Reply message | layout.padding |  | `16 16 8 16` |
| Reply message | layout.gap |  | `8` |
| Reply message | fill |  | `md.sys.color.surface` |
| Reply message/Image | shape |  | `36` |
| Reply message/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Reply message/Send chat bubble | layout.padding |  | `8 16 8 16` |
| Reply message/Send chat bubble | maxWidth |  | `336` |
| Reply message/Send chat bubble | minHeight |  | `44` |
| Reply message/Send chat bubble | shape |  | `20 20 20 8` |
| Reply message/Send chat bubble | fill |  | `md.sys.color.surface-container-high` |
| Reply message/Send chat bubble/chat text | fill |  | `md.sys.color.on-surface-variant` |
| Reply message/Send chat bubble/chat text | typography |  | `md.sys.typescale.body-large` |
| Subhead | layout.padding |  | `4 16 4 16` |
| Subhead | layout.gap |  | `8` |
| Subhead | fill |  | `md.sys.color.surface` |
| Subhead/Subhead | fill |  | `md.sys.color.outline` |
| Subhead/Subhead | typography |  | `md.sys.typescale.body-medium` |
| Reply message#2 | layout.padding |  | `8 16 8 16` |
| Reply message#2 | layout.gap |  | `8` |
| Reply message#2 | fill |  | `md.sys.color.surface` |
| Reply message#2/Image | shape |  | `36` |
| Reply message#2/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Reply message#2/Send chat bubble | layout.padding |  | `8 16 8 16` |
| Reply message#2/Send chat bubble | maxWidth |  | `336` |
| Reply message#2/Send chat bubble | minHeight |  | `44` |
| Reply message#2/Send chat bubble | shape |  | `20 20 20 8` |
| Reply message#2/Send chat bubble | fill |  | `md.sys.color.surface-container-high` |
| Reply message#2/Send chat bubble/chat text | fill |  | `md.sys.color.on-surface-variant` |
| Reply message#2/Send chat bubble/chat text | typography |  | `md.sys.typescale.body-large` |
| Reply message#3 | layout.padding |  | `8 16 8 16` |
| Reply message#3 | layout.gap |  | `8` |
| Reply message#3 | fill |  | `md.sys.color.surface` |
| Reply message#3/Image | shape |  | `36` |
| Reply message#3/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Reply message#3/Send chat bubble | layout.padding |  | `8 16 8 16` |
| Reply message#3/Send chat bubble | maxWidth |  | `336` |
| Reply message#3/Send chat bubble | minHeight |  | `44` |
| Reply message#3/Send chat bubble | shape |  | `20 20 20 8` |
| Reply message#3/Send chat bubble | fill |  | `md.sys.color.surface-container-high` |
| Reply message#3/Send chat bubble/chat text | fill |  | `md.sys.color.on-surface-variant` |
| Reply message#3/Send chat bubble/chat text | typography |  | `md.sys.typescale.body-large` |
| Message wth link | layout.padding |  | `8 16 8 16` |
| Message wth link | layout.gap |  | `4` |
| Message wth link | fill |  | `md.sys.color.surface` |
| Message wth link/Message card | layout.padding |  | `12 12 12 12` |
| Message wth link/Message card | layout.gap |  | `6` |
| Message wth link/Message card | shape |  | `12` |
| Message wth link/Message card | fill |  | `md.sys.color.surface-container-high` |
| Message wth link/Message card/Image | shape |  | `8` |
| Message wth link/Message card/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Message wth link/Message card/Text content/Homemade Dumplings | fill |  | `md.sys.color.on-surface` |
| Message wth link/Message card/Text content/Homemade Dumplings | typography |  | `md.sys.typescale.body-medium` |
| Message wth link/Message card/Text content/everydumplingever.com | fill |  | `md.sys.color.on-surface-variant` |
| Message wth link/Message card/Text content/everydumplingever.com | typography |  | `md.sys.typescale.body-medium` |
| Message wth link/Send chat bubble | layout.padding |  | `8 16 8 16` |
| Message wth link/Send chat bubble | maxWidth |  | `380` |
| Message wth link/Send chat bubble | minHeight |  | `44` |
| Message wth link/Send chat bubble | shape |  | `20 20 8 20` |
| Message wth link/Send chat bubble | fill |  | `md.sys.color.secondary` |
| Message wth link/Send chat bubble/chat text | fill |  | `md.sys.color.on-secondary` |
| Message wth link/Send chat bubble/chat text | typography |  | `md.sys.typescale.body-large` |
| Reply message#4 | layout.padding |  | `8 16 8 16` |
| Reply message#4 | layout.gap |  | `8` |
| Reply message#4 | fill |  | `md.sys.color.surface` |
| Reply message#4/Image | shape |  | `36` |
| Reply message#4/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Reply message#4/Send chat bubble | layout.padding |  | `8 16 8 16` |
| Reply message#4/Send chat bubble | maxWidth |  | `336` |
| Reply message#4/Send chat bubble | minHeight |  | `44` |
| Reply message#4/Send chat bubble | shape |  | `20 20 20 8` |

34 more rows in [tokens/examples-messaging-mobile.tokens.json](tokens/examples-messaging-mobile.tokens.json).


<a id="examples-gallery-web"></a>

## Examples/Gallery-Web

Layout template with app bar and navigation regions.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-47017) · [Guidelines](http://goo.gle/material-large-screens)

![Examples/Gallery-Web](renders/examples-gallery-web.png)

[Dark, redrawn](renders/examples-gallery-web.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Gallery-Web 905×680
  Content 793×680 [column, padding 0 0 0 0, gap 0]
    App bar 814×120 → App bar [column, padding 0 0 12 0, gap 8]
    Hero image Grid 793×520 [row, padding 16 24 16 24, gap 4]
      Image 436×356
      Image group 305×356 [column, padding 0 0 0 0, gap 4]
        Right Group 305×176
          Image 116.97×176
          Image 185.07×176
        Right Group 305×176
          Image 116.97×176
          Image 185.07×176
      Image group 250×356 [column, padding 0 0 0 0, gap 4]
        Image 250×176
        Image 250×176
      Image group 370×356 [column, padding 0 0 0 0, gap 4]
        Image 370×176
        Image 370×176
      Image group 140.67×356 [column, padding 0 0 0 0, gap 4]
        Image 140.67×176
        Image 140.67×176
      Image group 298.17×356 [column, padding 0 0 0 0, gap 4]
        Image 298.17×176
        Image 298.17×176
      Image group 298.17×356 [column, padding 0 0 0 0, gap 4]
        Image 298.17×176
        Image 250×176
  Navigation Rail 96×800 → Navigation Rail [column, padding 44 0 56 0, gap 40]
  Chrome browser bar 905×68 [row, padding 16 16 16 16, gap 16]
    Icons 96×24 [row, padding 0 0 0 0, gap 12]
      back 24×24
        icon 16×16
      forward 24×24
        icon 16×16
      refresh 24×24
        icon 15.99×16
    Address Bar 677×36 [row, padding 6 16 6 16, gap auto]
      URL 625×24 [row, padding 0 0 0 0, gap 8]
        lock 15.36×15.36
          icon 10.24×13.44
        Text 601.64×24 "www.url.com"
      star 20×20
        icon 16.67×15.83
    Avatar 28×28
      M 14×24 "M"
    more 24×24
      icon 4×16
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `905` |
| root | height |  | `680` |
| root | shape |  | `18` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Content | shape |  | `28` |
| Content | fill |  | `md.sys.color.surface-container-lowest` |
| Content/App bar | layout.padding |  | `0 0 12 0` |
| Content/App bar | layout.gap |  | `8` |
| Content/Hero image Grid | layout.padding |  | `16 24 16 24` |
| Content/Hero image Grid | layout.gap |  | `4` |
| Content/Hero image Grid/Image | minWidth |  | `370` |
| Content/Hero image Grid/Image | shape |  | `12` |
| Content/Hero image Grid/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group | layout.gap |  | `4` |
| Content/Hero image Grid/Image group/Right Group/Image | shape |  | `12` |
| Content/Hero image Grid/Image group/Right Group/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group/Right Group/Image#2 | shape |  | `12` |
| Content/Hero image Grid/Image group/Right Group/Image#2 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group/Right Group#2/Image | shape |  | `12` |
| Content/Hero image Grid/Image group/Right Group#2/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group/Right Group#2/Image#2 | shape |  | `12` |
| Content/Hero image Grid/Image group/Right Group#2/Image#2 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#2 | layout.gap |  | `4` |
| Content/Hero image Grid/Image group#2/Image | minWidth |  | `250` |
| Content/Hero image Grid/Image group#2/Image | shape |  | `12` |
| Content/Hero image Grid/Image group#2/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#2/Image#2 | minWidth |  | `250` |
| Content/Hero image Grid/Image group#2/Image#2 | shape |  | `12` |
| Content/Hero image Grid/Image group#2/Image#2 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#3 | layout.gap |  | `4` |
| Content/Hero image Grid/Image group#3/Image | minWidth |  | `370` |
| Content/Hero image Grid/Image group#3/Image | shape |  | `12` |
| Content/Hero image Grid/Image group#3/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#3/Image#2 | minWidth |  | `128` |
| Content/Hero image Grid/Image group#3/Image#2 | shape |  | `12` |
| Content/Hero image Grid/Image group#3/Image#2 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#4 | layout.gap |  | `4` |
| Content/Hero image Grid/Image group#4/Image | shape |  | `12` |
| Content/Hero image Grid/Image group#4/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#4/Image#2 | shape |  | `12` |
| Content/Hero image Grid/Image group#4/Image#2 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#5 | layout.gap |  | `4` |
| Content/Hero image Grid/Image group#5/Image | shape |  | `12` |
| Content/Hero image Grid/Image group#5/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#5/Image#2 | shape |  | `12` |
| Content/Hero image Grid/Image group#5/Image#2 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#6 | layout.gap |  | `4` |
| Content/Hero image Grid/Image group#6/Image | shape |  | `12` |
| Content/Hero image Grid/Image group#6/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero image Grid/Image group#6/Image#2 | shape |  | `12` |
| Content/Hero image Grid/Image group#6/Image#2 | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Navigation Rail | layout.padding |  | `44 0 56 0` |
| Navigation Rail | layout.gap |  | `40` |
| Chrome browser bar | layout.padding |  | `16 16 16 16` |
| Chrome browser bar | layout.gap |  | `16` |
| Chrome browser bar | fill |  | `md.sys.color.surface` |
| Chrome browser bar | elevation |  | `0px 0.59px 0px 0px #00000026, inset 0px -0.59px 0px 0px #0000000d` |
| Chrome browser bar/Icons | width |  | `96` |
| Chrome browser bar/Icons | height |  | `24` |
| Chrome browser bar/Icons | layout.gap |  | `12` |
| Chrome browser bar/Icons/back/icon | width |  | `16` |
| Chrome browser bar/Icons/back/icon | height |  | `16` |
| Chrome browser bar/Icons/back/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Icons/forward/icon | width |  | `16` |
| Chrome browser bar/Icons/forward/icon | height |  | `16` |
| Chrome browser bar/Icons/forward/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Icons/refresh/icon | width |  | `15.99` |
| Chrome browser bar/Icons/refresh/icon | height |  | `16` |
| Chrome browser bar/Icons/refresh/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Address Bar | layout.padding |  | `6 16 6 16` |
| Chrome browser bar/Address Bar | layout.gap |  | `auto` |
| Chrome browser bar/Address Bar | shape |  | `46.08` |
| Chrome browser bar/Address Bar | fill |  | `md.sys.color.surface-container` |
| Chrome browser bar/Address Bar/URL | layout.gap |  | `8` |
| Chrome browser bar/Address Bar/URL/lock/icon | width |  | `10.24` |
| Chrome browser bar/Address Bar/URL/lock/icon | height |  | `13.44` |
| Chrome browser bar/Address Bar/URL/lock/icon | opacity |  | `0.65` |
| Chrome browser bar/Address Bar/URL/lock/icon | fill |  | `md.sys.color.on-surface-variant` |

14 more rows in [tokens/examples-gallery-web.tokens.json](tokens/examples-gallery-web.tokens.json).


<a id="examples-home-web"></a>

## Examples/Home-Web

Layout template with app bar and navigation regions.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-82332) · [Guidelines](http://goo.gle/material-large-screens)

![Examples/Home-Web](renders/examples-home-web.png)

[Dark, redrawn](renders/examples-home-web.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Home-Web 905×680
  Content 793×1104 [column, padding 0 0 0 0, gap 0]
    App bar 793×152 → App bar [column, padding 0 0 12 0, gap 8]
    Home 793×940 [column, padding 0 0 0 0, gap 0]
      Section 01 793×188 [column, padding 0 0 16 0, gap 0]
        Title header 793×48 [row, padding 0 24 0 24, gap 0]
          Title 116×28 "Section title"
          Icon button - standard 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
        Carousel 793×124 [row, padding 0 0 0 24, gap 24]
          Item 01 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 02 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 03 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 04 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 05 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 06 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 07 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 08 96×96 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label" (hidden)
          Item 9 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 10 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 11 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 12 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
            Label 96×20 "Label"
          Item 13 96×124 [column, padding 0 0 0 0, gap 8]
            Avatar 96×96
              Image 96×96
… 156 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `905` |
| root | height |  | `680` |
| root | shape |  | `18` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Content | shape |  | `28` |
| Content | fill |  | `md.sys.color.surface-container-lowest` |
| Content/App bar | layout.padding |  | `0 0 12 0` |
| Content/App bar | layout.gap |  | `8` |
| Content/Home | shape |  | `28` |
| Content/Home/Section 01 | layout.padding |  | `0 0 16 0` |
| Content/Home/Section 01/Title header | layout.padding |  | `0 24 0 24` |
| Content/Home/Section 01/Title header/Title | fill |  | `md.sys.color.on-surface` |
| Content/Home/Section 01/Title header/Title | typography |  | `md.sys.typescale.title-large` |
| Content/Home/Section 01/Title header/Icon button - standard | width |  | `48` |
| Content/Home/Section 01/Title header/Icon button - standard | height |  | `48` |
| Content/Home/Section 01/Carousel | layout.padding |  | `0 0 0 24` |
| Content/Home/Section 01/Carousel | layout.gap |  | `24` |
| Content/Home/Section 01/Carousel/Item 01 | layout.gap |  | `8` |
| Content/Home/Section 01/Carousel/Item 01/Avatar | width |  | `96` |
| Content/Home/Section 01/Carousel/Item 01/Avatar | height |  | `96` |
| Content/Home/Section 01/Carousel/Item 01/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Content/Home/Section 01/Carousel/Item 01/Avatar | fill |  | `image(FILL)` |
| Content/Home/Section 01/Carousel/Item 01/Avatar/Image | shape |  | `full (1000)` |
| Content/Home/Section 01/Carousel/Item 01/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Home/Section 01/Carousel/Item 01/Label | fill |  | `md.sys.color.on-surface` |
| Content/Home/Section 01/Carousel/Item 01/Label | typography |  | `md.sys.typescale.label-large` |
| Content/Home/Section 01/Carousel/Item 02 | layout.gap |  | `8` |
| Content/Home/Section 01/Carousel/Item 02/Avatar | width |  | `96` |
| Content/Home/Section 01/Carousel/Item 02/Avatar | height |  | `96` |
| Content/Home/Section 01/Carousel/Item 02/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Content/Home/Section 01/Carousel/Item 02/Avatar | fill |  | `image(FILL)` |
| Content/Home/Section 01/Carousel/Item 02/Avatar/Image | shape |  | `full (1000)` |
| Content/Home/Section 01/Carousel/Item 02/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Home/Section 01/Carousel/Item 02/Label | fill |  | `md.sys.color.on-surface` |
| Content/Home/Section 01/Carousel/Item 02/Label | typography |  | `md.sys.typescale.label-large` |
| Content/Home/Section 01/Carousel/Item 03 | layout.gap |  | `8` |
| Content/Home/Section 01/Carousel/Item 03/Avatar | width |  | `96` |
| Content/Home/Section 01/Carousel/Item 03/Avatar | height |  | `96` |
| Content/Home/Section 01/Carousel/Item 03/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Content/Home/Section 01/Carousel/Item 03/Avatar | fill |  | `image(FILL)` |
| Content/Home/Section 01/Carousel/Item 03/Avatar/Image | shape |  | `full (1000)` |
| Content/Home/Section 01/Carousel/Item 03/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Home/Section 01/Carousel/Item 03/Label | fill |  | `md.sys.color.on-surface` |
| Content/Home/Section 01/Carousel/Item 03/Label | typography |  | `md.sys.typescale.label-large` |
| Content/Home/Section 01/Carousel/Item 04 | layout.gap |  | `8` |
| Content/Home/Section 01/Carousel/Item 04/Avatar | width |  | `96` |
| Content/Home/Section 01/Carousel/Item 04/Avatar | height |  | `96` |
| Content/Home/Section 01/Carousel/Item 04/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Content/Home/Section 01/Carousel/Item 04/Avatar | fill |  | `image(FILL)` |
| Content/Home/Section 01/Carousel/Item 04/Avatar/Image | shape |  | `full (1000)` |
| Content/Home/Section 01/Carousel/Item 04/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Home/Section 01/Carousel/Item 04/Label | fill |  | `md.sys.color.on-surface` |
| Content/Home/Section 01/Carousel/Item 04/Label | typography |  | `md.sys.typescale.label-large` |
| Content/Home/Section 01/Carousel/Item 05 | layout.gap |  | `8` |
| Content/Home/Section 01/Carousel/Item 05/Avatar | width |  | `96` |
| Content/Home/Section 01/Carousel/Item 05/Avatar | height |  | `96` |
| Content/Home/Section 01/Carousel/Item 05/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Content/Home/Section 01/Carousel/Item 05/Avatar | fill |  | `image(FILL)` |
| Content/Home/Section 01/Carousel/Item 05/Avatar/Image | shape |  | `full (1000)` |
| Content/Home/Section 01/Carousel/Item 05/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Home/Section 01/Carousel/Item 05/Label | fill |  | `md.sys.color.on-surface` |
| Content/Home/Section 01/Carousel/Item 05/Label | typography |  | `md.sys.typescale.label-large` |
| Content/Home/Section 01/Carousel/Item 06 | layout.gap |  | `8` |
| Content/Home/Section 01/Carousel/Item 06/Avatar | width |  | `96` |
| Content/Home/Section 01/Carousel/Item 06/Avatar | height |  | `96` |
| Content/Home/Section 01/Carousel/Item 06/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Content/Home/Section 01/Carousel/Item 06/Avatar | fill |  | `image(FILL)` |
| Content/Home/Section 01/Carousel/Item 06/Avatar/Image | shape |  | `full (1000)` |
| Content/Home/Section 01/Carousel/Item 06/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Home/Section 01/Carousel/Item 06/Label | fill |  | `md.sys.color.on-surface` |
| Content/Home/Section 01/Carousel/Item 06/Label | typography |  | `md.sys.typescale.label-large` |
| Content/Home/Section 01/Carousel/Item 07 | layout.gap |  | `8` |
| Content/Home/Section 01/Carousel/Item 07/Avatar | width |  | `96` |
| Content/Home/Section 01/Carousel/Item 07/Avatar | height |  | `96` |
| Content/Home/Section 01/Carousel/Item 07/Avatar | shape |  | `var(22cecfb7483738694e6a5dea4737c1e892d29f3c/55067:98) (1000)` |
| Content/Home/Section 01/Carousel/Item 07/Avatar | fill |  | `image(FILL)` |
| Content/Home/Section 01/Carousel/Item 07/Avatar/Image | shape |  | `full (1000)` |
| Content/Home/Section 01/Carousel/Item 07/Avatar/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |

332 more rows in [tokens/examples-home-web.tokens.json](tokens/examples-home-web.tokens.json).


<a id="examples-upcoming-web"></a>

## Examples/Upcoming-Web

Layout template with app bar and navigation regions.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-48097) · [Guidelines](http://goo.gle/material-large-screens)

![Examples/Upcoming-Web](renders/examples-upcoming-web.png)

[Dark, redrawn](renders/examples-upcoming-web.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Upcoming-Web 905×680
  Content 793×822 [column, padding 0 0 0 0, gap 0]
    App bar 814×112 → App bar [column, padding 0 0 12 0, gap 8]
    Carousel Hero 793×257 [column, padding 0 0 0 0, gap -4]
      Carousel 793×221 → Carousel [row, padding 8 24 8 24, gap 8]
      Action 793×40 [column, padding 0 24 0 24, gap 8]
        Button - text 86×40 → Button - text [row, padding 0 0 0 0, gap 0]
    Title header 793×48 [row, padding 0 24 0 24, gap 0]
      Title 87×28 "Featured"
      Icon button - standard 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    List 793×445 [column, padding 0 8 0 8, gap 0]
      List item 777×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
      List item 777×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
      List item 777×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
      List item 777×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
      List item 777×89 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  Navigation Rail 96×800 → Navigation Rail [column, padding 44 0 56 0, gap 40]
  Chrome browser bar 905×68 [row, padding 16 16 16 16, gap 16]
    Icons 96×24 [row, padding 0 0 0 0, gap 12]
      back 24×24
        icon 16×16
      forward 24×24
        icon 16×16
      refresh 24×24
        icon 15.99×16
    Address Bar 677×36 [row, padding 6 16 6 16, gap auto]
      URL 625×24 [row, padding 0 0 0 0, gap 8]
        lock 15.36×15.36
          icon 10.24×13.44
        Text 601.64×24 "www.url.com"
      star 20×20
        icon 16.67×15.83
    Avatar 28×28
      M 14×24 "M"
    more 24×24
      icon 4×16
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `905` |
| root | height |  | `680` |
| root | shape |  | `18` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Content | shape |  | `28` |
| Content | fill |  | `md.sys.color.surface-container-lowest` |
| Content/App bar | layout.padding |  | `0 0 12 0` |
| Content/App bar | layout.gap |  | `8` |
| Content/Carousel Hero | layout.gap |  | `-4` |
| Content/Carousel Hero/Carousel | layout.padding |  | `8 24 8 24` |
| Content/Carousel Hero/Carousel | layout.gap |  | `8` |
| Content/Carousel Hero/Action | layout.padding |  | `0 24 0 24` |
| Content/Carousel Hero/Action | layout.gap |  | `8` |
| Content/Title header | layout.padding |  | `0 24 0 24` |
| Content/Title header/Title | fill |  | `md.sys.color.on-surface` |
| Content/Title header/Title | typography |  | `md.sys.typescale.title-large` |
| Content/Title header/Icon button - standard | width |  | `48` |
| Content/Title header/Icon button - standard | height |  | `48` |
| Content/List | layout.padding |  | `0 8 0 8` |
| Content/List/List item | minHeight |  | `88` |
| Content/List/List item#2 | minHeight |  | `88` |
| Content/List/List item#3 | minHeight |  | `88` |
| Content/List/List item#4 | minHeight |  | `88` |
| Content/List/List item#5 | minHeight |  | `88` |
| Navigation Rail | layout.padding |  | `44 0 56 0` |
| Navigation Rail | layout.gap |  | `40` |
| Chrome browser bar | layout.padding |  | `16 16 16 16` |
| Chrome browser bar | layout.gap |  | `16` |
| Chrome browser bar | fill |  | `md.sys.color.surface` |
| Chrome browser bar | elevation |  | `0px 0.59px 0px 0px #00000026, inset 0px -0.59px 0px 0px #0000000d` |
| Chrome browser bar/Icons | width |  | `96` |
| Chrome browser bar/Icons | height |  | `24` |
| Chrome browser bar/Icons | layout.gap |  | `12` |
| Chrome browser bar/Icons/back/icon | width |  | `16` |
| Chrome browser bar/Icons/back/icon | height |  | `16` |
| Chrome browser bar/Icons/back/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Icons/forward/icon | width |  | `16` |
| Chrome browser bar/Icons/forward/icon | height |  | `16` |
| Chrome browser bar/Icons/forward/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Icons/refresh/icon | width |  | `15.99` |
| Chrome browser bar/Icons/refresh/icon | height |  | `16` |
| Chrome browser bar/Icons/refresh/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Address Bar | layout.padding |  | `6 16 6 16` |
| Chrome browser bar/Address Bar | layout.gap |  | `auto` |
| Chrome browser bar/Address Bar | shape |  | `46.08` |
| Chrome browser bar/Address Bar | fill |  | `md.sys.color.surface-container` |
| Chrome browser bar/Address Bar/URL | layout.gap |  | `8` |
| Chrome browser bar/Address Bar/URL/lock/icon | width |  | `10.24` |
| Chrome browser bar/Address Bar/URL/lock/icon | height |  | `13.44` |
| Chrome browser bar/Address Bar/URL/lock/icon | opacity |  | `0.65` |
| Chrome browser bar/Address Bar/URL/lock/icon | fill |  | `md.sys.color.on-surface-variant` |
| Chrome browser bar/Address Bar/URL/Text | fill |  | `md.sys.color.on-surface` |
| Chrome browser bar/Address Bar/URL/Text | typography |  | `md.sys.typescale.body-large` |
| Chrome browser bar/Address Bar/star/icon | width |  | `16.67` |
| Chrome browser bar/Address Bar/star/icon | height |  | `15.83` |
| Chrome browser bar/Address Bar/star/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Avatar | width |  | `28` |
| Chrome browser bar/Avatar | height |  | `28` |
| Chrome browser bar/Avatar | shape |  | `full (109.09)` |
| Chrome browser bar/Avatar | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Avatar/M | fill |  | `#ffffff` |
| Chrome browser bar/Avatar/M | typography |  | `mixed 16/24 tracking 0.5` |
| Chrome browser bar/more/icon | width |  | `4` |
| Chrome browser bar/more/icon | height |  | `16` |
| Chrome browser bar/more/icon | fill |  | `md.sys.color.outline` |


<a id="examples-library-web"></a>

## Examples/Library-Web

Layout template with app bar and navigation regions.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-48317) · [Guidelines](http://goo.gle/material-large-screens)

![Examples/Library-Web](renders/examples-library-web.png)

[Dark, redrawn](renders/examples-library-web.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Library-Web 905×680
  Navigation Rail 96×800 → Navigation Rail [column, padding 44 0 56 0, gap 40]
  Content 793×652 [column, padding 0 0 0 0, gap 0]
    App bar 814×112 → App bar [column, padding 0 0 12 0, gap 8]
    Filter chips carousel 793×64 [row, padding 16 24 16 24, gap 4]
      Filter chip 01 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
      Filter chip 02 85×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
      Filter chip 03 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
      Filter chip 04 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
      Filter chip 05 67×32 → Filter chip (baseline) [row, padding 0 0 0 0, gap 0]
    Card grid 793×896 [row, padding 0 24 32 24, gap 24]
      Card 01 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
          Date 129.8×16 "Updated today"
      Card 02 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
          Date 129.8×16 "Updated yesterday"
      Card 03 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
          Date 129.8×16 "Updated 2 days ago"
      Card 04 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
          Date 129.8×16 "Updated today"
      Card 05 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
          Date 129.8×16 "Updated yesterday"
      Card 06 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
          Date 129.8×16 "Updated 2 days ago"
      Card 07 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
          Date 129.8×16 "Updated today"
      Card 08 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
          Date 129.8×16 "Updated yesterday"
      Card 09 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
          Date 129.8×16 "Updated 2 days ago"
      Card 10 129.8×160 [column, padding 0 0 0 0, gap 4]
        Image 129.8×120
        Content 129.8×36 [column, padding 0 0 0 0, gap 0]
          Title 129.8×20 "Title"
… 80 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `905` |
| root | height |  | `680` |
| root | shape |  | `18` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Navigation Rail | layout.padding |  | `44 0 56 0` |
| Navigation Rail | layout.gap |  | `40` |
| Content | shape |  | `28` |
| Content | fill |  | `md.sys.color.surface-container-lowest` |
| Content/App bar | layout.padding |  | `0 0 12 0` |
| Content/App bar | layout.gap |  | `8` |
| Content/Filter chips carousel | layout.padding |  | `16 24 16 24` |
| Content/Filter chips carousel | layout.gap |  | `4` |
| Content/Filter chips carousel/Filter chip 01 | shape |  | `8` |
| Content/Filter chips carousel/Filter chip 01 | stroke |  | `md.sys.color.outline-variant` |
| Content/Filter chips carousel/Filter chip 01 | stroke.width |  | `1` |
| Content/Filter chips carousel/Filter chip 02 | shape |  | `8` |
| Content/Filter chips carousel/Filter chip 02 | fill |  | `md.sys.color.secondary-container` |
| Content/Filter chips carousel/Filter chip 03 | shape |  | `8` |
| Content/Filter chips carousel/Filter chip 03 | stroke |  | `md.sys.color.outline-variant` |
| Content/Filter chips carousel/Filter chip 03 | stroke.width |  | `1` |
| Content/Filter chips carousel/Filter chip 04 | shape |  | `8` |
| Content/Filter chips carousel/Filter chip 04 | stroke |  | `md.sys.color.outline-variant` |
| Content/Filter chips carousel/Filter chip 04 | stroke.width |  | `1` |
| Content/Filter chips carousel/Filter chip 05 | shape |  | `8` |
| Content/Filter chips carousel/Filter chip 05 | stroke |  | `md.sys.color.outline-variant` |
| Content/Filter chips carousel/Filter chip 05 | stroke.width |  | `1` |
| Content/Card grid | layout.padding |  | `0 24 32 24` |
| Content/Card grid | layout.gap |  | `24` |
| Content/Card grid/Card 01 | layout.gap |  | `4` |
| Content/Card grid/Card 01 | minWidth |  | `120` |
| Content/Card grid/Card 01 | maxWidth |  | `220` |
| Content/Card grid/Card 01/Image | shape |  | `16` |
| Content/Card grid/Card 01/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Card grid/Card 01/Content/Title | fill |  | `md.sys.color.on-surface` |
| Content/Card grid/Card 01/Content/Title | typography |  | `md.sys.typescale.title-small` |
| Content/Card grid/Card 01/Content/Date | fill |  | `md.sys.color.on-surface-variant` |
| Content/Card grid/Card 01/Content/Date | typography |  | `md.sys.typescale.body-small` |
| Content/Card grid/Card 02 | layout.gap |  | `4` |
| Content/Card grid/Card 02 | minWidth |  | `120` |
| Content/Card grid/Card 02 | maxWidth |  | `220` |
| Content/Card grid/Card 02/Image | shape |  | `16` |
| Content/Card grid/Card 02/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Card grid/Card 02/Content/Title | fill |  | `md.sys.color.on-surface` |
| Content/Card grid/Card 02/Content/Title | typography |  | `md.sys.typescale.title-small` |
| Content/Card grid/Card 02/Content/Date | fill |  | `md.sys.color.on-surface-variant` |
| Content/Card grid/Card 02/Content/Date | typography |  | `md.sys.typescale.body-small` |
| Content/Card grid/Card 03 | layout.gap |  | `4` |
| Content/Card grid/Card 03 | minWidth |  | `120` |
| Content/Card grid/Card 03 | maxWidth |  | `220` |
| Content/Card grid/Card 03/Image | shape |  | `16` |
| Content/Card grid/Card 03/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Card grid/Card 03/Content/Title | fill |  | `md.sys.color.on-surface` |
| Content/Card grid/Card 03/Content/Title | typography |  | `md.sys.typescale.title-small` |
| Content/Card grid/Card 03/Content/Date | fill |  | `md.sys.color.on-surface-variant` |
| Content/Card grid/Card 03/Content/Date | typography |  | `md.sys.typescale.body-small` |
| Content/Card grid/Card 04 | layout.gap |  | `4` |
| Content/Card grid/Card 04 | minWidth |  | `120` |
| Content/Card grid/Card 04 | maxWidth |  | `220` |
| Content/Card grid/Card 04/Image | shape |  | `16` |
| Content/Card grid/Card 04/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Card grid/Card 04/Content/Title | fill |  | `md.sys.color.on-surface` |
| Content/Card grid/Card 04/Content/Title | typography |  | `md.sys.typescale.title-small` |
| Content/Card grid/Card 04/Content/Date | fill |  | `md.sys.color.on-surface-variant` |
| Content/Card grid/Card 04/Content/Date | typography |  | `md.sys.typescale.body-small` |
| Content/Card grid/Card 05 | layout.gap |  | `4` |
| Content/Card grid/Card 05 | minWidth |  | `120` |
| Content/Card grid/Card 05 | maxWidth |  | `220` |
| Content/Card grid/Card 05/Image | shape |  | `16` |
| Content/Card grid/Card 05/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Card grid/Card 05/Content/Title | fill |  | `md.sys.color.on-surface` |
| Content/Card grid/Card 05/Content/Title | typography |  | `md.sys.typescale.title-small` |
| Content/Card grid/Card 05/Content/Date | fill |  | `md.sys.color.on-surface-variant` |
| Content/Card grid/Card 05/Content/Date | typography |  | `md.sys.typescale.body-small` |
| Content/Card grid/Card 06 | layout.gap |  | `4` |
| Content/Card grid/Card 06 | minWidth |  | `120` |
| Content/Card grid/Card 06 | maxWidth |  | `220` |
| Content/Card grid/Card 06/Image | shape |  | `16` |
| Content/Card grid/Card 06/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |

187 more rows in [tokens/examples-library-web.tokens.json](tokens/examples-library-web.tokens.json).


<a id="examples-detailed-view-web"></a>

## Examples/Detailed view-Web

Layout template with app bar and navigation regions.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-47706) · [Guidelines](http://goo.gle/material-large-screens)

![Examples/Detailed view-Web](renders/examples-detailed-view-web.png)

[Dark, redrawn](renders/examples-detailed-view-web.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Detailed view-Web 905×680
  Navigation Rail 96×800 → Navigation Rail [column, padding 44 0 56 0, gap 40]
  Content 793×822 [column, padding 0 0 0 0, gap 0]
    App bar 817×64 → App bar [row, padding 8 12 8 12, gap auto]
    Header 793×276 [row, padding 8 24 8 24, gap 24]
      Image 216×216
      Text column 505×260 [column, padding 0 0 0 0, gap 24]
        Headline + Supporting text 505×196 [column, padding 0 0 0 0, gap 4]
          Headline 505×32 "Headline"
          Published date 505×16 "Published date"
          Supporting text 505×140 "Lorem ipsum dolor sit amet, consectetur "
        Button 95×40 → Button [row, padding 0 0 0 0, gap 0]
    Simple card grid 793×472 [column, padding 0 0 32 0, gap 0]
      Title header 793×64 [row, padding 8 24 8 24, gap 0]
        Title 127×32 "Section title"
        Icon button - standard 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
      column 01 793×392 [column, padding 0 24 0 24, gap 16]
        List item 01 745×120 [column, padding 0 0 0 0, gap 4]
          Text and image 745×120 [row, padding 0 0 0 0, gap 16]
            Image 120×120
            Content 609×120 [column, padding 0 0 0 0, gap auto]
              Title+description 609×52 [column, padding 0 0 0 0, gap 4]
                Title 609×28 "Title"
                Secondary Text 609×20 "Description duis aute irure dolor in rep"
              Leading & Trailing icons 609×24 [row, padding 0 0 0 0, gap auto]
                Leading 585×24 [row, padding 0 0 0 0, gap 4]
                  Icon 24×24 icon:add_circle
                  Date 34×16 "Today"
                  Separator 5×16 "•"
                  Time 510×16 "23 min"
                Icon 24×24 icon:play_arrow_filled
        List item 02 745×120 [column, padding 0 0 0 0, gap 4]
          Text and image 745×120 [row, padding 0 0 0 0, gap 16]
            Image 120×120
            Content 609×120 [column, padding 0 0 0 0, gap auto]
              Title+description 609×52 [column, padding 0 0 0 0, gap 4]
                Title 609×28 "Title"
                Secondary Text 609×20 "Description duis aute irure dolor in rep"
              Leading & Trailing icons 609×24 [row, padding 0 0 0 0, gap auto]
                Leading 585×24 [row, padding 0 0 0 0, gap 4]
                  Icon 24×24 icon:add_circle
                  Date 34×16 "Today"
                  Separator 5×16 "•"
                  Time 510×16 "23 min"
                Icon 24×24 icon:play_arrow_filled
        List item 03 745×120 [column, padding 0 0 0 0, gap 4]
          Text and image 745×120 [row, padding 0 0 0 0, gap 16]
            Image 120×120
            Content 609×120 [column, padding 0 0 0 0, gap auto]
              Title+description 609×52 [column, padding 0 0 0 0, gap 4]
                Title 609×28 "Title"
                Secondary Text 609×20 "Description duis aute irure dolor in rep"
              Leading & Trailing icons 609×24 [row, padding 0 0 0 0, gap auto]
                Leading 585×24 [row, padding 0 0 0 0, gap 4]
                  Icon 24×24 icon:add_circle
                  Date 34×16 "Today"
                  Separator 5×16 "•"
                  Time 510×16 "23 min"
                Icon 24×24 icon:play_arrow_filled
  Chrome browser bar 905×68 [row, padding 16 16 16 16, gap 16]
… 28 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `905` |
| root | height |  | `680` |
| root | shape |  | `18` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Navigation Rail | layout.padding |  | `44 0 56 0` |
| Navigation Rail | layout.gap |  | `40` |
| Content | shape |  | `md.sys.shape.corner.extra-large (28)` |
| Content | fill |  | `md.sys.color.surface-container-lowest` |
| Content/App bar | layout.padding |  | `8 12 8 12` |
| Content/App bar | layout.gap |  | `auto` |
| Content/Header | layout.padding |  | `8 24 8 24` |
| Content/Header | layout.gap |  | `24` |
| Content/Header/Image | shape |  | `28` |
| Content/Header/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Header/Text column | layout.gap |  | `24` |
| Content/Header/Text column/Headline + Supporting text | layout.gap |  | `4` |
| Content/Header/Text column/Headline + Supporting text/Headline | fill |  | `md.sys.color.on-surface` |
| Content/Header/Text column/Headline + Supporting text/Headline | typography |  | `md.sys.typescale.headline-small` |
| Content/Header/Text column/Headline + Supporting text/Published date | fill |  | `md.sys.color.on-surface-variant` |
| Content/Header/Text column/Headline + Supporting text/Published date | typography |  | `md.sys.typescale.label-small` |
| Content/Header/Text column/Headline + Supporting text/Supporting text | fill |  | `md.sys.color.on-surface` |
| Content/Header/Text column/Headline + Supporting text/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| Content/Simple card grid | layout.padding |  | `0 0 32 0` |
| Content/Simple card grid/Title header | layout.padding |  | `8 24 8 24` |
| Content/Simple card grid/Title header/Title | fill |  | `md.sys.color.on-surface` |
| Content/Simple card grid/Title header/Title | typography |  | `md.sys.typescale.headline-small` |
| Content/Simple card grid/Title header/Icon button - standard | width |  | `48` |
| Content/Simple card grid/Title header/Icon button - standard | height |  | `48` |
| Content/Simple card grid/column 01 | layout.padding |  | `0 24 0 24` |
| Content/Simple card grid/column 01 | layout.gap |  | `16` |
| Content/Simple card grid/column 01/List item 01 | layout.gap |  | `4` |
| Content/Simple card grid/column 01/List item 01 | shape |  | `12` |
| Content/Simple card grid/column 01/List item 01/Text and image | layout.gap |  | `16` |
| Content/Simple card grid/column 01/List item 01/Text and image/Image | shape |  | `16` |
| Content/Simple card grid/column 01/List item 01/Text and image/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content | layout.gap |  | `auto` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Title+description | layout.gap |  | `4` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Title | fill |  | `md.sys.color.on-surface` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Title | typography |  | `md.sys.typescale.title-large` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Secondary Text | maxHeight |  | `52` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Secondary Text | fill |  | `md.sys.color.on-surface-variant` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Title+description/Secondary Text | typography |  | `md.sys.typescale.body-medium` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons | width |  | `609` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons | height |  | `24` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons | layout.gap |  | `auto` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading | layout.gap |  | `4` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Icon | width |  | `24` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Icon | height |  | `24` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Icon | icon.color |  | `md.sys.color.on-surface` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Date | fill |  | `md.sys.color.on-surface-variant` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Date | typography |  | `md.sys.typescale.body-small` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Separator | fill |  | `md.sys.color.on-surface-variant` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Separator | typography |  | `md.sys.typescale.body-small` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Time | fill |  | `md.sys.color.on-surface-variant` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Leading/Time | typography |  | `md.sys.typescale.body-small` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Icon | width |  | `24` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Icon | height |  | `24` |
| Content/Simple card grid/column 01/List item 01/Text and image/Content/Leading & Trailing icons/Icon | icon.color |  | `md.sys.color.on-surface` |
| Content/Simple card grid/column 01/List item 02 | layout.gap |  | `4` |
| Content/Simple card grid/column 01/List item 02 | shape |  | `12` |
| Content/Simple card grid/column 01/List item 02/Text and image | layout.gap |  | `16` |
| Content/Simple card grid/column 01/List item 02/Text and image/Image | shape |  | `16` |
| Content/Simple card grid/column 01/List item 02/Text and image/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content | layout.gap |  | `auto` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Title+description | layout.gap |  | `4` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Title | fill |  | `md.sys.color.on-surface` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Title | typography |  | `md.sys.typescale.title-large` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Secondary Text | maxHeight |  | `52` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Secondary Text | fill |  | `md.sys.color.on-surface-variant` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Title+description/Secondary Text | typography |  | `md.sys.typescale.body-medium` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons | width |  | `609` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons | height |  | `24` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons | layout.gap |  | `auto` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons/Leading | layout.gap |  | `4` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons/Leading/Icon | width |  | `24` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons/Leading/Icon | height |  | `24` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons/Leading/Icon | icon.color |  | `md.sys.color.on-surface` |
| Content/Simple card grid/column 01/List item 02/Text and image/Content/Leading & Trailing icons/Leading/Date | fill |  | `md.sys.color.on-surface-variant` |

96 more rows in [tokens/examples-detailed-view-web.tokens.json](tokens/examples-detailed-view-web.tokens.json).


<a id="examples-reviews-web"></a>

## Examples/Reviews-Web

Layout template with app bar and navigation regions.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-45943) · [Guidelines](http://goo.gle/material-large-screens)

![Examples/Reviews-Web](renders/examples-reviews-web.png)

[Dark, redrawn](renders/examples-reviews-web.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Reviews-Web 905×680
  Navigation Rail 96×800 → Navigation Rail [column, padding 44 0 56 0, gap 40]
  Chrome browser bar 905×68 [row, padding 16 16 16 16, gap 16]
    Icons 96×24 [row, padding 0 0 0 0, gap 12]
      back 24×24
        icon 16×16
      forward 24×24
        icon 16×16
      refresh 24×24
        icon 15.99×16
    Address Bar 677×36 [row, padding 6 16 6 16, gap auto]
      URL 625×24 [row, padding 0 0 0 0, gap 8]
        lock 15.36×15.36
          icon 10.24×13.44
        Text 601.64×24 "www.url.com"
      star 20×20
        icon 16.67×15.83
    Avatar 28×28
      M 14×24 "M"
    more 24×24
      icon 4×16
  Content 792×637 [column, padding 0 0 0 0, gap 4]
    App bar 792×64 → App bar [row, padding 8 12 8 12, gap auto]
    Hero Image 792×300 [column, padding 0 24 0 24, gap 12]
      Content 744×224 [column, padding 0 0 0 0, gap 8]
        Header 744×148 [column, padding 24 24 24 24, gap 8]
          Title & subtitle 696×60 [column, padding 0 0 0 0, gap 0]
            Title 696×44 "Title"
            Caption 696×16 "Subtitle"
          Assistive chips 382×32 [row, padding 0 0 0 0, gap 8]
            Assistive chip 01 187×32 → Assistive chip/Elevated/Label & icon/Enabled [row, padding 0 0 0 0, gap 0]
            Assistive chip 02 187×32 → Assistive chip/Elevated/Label & icon/Enabled [row, padding 0 0 0 0, gap 0]
         Image (Album art) 743×224
      Segmented button block 744×64 [row, padding 12 16 12 16, gap 0]
        Connected button group/Round/Small/2 253×40 → Connected button group/Round/Small/2 [row, padding 0 0 0 0, gap 2]
    List 792×323 [column, padding 0 8 0 8, gap 4]
      List item 776×105 [column, padding 0 0 0 0, gap 0]
        state-layer 776×104 [row, padding 12 16 12 16, gap 16]
          Leading element 80×80 [column, padding 0 0 0 0, gap 0]
            Image 80×80
          Content 608×76 [column, padding 0 0 0 0, gap 8]
            Headline and reviews 608×28 [row, padding 0 0 0 0, gap 8]
              Headline 500×28 "List item"
              Reviews stars 100×20 [row, padding 0 0 0 0, gap 0]
                Review star 01 20×20 icon:star_filled
                Review star 02 20×20 icon:star_filled
                Review star 03 20×20 icon:star_filled
                Review star 04 20×20 icon:star_filled
                Review star 05 20×20 icon:star_filled
            Supporting text 608×40 [column, padding 0 0 0 0, gap 0]
              Details 608×20 [row, padding 0 0 0 0, gap 4]
                Category 608×20 "Category • $$ • 1.2 miles away  "
              Supporting text 608×20 "Supporting line text lorem ipsum dolor s"
          Trailing element 24×64 [row, padding 0 0 0 0, gap 10]
            Trailing supporting text 27×16 "100+" (hidden)
            Icon 24×24 icon:favorite
        Divider 776×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0]
      List item 776×105 [column, padding 0 0 0 0, gap 0]
        state-layer 776×104 [row, padding 12 16 12 16, gap 16]
          Leading element 80×80 [column, padding 0 0 0 0, gap 0]
… 39 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `905` |
| root | height |  | `680` |
| root | shape |  | `18` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Navigation Rail | layout.padding |  | `44 0 56 0` |
| Navigation Rail | layout.gap |  | `40` |
| Chrome browser bar | layout.padding |  | `16 16 16 16` |
| Chrome browser bar | layout.gap |  | `16` |
| Chrome browser bar | fill |  | `md.sys.color.surface` |
| Chrome browser bar | elevation |  | `0px 0.59px 0px 0px #00000026, inset 0px -0.59px 0px 0px #0000000d` |
| Chrome browser bar/Icons | width |  | `96` |
| Chrome browser bar/Icons | height |  | `24` |
| Chrome browser bar/Icons | layout.gap |  | `12` |
| Chrome browser bar/Icons/back/icon | width |  | `16` |
| Chrome browser bar/Icons/back/icon | height |  | `16` |
| Chrome browser bar/Icons/back/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Icons/forward/icon | width |  | `16` |
| Chrome browser bar/Icons/forward/icon | height |  | `16` |
| Chrome browser bar/Icons/forward/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Icons/refresh/icon | width |  | `15.99` |
| Chrome browser bar/Icons/refresh/icon | height |  | `16` |
| Chrome browser bar/Icons/refresh/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Address Bar | layout.padding |  | `6 16 6 16` |
| Chrome browser bar/Address Bar | layout.gap |  | `auto` |
| Chrome browser bar/Address Bar | shape |  | `46.08` |
| Chrome browser bar/Address Bar | fill |  | `md.sys.color.surface-container` |
| Chrome browser bar/Address Bar/URL | layout.gap |  | `8` |
| Chrome browser bar/Address Bar/URL/lock/icon | width |  | `10.24` |
| Chrome browser bar/Address Bar/URL/lock/icon | height |  | `13.44` |
| Chrome browser bar/Address Bar/URL/lock/icon | opacity |  | `0.65` |
| Chrome browser bar/Address Bar/URL/lock/icon | fill |  | `md.sys.color.on-surface-variant` |
| Chrome browser bar/Address Bar/URL/Text | fill |  | `md.sys.color.on-surface` |
| Chrome browser bar/Address Bar/URL/Text | typography |  | `md.sys.typescale.body-large` |
| Chrome browser bar/Address Bar/star/icon | width |  | `16.67` |
| Chrome browser bar/Address Bar/star/icon | height |  | `15.83` |
| Chrome browser bar/Address Bar/star/icon | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Avatar | width |  | `28` |
| Chrome browser bar/Avatar | height |  | `28` |
| Chrome browser bar/Avatar | shape |  | `full (109.09)` |
| Chrome browser bar/Avatar | fill |  | `md.sys.color.outline` |
| Chrome browser bar/Avatar/M | fill |  | `#ffffff` |
| Chrome browser bar/Avatar/M | typography |  | `mixed 16/24 tracking 0.5` |
| Chrome browser bar/more/icon | width |  | `4` |
| Chrome browser bar/more/icon | height |  | `16` |
| Chrome browser bar/more/icon | fill |  | `md.sys.color.outline` |
| Content | layout.gap |  | `4` |
| Content | shape |  | `md.sys.shape.corner.extra-large (28 28 0 0)` |
| Content | fill |  | `md.sys.color.surface-container-lowest` |
| Content/App bar | layout.padding |  | `8 12 8 12` |
| Content/App bar | layout.gap |  | `auto` |
| Content/Hero Image | layout.padding |  | `0 24 0 24` |
| Content/Hero Image | layout.gap |  | `12` |
| Content/Hero Image/Content | layout.gap |  | `8` |
| Content/Hero Image/Content | shape |  | `28` |
| Content/Hero Image/Content/Header | layout.padding |  | `24 24 24 24` |
| Content/Hero Image/Content/Header | layout.gap |  | `8` |
| Content/Hero Image/Content/Header | fill |  | `gradient_linear(#ffffff00 0%, #4e4e4e40 36%, #00000080 100%)` |
| Content/Hero Image/Content/Header/Title & subtitle/Title | fill |  | `#ffffff` |
| Content/Hero Image/Content/Header/Title & subtitle/Title | typography |  | `Roboto/SemiBold 45/52 tracking 0` |
| Content/Hero Image/Content/Header/Title & subtitle/Caption | opacity |  | `0.8` |
| Content/Hero Image/Content/Header/Title & subtitle/Caption | fill |  | `md.sys.color.inverse-on-surface` |
| Content/Hero Image/Content/Header/Title & subtitle/Caption | typography |  | `md.sys.typescale.body-small` |
| Content/Hero Image/Content/Header/Assistive chips | layout.gap |  | `8` |
| Content/Hero Image/Content/Header/Assistive chips/Assistive chip 01 | shape |  | `8` |
| Content/Hero Image/Content/Header/Assistive chips/Assistive chip 01 | fill |  | `md.sys.color.surface-container-low` |
| Content/Hero Image/Content/Header/Assistive chips/Assistive chip 01 | elevation |  | `md.sys.elevation.level1` |
| Content/Hero Image/Content/Header/Assistive chips/Assistive chip 02 | shape |  | `8` |
| Content/Hero Image/Content/Header/Assistive chips/Assistive chip 02 | fill |  | `md.sys.color.surface-container-low` |
| Content/Hero Image/Content/Header/Assistive chips/Assistive chip 02 | elevation |  | `md.sys.elevation.level1` |
| Content/Hero Image/Content/Image (Album art) | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Hero Image/Segmented button block | layout.padding |  | `12 16 12 16` |
| Content/Hero Image/Segmented button block/Connected button group-Round-Small-2 | layout.gap |  | `2` |
| Content/Hero Image/Segmented button block/Connected button group-Round-Small-2 | shape |  | `20` |
| Content/List | layout.padding |  | `0 8 0 8` |
| Content/List | layout.gap |  | `4` |
| Content/List/List item | minHeight |  | `88` |
| Content/List/List item/state-layer | width |  | `776` |
| Content/List/List item/state-layer | height |  | `104` |

87 more rows in [tokens/examples-reviews-web.tokens.json](tokens/examples-reviews-web.tokens.json).


<a id="examples-messaging-web"></a>

## Examples/Messaging-Web

Layout template with app bar and navigation regions.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=56615-46667) · [Guidelines](http://goo.gle/material-large-screens)

![Examples/Messaging-Web](renders/examples-messaging-web.png)

[Dark, redrawn](renders/examples-messaging-web.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Examples/Messaging-Web 905×680
  Messages list 321×632 [column, padding 0 0 0 0, gap 0]
    Section header 321×56 [row, padding 18 16 18 16, gap 10]
      Left 92×20 [row, padding 0 0 0 0, gap 12]
        Label 92×20 "Conversations"
    List item 01 321×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 02 321×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 03 321×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 04 321×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 05 321×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 06 321×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 07 321×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 08 321×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  Content 528×588 [row, padding 0 0 0 0, gap 0]
    Conversation 528×666 [column, padding 0 0 16 0, gap 0]
      App bar 529×64 → App bar [row, padding 8 12 8 12, gap auto]
      Message 528×320 [column, padding 8 24 8 24, gap 4]
        Message card 224×246 [column, padding 12 12 12 12, gap 6]
          Image 200×176
          Text content 200×40 [column, padding 0 0 0 0, gap 0]
            Homemade Dumplings 200×20 "Homemade Dumplings"
            everydumplingever.com 200×20 "everydumplingever.com"
        Send chat bubble 206×44 [row, padding 8 16 8 16, gap 0]
          chat text 174×24 "or we could make this?"
      Reply message 528×60 [row, padding 8 24 8 24, gap 8]
        Image 36×36
        Send chat bubble 178×44 [row, padding 8 16 8 16, gap 0]
          chat text 146×24 "that looks so good!"
      Predictive responses 528×60 [row, padding 16 24 0 24, gap 8]
        Bubble 1 106×44 [row, padding 8 16 8 16, gap 0]
          Text 74×24 "Let’s do it"
        Bubble 2 78×44 [row, padding 8 16 8 16, gap 0]
          Text 46×24 "Great!"
        Bubble 3 78×44 [row, padding 8 16 8 16, gap 0]
          Text 46×24 "Great!"
      Message Input 528×80 [row, padding 12 24 12 24, gap 16]
        add_circle 24×24 icon:add_circle
        mood 24×24 icon:mood
        Search bar 400×56 → Search bar [row, padding 0 0 0 0, gap 4]
  Chrome browser bar 905×68 [row, padding 16 16 16 16, gap 16]
    Icons 96×24 [row, padding 0 0 0 0, gap 12]
      back 24×24
        icon 16×16
      forward 24×24
        icon 16×16
      refresh 24×24
        icon 15.99×16
    Address Bar 677×36 [row, padding 6 16 6 16, gap auto]
      URL 625×24 [row, padding 0 0 0 0, gap 8]
        lock 15.36×15.36
          icon 10.24×13.44
        Text 601.64×24 "www.url.com"
      star 20×20
        icon 16.67×15.83
    Avatar 28×28
      M 14×24 "M"
    more 24×24
      icon 4×16
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `905` |
| root | height |  | `680` |
| root | shape |  | `18` |
| root | fill |  | `md.sys.color.surface` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Messages list/Section header | layout.padding |  | `18 16 18 16` |
| Messages list/Section header | layout.gap |  | `10` |
| Messages list/Section header | shape |  | `full (100)` |
| Messages list/Section header/Left | layout.gap |  | `12` |
| Messages list/Section header/Left/Label | fill |  | `md.sys.color.on-surface-variant` |
| Messages list/Section header/Left/Label | typography |  | `md.sys.typescale.title-small` |
| Messages list/List item 01 | minHeight |  | `72` |
| Messages list/List item 01 | fill |  | `md.sys.color.surface` |
| Messages list/List item 02 | minHeight |  | `72` |
| Messages list/List item 02 | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16 16 0 0)` |
| Messages list/List item 02 | fill |  | `md.sys.color.surface` |
| Messages list/List item 03 | minHeight |  | `72` |
| Messages list/List item 03 | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16 16 0 0)` |
| Messages list/List item 03 | fill |  | `md.sys.color.surface` |
| Messages list/List item 04 | minHeight |  | `72` |
| Messages list/List item 04 | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16 16 0 0)` |
| Messages list/List item 05 | minHeight |  | `72` |
| Messages list/List item 05 | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16 16 0 0)` |
| Messages list/List item 05 | fill |  | `md.sys.color.surface` |
| Messages list/List item 06 | minHeight |  | `72` |
| Messages list/List item 06 | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16 16 0 0)` |
| Messages list/List item 06 | fill |  | `md.sys.color.surface` |
| Messages list/List item 07 | minHeight |  | `72` |
| Messages list/List item 07 | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16 16 0 0)` |
| Messages list/List item 07 | fill |  | `md.sys.color.surface` |
| Messages list/List item 08 | minHeight |  | `72` |
| Messages list/List item 08 | shape |  | `var(a9a10aea3147aafd53eac1afe93005032b727d12/55067:102) (16 16 0 0)` |
| Messages list/List item 08 | fill |  | `md.sys.color.surface` |
| Content/Conversation | layout.padding |  | `0 0 16 0` |
| Content/Conversation | shape |  | `md.sys.shape.corner.extra-large (28)` |
| Content/Conversation | fill |  | `md.sys.color.surface-container-lowest` |
| Content/Conversation/App bar | layout.padding |  | `8 12 8 12` |
| Content/Conversation/App bar | layout.gap |  | `auto` |
| Content/Conversation/Message | layout.padding |  | `8 24 8 24` |
| Content/Conversation/Message | layout.gap |  | `4` |
| Content/Conversation/Message | fill |  | `md.sys.color.surface-container-lowest` |
| Content/Conversation/Message/Message card | layout.padding |  | `12 12 12 12` |
| Content/Conversation/Message/Message card | layout.gap |  | `6` |
| Content/Conversation/Message/Message card | shape |  | `12` |
| Content/Conversation/Message/Message card | fill |  | `md.sys.color.surface-container-high` |
| Content/Conversation/Message/Message card/Image | shape |  | `8` |
| Content/Conversation/Message/Message card/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Conversation/Message/Message card/Text content/Homemade Dumplings | fill |  | `md.sys.color.on-surface` |
| Content/Conversation/Message/Message card/Text content/Homemade Dumplings | typography |  | `md.sys.typescale.body-medium` |
| Content/Conversation/Message/Message card/Text content/everydumplingever.com | fill |  | `md.sys.color.on-surface-variant` |
| Content/Conversation/Message/Message card/Text content/everydumplingever.com | typography |  | `md.sys.typescale.body-medium` |
| Content/Conversation/Message/Send chat bubble | layout.padding |  | `8 16 8 16` |
| Content/Conversation/Message/Send chat bubble | maxWidth |  | `380` |
| Content/Conversation/Message/Send chat bubble | minHeight |  | `44` |
| Content/Conversation/Message/Send chat bubble | shape |  | `20 20 8 20` |
| Content/Conversation/Message/Send chat bubble | fill |  | `md.sys.color.secondary` |
| Content/Conversation/Message/Send chat bubble/chat text | fill |  | `md.sys.color.on-secondary` |
| Content/Conversation/Message/Send chat bubble/chat text | typography |  | `md.sys.typescale.body-large` |
| Content/Conversation/Reply message | layout.padding |  | `8 24 8 24` |
| Content/Conversation/Reply message | layout.gap |  | `8` |
| Content/Conversation/Reply message | fill |  | `md.sys.color.surface-container-lowest` |
| Content/Conversation/Reply message/Image | shape |  | `full (1000)` |
| Content/Conversation/Reply message/Image | fill |  | `md.sys.color.surface-container-high + image(FIT)` |
| Content/Conversation/Reply message/Send chat bubble | layout.padding |  | `8 16 8 16` |
| Content/Conversation/Reply message/Send chat bubble | maxWidth |  | `336` |
| Content/Conversation/Reply message/Send chat bubble | minHeight |  | `44` |
| Content/Conversation/Reply message/Send chat bubble | shape |  | `20 20 20 8` |
| Content/Conversation/Reply message/Send chat bubble | fill |  | `md.sys.color.surface-container-high` |
| Content/Conversation/Reply message/Send chat bubble/chat text | fill |  | `md.sys.color.on-surface-variant` |
| Content/Conversation/Reply message/Send chat bubble/chat text | typography |  | `md.sys.typescale.body-large` |
| Content/Conversation/Predictive responses | layout.padding |  | `16 24 0 24` |
| Content/Conversation/Predictive responses | layout.gap |  | `8` |
| Content/Conversation/Predictive responses | fill |  | `md.sys.color.surface-container-lowest` |
| Content/Conversation/Predictive responses/Bubble 1 | layout.padding |  | `8 16 8 16` |
| Content/Conversation/Predictive responses/Bubble 1 | minHeight |  | `44` |
| Content/Conversation/Predictive responses/Bubble 1 | shape |  | `20.03 20.03 8.01 20.03` |
| Content/Conversation/Predictive responses/Bubble 1 | fill |  | `md.sys.color.secondary-container` |
| Content/Conversation/Predictive responses/Bubble 1/Text | fill |  | `md.sys.color.on-secondary-container` |
| Content/Conversation/Predictive responses/Bubble 1/Text | typography |  | `md.sys.typescale.body-large` |

58 more rows in [tokens/examples-messaging-web.tokens.json](tokens/examples-messaging-web.tokens.json).


<a id="device-layout-base"></a>

## Device layout base

Layout is the visual and strategic arrangement of elements on a screen
Use layout to organize all elements in a screen, signal hierarchy, and draw attention to key actions
Adapt layouts to compact, medium, expanded, large, and extra-large breakpoints(previously window size classes)
Build from an established canonical layout example
Design for bidirectionality to support both left-to-right (LTR) and right-to-left (RTL) languages
Apply consistent arrangement, sizing, and spacing to create a functional layout structure
Material layout guidance is implemented on Android and applies to web

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59507-1712) · [Guidelines](https://m3.material.io/foundations/adaptive-design/canonical-layouts)

![Device layout base](renders/device-layout-base.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/device-layout-base.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Content | slot |  |  |
| Device | variant | Phone (Portrait) | Phone (Portrait), Phone (Landscape), Foldable folded (Portrait), Foldable folded (Landscape), Foldable unfolded (Portrait), Foldable unfolded (Landscape), Tablet (Portrait), Tablet (Landscape), Laptop (Full screen), External display |
| Show nav | variant | False | False, True |
| Expanded nav rail | variant | False | False, True |
| Show app bar | variant | False | False, True |
| Show rails | variant | False | False, True |

### Anatomy

Default variant (Device=Phone (Portrait), Show nav=False, Expanded nav rail=False, Show app bar=False, Show rails=False), sizes are width × height.

```text
Device layout base 412×919
  Content 412×919 [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Device | 10 values, see tokens file |
| root | height | Device | 10 values, see tokens file |
| root | shape | Device | `figma.device-specs.device-radius (57)`: Phone (Portrait); Phone (Landscape)<br>`figma.device-specs.device-radius (56)`: Foldable folded (Portrait); Foldable folded (Landscape)<br>`figma.device-specs.device-radius (47)`: Foldable unfolded (Portrait); Foldable unfolded (Landscape)<br>`figma.device-specs.device-radius (26)`: Tablet (Portrait); Tablet (Landscape)<br>`figma.device-specs.device-radius (16)`: External display; Laptop (Full screen) |
| root | fill |  | `md.sys.color.surface` |
| Content | width | Device | 10 values, see tokens file |
| Content | height | Device | 10 values, see tokens file |
| Taskbar | width | Device | `none`: 8 combinations<br>`1600`: External display<br>`1440`: Laptop (Full screen) |
| Taskbar | height | Device | `none`: 8 combinations<br>`52`: External display; Laptop (Full screen) |
| Taskbar | layout.padding | Device | `none`: 8 combinations<br>`2 0 2 0`: External display; Laptop (Full screen) |
| Taskbar | layout.gap | Device | `none`: 8 combinations<br>`0`: External display; Laptop (Full screen) |
| Taskbar | shape | Device | `none`: 8 combinations<br>`16 16 0 0`: External display; Laptop (Full screen) |


<a id="generic-layout-base"></a>

## Generic layout base

Layout is the visual and strategic arrangement of elements on a screen
Use layout to organize all elements in a screen, signal hierarchy, and draw attention to key actions
Adapt layouts to compact, medium, expanded, large, and extra-large breakpoints(previously window size classes)
Build from an established canonical layout example
Design for bidirectionality to support both left-to-right (LTR) and right-to-left (RTL) languages
Apply consistent arrangement, sizing, and spacing to create a functional layout structure
Material layout guidance is implemented on Android and applies to web

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59514-26771) · [Guidelines](https://m3.material.io/foundations/adaptive-design/canonical-layouts)

![Generic layout base](renders/generic-layout-base.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/generic-layout-base.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Content | slot |  |  |
| Show app header | boolean | false |  |
| Device | variant | Generic: compact | Generic: compact, Generic: medium, Generic: expanded, Generic: large, Generic: extra large |
| Show nav | variant | False | True, False |
| Expanded nav rail | variant | False | True, False |
| Show app bar | variant | False | True, False |
| Show rails | variant | False | True, False |

### Anatomy

Default variant (Device=Generic: compact, Show nav=False, Expanded nav rail=False, Show app bar=False, Show rails=False), sizes are width × height.

```text
Generic layout base 412×919 [column, padding 0 0 0 0, gap 0]
  App Header 412×44 → App Header (hidden)
  Content 412×919 [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Device | `412`: Generic: compact<br>`768`: Generic: medium<br>`1080`: Generic: expanded<br>`1280`: Generic: large<br>`1600`: Generic: extra large |
| root | height | Device | `919`: Generic: compact<br>`520`: Generic: medium<br>`768`: Generic: expanded; Generic: large<br>`1080`: Generic: extra large |
| root | shape |  | `16` |
| root | fill |  | `md.sys.color.surface` |
| App Header | width | Device | `412`: Generic: compact<br>`768`: Generic: medium<br>`1080`: Generic: expanded<br>`1280`: Generic: large<br>`1600`: Generic: extra large |
| App Header | fill |  | `md.sys.color.secondary-container` |
| Content | width | Device | `412`: Generic: compact<br>`768`: Generic: medium<br>`1080`: Generic: expanded<br>`1280`: Generic: large<br>`1600`: Generic: extra large |
| Content | height | Device | `919`: Generic: compact<br>`520`: Generic: medium<br>`768`: Generic: expanded; Generic: large<br>`1080`: Generic: extra large |


<a id="taskbar"></a>

## Taskbar

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59525-15683)

![Taskbar](renders/taskbar.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/taskbar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Pinned Apps | slot |  |  |

### Anatomy

Default variant, sizes are width × height.

```text
Taskbar 1440×52 [row, padding 2 0 2 0, gap 0]
  Background 1440×52
    Blur 1440×52
    SE0 1440×52
  Contents 426×48 [row, padding 0 0 0 0, gap 8]
    Launcher 68×36
      icon 19.6×20
    Divider 14×48 [row, padding 0 0 0 0, gap auto]
      Line 3×24
    Pinned Apps 328×48 [row, padding 0 0 0 0, gap 8]
      App 6 48×48
        Plate 36×36
        icon 13.8×15.3
      App 5 48×48
        Plate 36×36
        icon 15.3×12.3
      App 4 48×48
        Plate 36×36
        icon 15.3×14.11
      App 3 48×48
        Plate 36×36
        icon 14.93×13.8
      App 2 48×48
        Plate 36×36
        icon 15.3×12.3
      App 1 48×48
        Plate 36×36
        icon 15.3×15.3
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `1440` |
| root | height |  | `52` |
| root | layout.padding |  | `2 0 2 0` |
| root | shape |  | `16 16 0 0` |
| Background/Blur | fill |  | `#ffffff / 1%` |
| Background/Blur | elevation |  | `background_blur(40px)` |
| Background/SE0 | shape |  | `24 24 0 0` |
| Background/SE0 | fill |  | `md.sys.color.surface-dim` |
| Background/SE0 | elevation |  | `background_blur(8px)` |
| Contents | layout.gap |  | `8` |
| Contents | shape |  | `64` |
| Contents/Launcher | shape |  | `24` |
| Contents/Launcher | fill |  | `md.sys.color.surface-container` |
| Contents/Launcher/icon | width |  | `19.6` |
| Contents/Launcher/icon | height |  | `20` |
| Contents/Launcher/icon | fill |  | `md.sys.color.on-surface-variant` |
| Contents/Divider | width |  | `14` |
| Contents/Divider | height |  | `48` |
| Contents/Divider | layout.gap |  | `auto` |
| Contents/Divider/Line | shape |  | `full (100)` |
| Contents/Divider/Line | fill |  | `md.sys.color.outline` |
| Contents/Pinned Apps | layout.gap |  | `8` |
| Contents/Pinned Apps/App 6/Plate | fill |  | `md.sys.color.surface-container` |
| Contents/Pinned Apps/App 6/icon | width |  | `13.8` |
| Contents/Pinned Apps/App 6/icon | height |  | `15.3` |
| Contents/Pinned Apps/App 6/icon | fill |  | `md.sys.color.on-surface-variant` |
| Contents/Pinned Apps/App 5/Plate | fill |  | `md.sys.color.surface-container` |
| Contents/Pinned Apps/App 5/icon | width |  | `15.3` |
| Contents/Pinned Apps/App 5/icon | height |  | `12.3` |
| Contents/Pinned Apps/App 5/icon | fill |  | `md.sys.color.on-surface-variant` |
| Contents/Pinned Apps/App 4/Plate | fill |  | `md.sys.color.surface-container` |
| Contents/Pinned Apps/App 4/icon | width |  | `15.3` |
| Contents/Pinned Apps/App 4/icon | height |  | `14.11` |
| Contents/Pinned Apps/App 4/icon | fill |  | `md.sys.color.on-surface-variant` |
| Contents/Pinned Apps/App 3/Plate | fill |  | `md.sys.color.surface-container` |
| Contents/Pinned Apps/App 3/icon | width |  | `14.93` |
| Contents/Pinned Apps/App 3/icon | height |  | `13.8` |
| Contents/Pinned Apps/App 3/icon | fill |  | `md.sys.color.on-surface-variant` |
| Contents/Pinned Apps/App 2/Plate | fill |  | `md.sys.color.surface-container` |
| Contents/Pinned Apps/App 2/icon | width |  | `15.3` |
| Contents/Pinned Apps/App 2/icon | height |  | `12.3` |
| Contents/Pinned Apps/App 2/icon | fill |  | `md.sys.color.on-surface-variant` |
| Contents/Pinned Apps/App 1/Plate | fill |  | `md.sys.color.surface-container` |
| Contents/Pinned Apps/App 1/icon | width |  | `15.3` |
| Contents/Pinned Apps/App 1/icon | height |  | `15.3` |
| Contents/Pinned Apps/App 1/icon | fill |  | `md.sys.color.on-surface-variant` |


<a id="app-indicator"></a>

## App indicator

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59525-15793)

![App indicator](renders/app-indicator.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/app-indicator.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| State | variant | None | Open, None, Minimized |

### Anatomy

Default variant (State=None), sizes are width × height.

```text
App indicator 12×2
  open indicator 12×2
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `12` |
| root | height |  | `2` |
| root | opacity | State | `0`: None<br>`none`: Minimized; Open |
| open indicator | width | State | `12`: None; Open<br>`6`: Minimized |
| open indicator | height |  | `2` |
| open indicator | shape |  | `2` |
| open indicator | fill | State | `md.sys.color.tertiary`: None; Open<br>`md.sys.color.outline`: Minimized |


<a id="app-header"></a>

## App Header

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59534-2894)

![App Header](renders/app-header.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/app-header.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
App Header 1200×44
  app-chip 86×24 [row, padding 0 0 0 0, gap 8]
    Icon 24×24
      Pixel Launcher 24×24
        icon 15.3×12.3
    Google Docs 30×20 "Files"
    expand_more_24px 16×16
      icon 10.67×6.27
  Window controls 104×32 [row, padding 0 0 0 0, gap 4]
    Minimize 32×32 [row, padding 0 0 0 0, gap 0]
      .base-sys icon button 32×32 [row, padding 6 6 6 6, gap 0]
        Icon 20×20
          Shape 1 12×2
    Maximize 32×32 [row, padding 0 0 0 0, gap 0]
      .base-sys icon button 32×32 [row, padding 6 6 6 6, gap 0]
        Icon 20×20
          Shape 12×12
    Close 32×32 [row, padding 0 0 0 0, gap 0]
      .base-sys icon button 32×32 [row, padding 6 6 6 6, gap 0]
        Icon 20×20
          Shape 1 12×12
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `1200` |
| root | height |  | `44` |
| root | fill |  | `md.sys.color.secondary-container` |
| app-chip | layout.gap |  | `8` |
| app-chip | shape |  | `18` |
| app-chip/Icon | width |  | `24` |
| app-chip/Icon | height |  | `24` |
| app-chip/Icon | shape |  | `24` |
| app-chip/Icon/Pixel Launcher | shape |  | `full (100)` |
| app-chip/Icon/Pixel Launcher | fill |  | `md.sys.color.surface-container` |
| app-chip/Icon/Pixel Launcher | elevation |  | `0px 0px 4.5px 0px #00000008, 0px 0.75px 2.25px 0px #0000000a` |
| app-chip/Icon/Pixel Launcher/icon | width |  | `15.3` |
| app-chip/Icon/Pixel Launcher/icon | height |  | `12.3` |
| app-chip/Icon/Pixel Launcher/icon | fill |  | `md.sys.color.on-surface-variant` |
| app-chip/Google Docs | fill |  | `md.sys.color.on-surface` |
| app-chip/Google Docs | typography |  | `md.sys.typescale.title-small` |
| app-chip/expand_more_24px/icon | width |  | `10.67` |
| app-chip/expand_more_24px/icon | height |  | `6.27` |
| app-chip/expand_more_24px/icon | fill |  | `md.sys.color.on-surface` |
| Window controls | layout.gap |  | `4` |
| Window controls/Minimize/.base-sys icon button | width |  | `32` |
| Window controls/Minimize/.base-sys icon button | height |  | `32` |
| Window controls/Minimize/.base-sys icon button | layout.padding |  | `6 6 6 6` |
| Window controls/Minimize/.base-sys icon button | shape |  | `16` |
| Window controls/Minimize/.base-sys icon button/Icon | width |  | `20` |
| Window controls/Minimize/.base-sys icon button/Icon | height |  | `20` |
| Window controls/Minimize/.base-sys icon button/Icon/Shape 1 | fill |  | `md.sys.color.on-surface` |
| Window controls/Maximize/.base-sys icon button | width |  | `32` |
| Window controls/Maximize/.base-sys icon button | height |  | `32` |
| Window controls/Maximize/.base-sys icon button | layout.padding |  | `6 6 6 6` |
| Window controls/Maximize/.base-sys icon button | shape |  | `16` |
| Window controls/Maximize/.base-sys icon button/Icon | width |  | `20` |
| Window controls/Maximize/.base-sys icon button/Icon | height |  | `20` |
| Window controls/Maximize/.base-sys icon button/Icon/Shape | fill |  | `md.sys.color.on-surface` |
| Window controls/Close/.base-sys icon button | width |  | `32` |
| Window controls/Close/.base-sys icon button | height |  | `32` |
| Window controls/Close/.base-sys icon button | layout.padding |  | `6 6 6 6` |
| Window controls/Close/.base-sys icon button | shape |  | `16` |
| Window controls/Close/.base-sys icon button/Icon | width |  | `20` |
| Window controls/Close/.base-sys icon button/Icon | height |  | `20` |
| Window controls/Close/.base-sys icon button/Icon/Shape 1 | fill |  | `md.sys.color.on-surface` |


<a id="pane"></a>

## Pane

Use layout to organize all elements in a screen, signal hierarchy, and draw attention to key actions
Adapt layouts to compact, medium, expanded, large, and extra-large breakpoints(previously window size classes)
Build from an established canonical layout example
Design for bidirectionality to support both left-to-right (LTR) and right-to-left (RTL) languages
Apply consistent arrangement, sizing, and spacing to create a functional layout structure
Material layout guidance is implemented on Android and applies to web

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59503-26252) · [Guidelines](https://m3.material.io/foundations/adaptive-design/canonical-layouts)

![Pane](renders/pane.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/pane.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Content | slot |  |  |
| Layout | variant | Basic | Rhythm grid, App bar, Basic |

### Anatomy

Default variant (Layout=Basic), sizes are width × height.

```text
Pane 398×592 [grid, padding 0 0 0 0, gap 8]
  Content 398×592 [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `398` |
| root | height |  | `592` |
| root | layout.gap |  | `8` |
| root | shape |  | `16` |
| root | fill |  | `md.sys.color.surface` |


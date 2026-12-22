# Search

Figma page: [Search](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14254) · 5 components · 14 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Search bar](#search-bar) | current | 6 | [spec](specs/search-bar.spec.json) | [tokens](tokens/search-bar.tokens.json) |
| [Search full-screen layout](#search-full-screen-layout) | current | 2 | [spec](specs/search-full-screen-layout.spec.json) | [tokens](tokens/search-full-screen-layout.tokens.json) |
| [Search docked layout](#search-docked-layout) | current | 2 | [spec](specs/search-docked-layout.spec.json) | [tokens](tokens/search-docked-layout.tokens.json) |
| [Search full-screen layout (baseline)](#search-full-screen-layout-baseline) | baseline (superseded) | 2 | [spec](specs/search-full-screen-layout-baseline.spec.json) | [tokens](tokens/search-full-screen-layout-baseline.tokens.json) |
| [Search docked layout (baseline)](#search-docked-layout-baseline) | baseline (superseded) | 2 | [spec](specs/search-docked-layout-baseline.spec.json) | [tokens](tokens/search-docked-layout-baseline.tokens.json) |

<a id="search-bar"></a>

## Search bar

Search allows users to enter a keyword or phrase and get relevant information. It’s an alternative to other forms of navigation.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52977-33813) · [Guidelines](https://m3.material.io/components/search/overview)

![Search bar](renders/search-bar.png)

[Dark, redrawn](renders/search-bar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show 2nd trailing icon | boolean | false |  |
| Show 1st trailing icon | boolean | true |  |
| Placeholder text | text | Hinted search text |  |
| Show leading icon | boolean | true |  |
| State | variant | Enabled | Enabled, Hovered, Pressed |
| Show avatar | variant | False | False, True |

### Anatomy

Default variant (State=Enabled, Show avatar=False), sizes are width × height.

```text
Search bar 360×56 [row, padding 0 0 0 0, gap 4]
  state-layer 360×56 [row, padding 4 4 4 4, gap -16]
    Leading-icon 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    Content 320×48 [row, padding 0 20 0 20, gap 10]
      supporting-text 139×24 "Hinted search text"
    Trailing-Elements 48×48 [row, padding 0 0 0 0, gap 0]
      1st trailing-icon 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
      2nd trailing-icon 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `56` |
| root | layout.gap |  | `4` |
| root | maxWidth |  | `720` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface-container-high` |
| state-layer | width |  | `360` |
| state-layer | height |  | `56` |
| state-layer | layout.padding |  | `4 4 4 4` |
| state-layer | layout.gap |  | `-16` |
| state-layer | fill | State | `md.sys.color.on-surface@8%`: Pressed; Hovered<br>`none`: Enabled |
| state-layer/Ripple | width | State | `178`: Pressed<br>`none`: Hovered; Enabled |
| state-layer/Ripple | height | State | `125`: Pressed<br>`none`: Hovered; Enabled |
| state-layer/Ripple | fill | State | `md.sys.color.on-surface@10%`: Pressed<br>`none`: Hovered; Enabled |
| state-layer/Leading-icon | width |  | `48` |
| state-layer/Leading-icon | height |  | `48` |
| state-layer/Content | layout.padding |  | `0 20 0 20` |
| state-layer/Content | layout.gap |  | `10` |
| state-layer/Content/supporting-text | fill |  | `md.sys.color.on-surface-variant` |
| state-layer/Content/supporting-text | typography |  | `md.sys.typescale.body-large` |
| state-layer/Trailing-Elements | width | Show avatar | `98`: True<br>`48`: False |
| state-layer/Trailing-Elements/1st trailing-icon | width |  | `48` |
| state-layer/Trailing-Elements/1st trailing-icon | height |  | `48` |
| state-layer/Trailing-Elements/2nd trailing-icon | width | Show avatar | `none`: True<br>`48`: False |
| state-layer/Trailing-Elements/2nd trailing-icon | height | Show avatar | `none`: True<br>`48`: False |
| state-layer/Trailing-Elements/2nd trailing-icon | layout.padding | Show avatar | `none`: True<br>`0 0 0 0`: False |
| state-layer/Trailing-Elements/2nd trailing-icon | layout.gap | Show avatar | `none`: True<br>`0`: False |
| state-layer/Trailing-Elements/Avatar-target | width | Show avatar | `50`: True<br>`none`: False |
| state-layer/Trailing-Elements/Avatar-target | height | Show avatar | `48`: True<br>`none`: False |
| state-layer/Trailing-Elements/Avatar-target | layout.padding | Show avatar | `0 12 0 8`: True<br>`none`: False |
| state-layer/Trailing-Elements/Avatar-target | layout.gap | Show avatar | `10`: True<br>`none`: False |
| state-layer/Trailing-Elements/Avatar-target/Avatar | width | Show avatar | `30`: True<br>`none`: False |
| state-layer/Trailing-Elements/Avatar-target/Avatar | height | Show avatar | `30`: True<br>`none`: False |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="search-full-screen-layout"></a>

## Search full-screen layout

Search allows users to enter a keyword or phrase and get relevant information. It’s an alternative to other forms of navigation.
––
Additional options
List items - Change list items by selecting the individual list item and editing the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59178-4963) · [Guidelines](https://carbon.googleplex.com/google-material-3/pages/search/overview)

![Search full-screen layout](renders/search-full-screen-layout.png)

[Dark, redrawn](renders/search-full-screen-layout.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show trailing Icon | boolean | true |  |
| Show list items | boolean | true |  |
| Input text | text | Input text |  |
| Placeholder text | text | Hinted search text |  |
| Configuration | variant | Input text | Input text, Supporting text |

### Anatomy

Default variant (Configuration=Input text), sizes are width × height.

```text
Search full-screen layout 412×250 [column, padding 0 0 0 0, gap 2]
  Header 412×56 [column, padding 0 12 0 12, gap 0]
    Search bar 388×56 [row, padding 5 4 5 4, gap 4]
      Leading-icon-button 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
      content 276×24 [column, padding 0 0 0 0, gap 0]
        input-text 74×24 [row, padding 10 0 10 0, gap 1]
          input-text 73×24 "Input text"
          caret 0×16
      Trailing-icon-button 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  list 412×192 [column, padding 0 0 0 0, gap 0]
    List item 1 412×64 → List item [column, padding 0 0 0 0, gap 0]
    List item 2 412×64 → List item [column, padding 0 0 0 0, gap 0]
    List item 3 412×64 → List item [column, padding 0 0 0 0, gap 0]
    List item 4 412×64 → List item [column, padding 0 0 0 0, gap 0] (hidden)
    List item 5 412×64 → List item [column, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `250` |
| root | layout.gap |  | `2` |
| root | minWidth |  | `360` |
| root | maxWidth |  | `720` |
| root | shape |  | `16` |
| Header | layout.padding |  | `0 12 0 12` |
| Header/Search bar | layout.padding | Configuration | `5 4 5 4`: Input text<br>`4 4 4 4`: Supporting text |
| Header/Search bar | layout.gap |  | `4` |
| Header/Search bar | shape |  | `28` |
| Header/Search bar | fill |  | `md.sys.color.surface-container-high` |
| Header/Search bar/Leading-icon-button | width |  | `48` |
| Header/Search bar/Leading-icon-button | height |  | `48` |
| Header/Search bar/content | layout.gap | Configuration | `0`: Input text<br>`10`: Supporting text |
| Header/Search bar/content/supporting-text | fill | Configuration | `none`: Input text<br>`md.sys.color.on-surface-variant`: Supporting text |
| Header/Search bar/content/supporting-text | typography | Configuration | `none`: Input text<br>`md.sys.typescale.body-large`: Supporting text |
| Header/Search bar/content/input-text | width | Configuration | `74`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text | height | Configuration | `24`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text | layout.padding | Configuration | `10 0 10 0`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text | layout.gap | Configuration | `1`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/input-text | fill | Configuration | `md.sys.color.on-surface`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/input-text | typography | Configuration | `md.sys.typescale.body-large`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/caret | width | Configuration | `0`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/caret | height | Configuration | `16`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/caret | stroke | Configuration | `md.sys.color.primary`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/caret | stroke.width | Configuration | `1`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing-icon-button | width |  | `48` |
| Header/Search bar/Trailing-icon-button | height |  | `48` |
| list | shape |  | `12` |
| list/List item 1 | minHeight |  | `48` |
| list/List item 1 | shape |  | `md.sys.shape.corner.extra-small (4)` |
| list/List item 2 | minHeight |  | `48` |
| list/List item 2 | shape |  | `md.sys.shape.corner.extra-small (4)` |
| list/List item 3 | minHeight |  | `48` |
| list/List item 3 | shape |  | `md.sys.shape.corner.extra-small (4)` |
| list/List item 4 | minHeight |  | `48` |
| list/List item 4 | shape |  | `md.sys.shape.corner.extra-small (4)` |
| list/List item 5 | minHeight |  | `48` |
| list/List item 5 | shape |  | `md.sys.shape.corner.extra-small (4)` |


<a id="search-docked-layout"></a>

## Search docked layout

Search allows users to enter a keyword or phrase and get relevant information. It’s an alternative to other forms of navigation.
––
Additional options
List items - Change list items by selecting the individual list item and editing the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59178-4992) · [Guidelines](https://carbon.googleplex.com/google-material-3/pages/search/overview)

![Search docked layout](renders/search-docked-layout.png)

[Dark, redrawn](renders/search-docked-layout.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show trailing Icon | boolean | true |  |
| Show list items | boolean | true |  |
| Input text | text | Input text |  |
| Placeholder text | text | Hinted search text |  |
| Configuration | variant | Input text | Input text, Supporting text |

### Anatomy

Default variant (Configuration=Input text), sizes are width × height.

```text
Search docked layout 360×250 [column, padding 0 0 0 0, gap 2]
  Header 360×56 [column, padding 0 0 0 0, gap 0]
    Search bar 360×56 [row, padding 4 4 4 4, gap 4]
      Leading-icon-button 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
      content 200×48 [column, padding 0 0 0 0, gap 10]
        input-text 74×24 [row, padding 10 0 10 0, gap 1]
          input-text 73×24 "Input text"
          caret 0×16
      Trailing elements 96×48 [row, padding 0 0 0 0, gap 0]
        First trailing icon 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
        Second trailing icon 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  list 360×192 [column, padding 0 0 0 0, gap 0]
    List item 1 360×64 → List item [column, padding 0 0 0 0, gap 0]
    List item 2 360×64 → List item [column, padding 0 0 0 0, gap 0]
    List item 3 360×64 → List item [column, padding 0 0 0 0, gap 0]
    List item 4 360×64 → List item [column, padding 0 0 0 0, gap 0] (hidden)
    List item 5 360×64 → List item [column, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `250` |
| root | layout.gap |  | `2` |
| root | minWidth |  | `360` |
| root | maxWidth |  | `720` |
| Header/Search bar | layout.padding |  | `4 4 4 4` |
| Header/Search bar | layout.gap |  | `4` |
| Header/Search bar | shape |  | `28` |
| Header/Search bar | fill |  | `md.sys.color.surface-container-high` |
| Header/Search bar/Leading-icon-button | width |  | `48` |
| Header/Search bar/Leading-icon-button | height |  | `48` |
| Header/Search bar/content | width | Configuration | `200`: Input text<br>`248`: Supporting text |
| Header/Search bar/content | layout.gap |  | `10` |
| Header/Search bar/content/supporting-text | fill | Configuration | `none`: Input text<br>`md.sys.color.on-surface-variant`: Supporting text |
| Header/Search bar/content/supporting-text | typography | Configuration | `none`: Input text<br>`md.sys.typescale.body-large`: Supporting text |
| Header/Search bar/Trailing-icon-button | width | Configuration | `none`: Input text<br>`48`: Supporting text |
| Header/Search bar/Trailing-icon-button | height | Configuration | `none`: Input text<br>`48`: Supporting text |
| Header/Search bar/Trailing-icon-button | layout.padding | Configuration | `none`: Input text<br>`0 0 0 0`: Supporting text |
| Header/Search bar/Trailing-icon-button | layout.gap | Configuration | `none`: Input text<br>`0`: Supporting text |
| Header/Search bar/content/input-text | width | Configuration | `74`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text | height | Configuration | `24`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text | layout.padding | Configuration | `10 0 10 0`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text | layout.gap | Configuration | `1`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/input-text | fill | Configuration | `md.sys.color.on-surface`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/input-text | typography | Configuration | `md.sys.typescale.body-large`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/caret | width | Configuration | `0`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/caret | height | Configuration | `16`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/caret | stroke | Configuration | `md.sys.color.primary`: Input text<br>`none`: Supporting text |
| Header/Search bar/content/input-text/caret | stroke.width | Configuration | `1`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements | width | Configuration | `96`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements | height | Configuration | `48`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements | layout.padding | Configuration | `0 0 0 0`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements | layout.gap | Configuration | `0`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements/First trailing icon | width | Configuration | `48`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements/First trailing icon | height | Configuration | `48`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements/First trailing icon | layout.padding | Configuration | `0 0 0 0`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements/First trailing icon | layout.gap | Configuration | `0`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements/Second trailing icon | width | Configuration | `48`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements/Second trailing icon | height | Configuration | `48`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements/Second trailing icon | layout.padding | Configuration | `0 0 0 0`: Input text<br>`none`: Supporting text |
| Header/Search bar/Trailing elements/Second trailing icon | layout.gap | Configuration | `0`: Input text<br>`none`: Supporting text |
| list | minHeight |  | `72` |
| list | shape |  | `12` |
| list | fill |  | `md.sys.color.surface-container-high` |
| list/List item 1 | minHeight |  | `48` |
| list/List item 1 | shape |  | `md.sys.shape.corner.extra-small (4)` |
| list/List item 2 | minHeight |  | `48` |
| list/List item 2 | shape |  | `md.sys.shape.corner.extra-small (4)` |
| list/List item 3 | minHeight |  | `48` |
| list/List item 3 | shape |  | `md.sys.shape.corner.extra-small (4)` |
| list/List item 4 | minHeight |  | `48` |
| list/List item 4 | shape |  | `md.sys.shape.corner.extra-small (4)` |
| list/List item 5 | minHeight |  | `48` |
| list/List item 5 | shape |  | `md.sys.shape.corner.extra-small (4)` |


<a id="search-full-screen-layout-baseline"></a>

## Search full-screen layout (baseline)

Search allows users to enter a keyword or phrase and get relevant information. It’s an alternative to other forms of navigation.
––
Additional options 
List items - Change list items by selecting the individual list item and editing the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52977-34015) · [Guidelines](https://m3.material.io/components/search/overview)

![Search full-screen layout (baseline)](renders/search-full-screen-layout-baseline.png)

[Dark, redrawn](renders/search-full-screen-layout-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Placeholder text | text | Hinted search text |  |
| Input text | text | Input text |  |
| Show list items | boolean | true |  |
| Configuration | variant | Input text | Input text, Supporting text |

### Anatomy

Default variant (Configuration=Input text), sizes are width × height.

```text
Search full-screen layout (baseline) 412×289 [column, padding 0 0 0 0, gap 0]
  header 412×72 [row, padding 5 4 5 4, gap 4]
    Leading-icon-button 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    content 300×24 [column, padding 0 0 0 0, gap 0]
      input-text 74×24 [row, padding 10 0 10 0, gap 1]
        input-text 73×24 "Input text"
        caret 0×16
    Trailing-icon-button 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  Horizontal/Full-width 412×1 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0]
  list 412×216 [column, padding 0 0 0 0, gap 0]
    List item 1 412×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 2 412×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 3 412×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 4 360×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0] (hidden)
    List item 5 360×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `289` |
| root | minHeight |  | `145` |
| root | fill |  | `md.sys.color.surface-container-high` |
| header | layout.padding | Configuration | `5 4 5 4`: Input text<br>`4 56 4 4`: Supporting text |
| header | layout.gap |  | `4` |
| header | shape |  | `28 28 0 0` |
| header | fill |  | `md.sys.color.surface-container-high` |
| header/Leading-icon-button | width |  | `48` |
| header/Leading-icon-button | height |  | `48` |
| header/content | layout.gap | Configuration | `0`: Input text<br>`10`: Supporting text |
| header/content/supporting-text | fill | Configuration | `none`: Input text<br>`md.sys.color.on-surface-variant`: Supporting text |
| header/content/supporting-text | typography | Configuration | `none`: Input text<br>`md.sys.typescale.body-large`: Supporting text |
| header/content/input-text | width | Configuration | `74`: Input text<br>`none`: Supporting text |
| header/content/input-text | height | Configuration | `24`: Input text<br>`none`: Supporting text |
| header/content/input-text | layout.padding | Configuration | `10 0 10 0`: Input text<br>`none`: Supporting text |
| header/content/input-text | layout.gap | Configuration | `1`: Input text<br>`none`: Supporting text |
| header/content/input-text/input-text | fill | Configuration | `md.sys.color.on-surface`: Input text<br>`none`: Supporting text |
| header/content/input-text/input-text | typography | Configuration | `md.sys.typescale.body-large`: Input text<br>`none`: Supporting text |
| header/content/input-text/caret | width | Configuration | `0`: Input text<br>`none`: Supporting text |
| header/content/input-text/caret | height | Configuration | `16`: Input text<br>`none`: Supporting text |
| header/content/input-text/caret | stroke | Configuration | `md.sys.color.primary`: Input text<br>`none`: Supporting text |
| header/content/input-text/caret | stroke.width | Configuration | `1`: Input text<br>`none`: Supporting text |
| header/Trailing-icon-button | width | Configuration | `48`: Input text<br>`none`: Supporting text |
| header/Trailing-icon-button | height | Configuration | `48`: Input text<br>`none`: Supporting text |
| header/Trailing-icon-button | layout.padding | Configuration | `0 0 0 0`: Input text<br>`none`: Supporting text |
| header/Trailing-icon-button | layout.gap | Configuration | `0`: Input text<br>`none`: Supporting text |
| list/List item 1 | minHeight |  | `72` |
| list/List item 2 | minHeight |  | `72` |
| list/List item 3 | minHeight |  | `72` |
| list/List item 4 | minHeight |  | `72` |
| list/List item 5 | minHeight |  | `72` |


<a id="search-docked-layout-baseline"></a>

## Search docked layout (baseline)

Search allows users to enter a keyword or phrase and get relevant information. It’s an alternative to other forms of navigation.
––
Additional options 
List items - Change list items by selecting the individual list item and editing the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52977-33958) · [Guidelines](https://m3.material.io/components/search/overview)

![Search docked layout (baseline)](renders/search-docked-layout-baseline.png)

[Dark, redrawn](renders/search-docked-layout-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Placeholder text | text | Hinted search text |  |
| Input text | text | Input text |  |
| Show list items | boolean | true |  |
| Configuration | variant | Input text | Supporting text, Input text |

### Anatomy

Default variant (Configuration=Input text), sizes are width × height.

```text
Search docked layout (baseline) 360×273 [column, padding 0 0 0 0, gap 0]
  header 360×56 [row, padding 4 4 4 4, gap 4]
    Leading-icon-button 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    content 248×48 [column, padding 0 0 0 0, gap 10]
      input-text 74×24 [row, padding 10 0 10 0, gap 1]
        input-text 73×24 "Input text"
        caret 0×16
    trailing-icon-button 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  Divider 360×1 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0]
  list 360×216 [column, padding 0 0 0 0, gap 0]
    List item 1 360×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 2 360×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 3 360×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
    List item 4 360×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0] (hidden)
    List item 5 360×72 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `273` |
| root | minWidth |  | `360` |
| root | maxWidth |  | `720` |
| root | minHeight |  | `129` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface-container-high` |
| header | layout.padding | Configuration | `4 4 4 4`: Input text<br>`4 56 4 4`: Supporting text |
| header | layout.gap |  | `4` |
| header | shape |  | `28 28 0 0` |
| header | fill |  | `md.sys.color.surface-container-high` |
| header/Leading-icon-button | width |  | `48` |
| header/Leading-icon-button | height |  | `48` |
| header/content | layout.gap |  | `10` |
| header/content/supporting-text | fill | Configuration | `none`: Input text<br>`md.sys.color.on-surface-variant`: Supporting text |
| header/content/supporting-text | typography | Configuration | `none`: Input text<br>`md.sys.typescale.body-large`: Supporting text |
| header/content/input-text | width | Configuration | `74`: Input text<br>`none`: Supporting text |
| header/content/input-text | height | Configuration | `24`: Input text<br>`none`: Supporting text |
| header/content/input-text | layout.padding | Configuration | `10 0 10 0`: Input text<br>`none`: Supporting text |
| header/content/input-text | layout.gap | Configuration | `1`: Input text<br>`none`: Supporting text |
| header/content/input-text/input-text | fill | Configuration | `md.sys.color.on-surface`: Input text<br>`none`: Supporting text |
| header/content/input-text/input-text | typography | Configuration | `md.sys.typescale.body-large`: Input text<br>`none`: Supporting text |
| header/content/input-text/caret | width | Configuration | `0`: Input text<br>`none`: Supporting text |
| header/content/input-text/caret | height | Configuration | `16`: Input text<br>`none`: Supporting text |
| header/content/input-text/caret | stroke | Configuration | `md.sys.color.primary`: Input text<br>`none`: Supporting text |
| header/content/input-text/caret | stroke.width | Configuration | `1`: Input text<br>`none`: Supporting text |
| header/trailing-icon-button | width | Configuration | `48`: Input text<br>`none`: Supporting text |
| header/trailing-icon-button | height | Configuration | `48`: Input text<br>`none`: Supporting text |
| header/trailing-icon-button | layout.padding | Configuration | `0 0 0 0`: Input text<br>`none`: Supporting text |
| header/trailing-icon-button | layout.gap | Configuration | `0`: Input text<br>`none`: Supporting text |
| Divider | width |  | `360` |
| Divider | height |  | `1` |
| list/List item 1 | minHeight |  | `72` |
| list/List item 2 | minHeight |  | `72` |
| list/List item 3 | minHeight |  | `72` |
| list/List item 4 | minHeight |  | `72` |
| list/List item 5 | minHeight |  | `72` |


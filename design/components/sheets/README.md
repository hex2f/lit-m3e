# Sheets

Figma page: [Sheets](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14170) · 4 components · 10 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Side Sheet](#side-sheet) | current | 4 | [spec](specs/side-sheet.spec.json) | [tokens](tokens/side-sheet.tokens.json) |
| [Bottom sheet](#bottom-sheet) | current | 2 | [spec](specs/bottom-sheet.spec.json) | [tokens](tokens/bottom-sheet.tokens.json) |
| [Building Blocks/Side sheets/Content](#building-blocks-side-sheets-content) | current building block | 2 | [spec](specs/building-blocks-side-sheets-content.spec.json) | [tokens](tokens/building-blocks-side-sheets-content.tokens.json) |
| [Building Blocks/Bottom sheets/Content](#building-blocks-bottom-sheets-content) | current building block | 2 | [spec](specs/building-blocks-bottom-sheets-content.spec.json) | [tokens](tokens/building-blocks-bottom-sheets-content.tokens.json) |

<a id="side-sheet"></a>

## Side Sheet

Side sheets are surfaces containing supplementary content or actions to support tasks as part of a flow. They are typically anchored on the right edge of larger screens for tablets and desktops. 

There are two types of side sheets: standard and modal.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53198-27851) · [Guidelines](https://m3.material.io/components/side-sheets/overview)

![Side Sheet](renders/side-sheet.png)

[Dark, redrawn](renders/side-sheet.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show actions | boolean | true |  |
| Headline text | text | Title |  |
| Content | slot |  |  |
| Type | variant | Standard | Standard, Modal |
| Show back | variant | False | False, True |

### Anatomy

Default variant (Type=Standard, Show back=False), sizes are width × height.

```text
Side Sheet 320×700 [column, padding 0 0 20 0, gap 0]
  Header 320×76 [row, padding 12 12 16 24, gap 0]
    Content 236×40 [row, padding 12 0 0 0, gap 0]
      Headline text 236×28 "Title"
    Close affordance 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  Content 320×543 [column, padding 0 0 0 0, gap 0]
    Content 320×543 → Building Blocks/Side sheets/Content
  Actions 320×61 [column, padding 0 0 0 0, gap 0]
    Horizontal divider 320×1 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0]
    Buttons 320×60 [row, padding 12 24 0 24, gap 8]
      Primary button 63×48 → Button [row, padding 0 0 0 0, gap 0]
      Secondary button 76×48 → Button - outline [row, padding 0 0 0 0, gap 0]
  Vertical divider 1×701 → Vertical/Full-width [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `320` |
| root | height |  | `700` |
| root | layout.padding |  | `0 0 20 0` |
| root | maxWidth |  | `400` |
| root | shape | Type | `16`: Modal<br>`none`: Standard |
| root | fill | Type | `md.sys.color.surface-container-low`: Modal<br>`md.sys.color.surface`: Standard |
| Header | layout.padding | Show back | `12 12 16 24`: False<br>`12 12 16 4`: True |
| Header/Back affordance | width | Show back | `none`: False<br>`48`: True |
| Header/Back affordance | height | Show back | `none`: False<br>`48`: True |
| Header/Back affordance | layout.padding | Show back | `none`: False<br>`0 0 0 0`: True |
| Header/Back affordance | layout.gap | Show back | `none`: False<br>`0`: True |
| Header/Content | width | Show back | `236`: False<br>`208`: True |
| Header/Content | layout.padding |  | `12 0 0 0` |
| Header/Content/Headline text | fill |  | `md.sys.color.on-surface-variant` |
| Header/Content/Headline text | typography |  | `md.sys.typescale.title-large` |
| Actions/Horizontal divider | width |  | `320` |
| Actions/Horizontal divider | height |  | `1` |
| Actions/Buttons | layout.padding |  | `12 24 0 24` |
| Actions/Buttons | layout.gap |  | `8` |
| Vertical divider | width | Type | `none`: Modal<br>`1`: Standard |
| Vertical divider | height | Type | `none`: Modal<br>`701`: Standard |
| Vertical divider | layout.padding | Type | `none`: Modal<br>`0 0 0 0`: Standard |
| Vertical divider | layout.gap | Type | `none`: Modal<br>`0`: Standard |


<a id="bottom-sheet"></a>

## Bottom sheet

Bottom sheets are surfaces containing supplementary content, anchored to the bottom of the screen.


🛠 Additional options
Drag handle - can be toggled to hide or show

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51827-5859) · [Guidelines](https://m3.material.io/components/bottom-sheets/overview)

![Bottom sheet](renders/bottom-sheet.png)

[Dark, redrawn](renders/bottom-sheet.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show drag handle | boolean | true |  |
| Content | slot |  |  |
| Modal | variant | False | False, True |

### Anatomy

Default variant (Modal=False), sizes are width × height.

```text
Bottom sheet 412×480 [column, padding 0 0 0 0, gap 0]
  Bottom Sheet 412×480 [column, padding 0 0 0 0, gap 0]
    Header 412×36 [column, padding 16 16 16 16, gap 12]
      Drag handle 32×4
    Content 412×444 [column, padding 0 0 0 0, gap 0]
      Content 412×444 → Building Blocks/Bottom sheets/Content
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `480` |
| Bottom Sheet | shape |  | `28 28 0 0` |
| Bottom Sheet | fill |  | `md.sys.color.surface-container-low` |
| Bottom Sheet | elevation | Modal | `none`: True<br>`md.sys.elevation.level3`: False |
| Bottom Sheet/Header | layout.padding |  | `16 16 16 16` |
| Bottom Sheet/Header | layout.gap |  | `12` |
| Bottom Sheet/Header/Drag handle | width |  | `32` |
| Bottom Sheet/Header/Drag handle | height |  | `4` |
| Bottom Sheet/Header/Drag handle | shape |  | `full (100)` |
| Bottom Sheet/Header/Drag handle | fill |  | `md.sys.color.outline` |
| Scrim | width | Modal | `492`: True<br>`none`: False |
| Scrim | height | Modal | `794`: True<br>`none`: False |
| Scrim | opacity | Modal | `0.32`: True<br>`none`: False |
| Scrim | fill | Modal | `md.sys.color.scrim`: True<br>`none`: False |


<a id="building-blocks-side-sheets-content"></a>

## Building Blocks/Side sheets/Content

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=57314-35886)

![Building Blocks/Side sheets/Content](renders/building-blocks-side-sheets-content.png)

[Dark, redrawn](renders/building-blocks-side-sheets-content.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Slot swap | instance_swap | Shared Building Blocks/Slot-component |  |
| Layout | variant | Empty | Empty, Slot |

### Anatomy

Default variant (Layout=Empty), sizes are width × height.

```text
Building Blocks/Side sheets/Content 320×543
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `320` |
| root | height |  | `543` |
| root | layout.padding | Layout | `0 0 0 0`: Slot<br>`none`: Empty |
| root | layout.gap | Layout | `0`: Slot<br>`none`: Empty |
| Slot-component | width | Layout | `320`: Slot<br>`none`: Empty |
| Slot-component | height | Layout | `543`: Slot<br>`none`: Empty |
| Slot-component | layout.padding | Layout | `24 24 24 24`: Slot<br>`none`: Empty |
| Slot-component | layout.gap | Layout | `0`: Slot<br>`none`: Empty |
| Slot-component | fill | Layout | `md.sys.color.primary-container`: Slot<br>`none`: Empty |
| Slot-component | stroke | Layout | `md.sys.color.primary`: Slot<br>`none`: Empty |
| Slot-component | stroke.width | Layout | `2`: Slot<br>`none`: Empty |


<a id="building-blocks-bottom-sheets-content"></a>

## Building Blocks/Bottom sheets/Content

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=57314-35893)

![Building Blocks/Bottom sheets/Content](renders/building-blocks-bottom-sheets-content.png)

[Dark, redrawn](renders/building-blocks-bottom-sheets-content.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Slot swap | instance_swap | Shared Building Blocks/Slot-component |  |
| Layout | variant | Empty | Empty, Slot |

### Anatomy

Default variant (Layout=Empty), sizes are width × height.

```text
Building Blocks/Bottom sheets/Content 320×444
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `320` |
| root | height |  | `444` |
| root | layout.padding | Layout | `none`: Empty<br>`0 0 0 0`: Slot |
| root | layout.gap | Layout | `none`: Empty<br>`0`: Slot |
| Slot-component | width | Layout | `none`: Empty<br>`320`: Slot |
| Slot-component | height | Layout | `none`: Empty<br>`444`: Slot |
| Slot-component | layout.padding | Layout | `none`: Empty<br>`16 16 16 16`: Slot |
| Slot-component | layout.gap | Layout | `none`: Empty<br>`0`: Slot |
| Slot-component | fill | Layout | `none`: Empty<br>`md.sys.color.primary-container`: Slot |
| Slot-component | stroke | Layout | `none`: Empty<br>`md.sys.color.primary`: Slot |
| Slot-component | stroke.width | Layout | `none`: Empty<br>`2`: Slot |


# Lists

Figma page: [Lists](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14249) · 23 components · 742 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [List](#list) | current | 12 | [spec](specs/list.spec.json) | [tokens](tokens/list.tokens.json) |
| [List item](#list-item) | current | 24 | [spec](specs/list-item.spec.json) | [tokens](tokens/list-item.tokens.json) |
| [List item - Accordion ](#list-item-accordion) | current | 2 | [spec](specs/list-item-accordion.spec.json) | [tokens](tokens/list-item-accordion.tokens.json) |
| [List Item - Swipe](#list-item-swipe) | current | 4 | [spec](specs/list-item-swipe.spec.json) | [tokens](tokens/list-item-swipe.tokens.json) |
| [List item/List Item: -4 Density (baseline)](#list-item-list-item-4-density-baseline) | baseline (superseded) | 197 | [spec](specs/list-item-list-item-4-density-baseline.spec.json) | [tokens](tokens/list-item-list-item-4-density-baseline.tokens.json) |
| [List item/List Item: -2 Density (baseline)](#list-item-list-item-2-density-baseline) | baseline (superseded) | 217 | [spec](specs/list-item-list-item-2-density-baseline.spec.json) | [tokens](tokens/list-item-list-item-2-density-baseline.tokens.json) |
| [List item/List Item: 0 Density (baseline)](#list-item-list-item-0-density-baseline) | baseline (superseded) | 238 | [spec](specs/list-item-list-item-0-density-baseline.spec.json) | [tokens](tokens/list-item-list-item-0-density-baseline.tokens.json) |
| [List: -4 Density (baseline)](#list-4-density-baseline) | baseline (superseded) | 1 | [spec](specs/list-4-density-baseline.spec.json) | [tokens](tokens/list-4-density-baseline.tokens.json) |
| [List: -2 Density (baseline)](#list-2-density-baseline) | baseline (superseded) | 1 | [spec](specs/list-2-density-baseline.spec.json) | [tokens](tokens/list-2-density-baseline.tokens.json) |
| [List (baseline)](#list-baseline) | baseline (superseded) | 1 | [spec](specs/list-baseline.spec.json) | [tokens](tokens/list-baseline.tokens.json) |
| [Building blocks/Leading element](#building-blocks-leading-element) | current building block | 10 | [spec](specs/building-blocks-leading-element.spec.json) | [tokens](tokens/building-blocks-leading-element.tokens.json) |
| [Building blocks/Trailing element](#building-blocks-trailing-element) | current building block | 8 | [spec](specs/building-blocks-trailing-element.spec.json) | [tokens](tokens/building-blocks-trailing-element.tokens.json) |
| [Building blocks/Content](#building-blocks-content) | current building block | 2 | [spec](specs/building-blocks-content.spec.json) | [tokens](tokens/building-blocks-content.tokens.json) |
| [Building blocks/Reveal element](#building-blocks-reveal-element) | current building block | 9 | [spec](specs/building-blocks-reveal-element.spec.json) | [tokens](tokens/building-blocks-reveal-element.tokens.json) |
| [Building blocks/List item/Accordion buttton](#building-blocks-list-item-accordion-buttton) | current building block | 8 | [spec](specs/building-blocks-list-item-accordion-buttton.spec.json) | [tokens](tokens/building-blocks-list-item-accordion-buttton.tokens.json) |
| [.Building Blocks/Monogram](#building-blocks-monogram) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-monogram.spec.json) | [tokens](tokens/building-blocks-monogram.tokens.json) |
| [Building Blocks/state-layer/2. hovered](#building-blocks-state-layer-2-hovered) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-state-layer-2-hovered.spec.json) | [tokens](tokens/building-blocks-state-layer-2-hovered.tokens.json) |
| [Building Blocks/state-layer/1. enabled](#building-blocks-state-layer-1-enabled) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-state-layer-1-enabled.spec.json) | [tokens](tokens/building-blocks-state-layer-1-enabled.tokens.json) |
| [Building Blocks/state-layer/3. focused](#building-blocks-state-layer-3-focused) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-state-layer-3-focused.spec.json) | [tokens](tokens/building-blocks-state-layer-3-focused.tokens.json) |
| [Building Blocks/state-layer/4. pressed](#building-blocks-state-layer-4-pressed) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-state-layer-4-pressed.spec.json) | [tokens](tokens/building-blocks-state-layer-4-pressed.tokens.json) |
| [Building Blocks/state-layer/5. dragged](#building-blocks-state-layer-5-dragged) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-state-layer-5-dragged.spec.json) | [tokens](tokens/building-blocks-state-layer-5-dragged.tokens.json) |
| [.Building Blocks/image-Thumbnail](#building-blocks-image-thumbnail) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-image-thumbnail.spec.json) | [tokens](tokens/building-blocks-image-thumbnail.tokens.json) |
| [.Building Blocks/video-Thumbnail](#building-blocks-video-thumbnail) | baseline (superseded) building block | 1 | [spec](specs/building-blocks-video-thumbnail.spec.json) | [tokens](tokens/building-blocks-video-thumbnail.tokens.json) |

<a id="list"></a>

## List

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59106-13028)

![List](renders/list.png)

[Dark, redrawn](renders/list.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show divider | boolean | false |  |
| Type | variant | Standard | Standard, Segmented (filled), Expandable, Draggable, Swipable - standard, Swipable - segmented |
| Multi-line | variant | False | False, True |

### Anatomy

Default variant (Type=Standard, Multi-line=False), sizes are width × height.

```text
List 280×312 [column, padding 0 0 0 0, gap 0]
  List item 01 280×52 → List item [column, padding 0 0 0 0, gap 0]
  Divider 01 280×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0] (hidden)
  List item 02 280×52 → List item [column, padding 0 0 0 0, gap 0]
  Divider 02 280×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0] (hidden)
  List item 03 280×52 → List item [column, padding 0 0 0 0, gap 0]
  Divider 03 280×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0] (hidden)
  List item 04 280×52 → List item [column, padding 0 0 0 0, gap 0]
  Divider 04 280×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0] (hidden)
  List item 05 280×52 → List item [column, padding 0 0 0 0, gap 0]
  Divider 05 280×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0] (hidden)
  List item 06 280×52 → List item [column, padding 0 0 0 0, gap 0]
  Divider 06 280×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0] (hidden)
  List item 07 280×84 → List item [column, padding 0 0 0 0, gap 0] (hidden)
  Divider 07 280×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0] (hidden)
  List item 08 280×84 → List item [column, padding 0 0 0 0, gap 0] (hidden)
  Divider 08 280×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0] (hidden)
  List item 09 280×48 → List item [column, padding 0 0 0 0, gap 0] (hidden)
  Divider 09 280×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0] (hidden)
  List item 10 280×84 → List item [column, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `280` |
| root | height | Type × Multi-line | `312`: Standard \| False; Draggable \| False; Swipable - standard \| False<br>`384`: Standard \| True; Swipable - standard \| True<br>`394`: Segmented (filled) \| True; Expandable \| True; Swipable - segmented \| True<br>`322`: Expandable \| False; Swipable - segmented \| False; Segmented (filled) \| False<br>`396`: Draggable \| True |
| root | layout.gap | Type | `0`: Standard; Draggable; Swipable - standard<br>`2`: Segmented (filled); Expandable; Swipable - segmented |
| root | shape | Type | `none`: Standard; Draggable; Swipable - standard<br>`md.sys.shape.corner.large (16)`: Segmented (filled); Expandable; Swipable - segmented |
| List item 01 | height | Multi-line | `52`: False<br>`64`: True |
| List item 01 | layout.gap | Type | `0`: Standard; Segmented (filled); Draggable<br>`10`: Expandable<br>`2`: Swipable - standard; Swipable - segmented |
| List item 01 | minHeight | Type | `48`: Standard; Segmented (filled); Draggable<br>`none`: Expandable; Swipable - standard; Swipable - segmented |
| List item 01 | shape | Type | `md.sys.shape.corner.extra-small (4)`: Standard; Segmented (filled); Draggable<br>`none`: Expandable; Swipable - standard; Swipable - segmented |
| List item 01 | fill | Type | `none`: Standard; Expandable; Draggable; Swipable - standard; Swipable - segmented<br>`md.sys.color.surface`: Segmented (filled) |
| Divider 01 | width | Type | `280`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 01 | height | Type | `1`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 01 | layout.padding | Type | `0 16 0 16`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 01 | layout.gap | Type | `0`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| List item 02 | height | Multi-line | `52`: False<br>`64`: True |
| List item 02 | layout.gap | Type | `0`: Standard; Segmented (filled); Expandable; Draggable<br>`2`: Swipable - standard; Swipable - segmented |
| List item 02 | minHeight | Type | `48`: Standard; Segmented (filled); Expandable; Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 02 | shape | Type | `md.sys.shape.corner.extra-small (4)`: Standard; Segmented (filled); Expandable; Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 02 | fill | Type | `none`: Standard; Draggable; Swipable - standard; Swipable - segmented<br>`md.sys.color.surface`: Segmented (filled); Expandable |
| Divider 02 | width | Type | `280`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 02 | height | Type | `1`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 02 | layout.padding | Type | `0 16 0 16`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 02 | layout.gap | Type | `0`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| List item 03 | height | Type × Multi-line | `52`: Standard \| False; Expandable \| False; Draggable \| False; Swipable - standard \| False; Swipable - segmented \| False; Segmented (filled) \| False<br>`64`: Standard \| True; Segmented (filled) \| True; Expandable \| True; Swipable - standard \| True; Swipable - segmented \| True<br>`76`: Draggable \| True |
| List item 03 | layout.gap | Type | `0`: Standard; Segmented (filled); Expandable; Draggable<br>`2`: Swipable - standard; Swipable - segmented |
| List item 03 | minHeight | Type | `48`: Standard; Segmented (filled); Expandable; Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 03 | shape | Type | `md.sys.shape.corner.extra-small (4)`: Standard; Segmented (filled); Expandable<br>`md.sys.shape.corner.large (16)`: Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 03 | fill | Type | `none`: Standard; Swipable - standard; Swipable - segmented<br>`md.sys.color.surface`: Segmented (filled); Expandable<br>`md.sys.color.surface-container`: Draggable |
| Divider 03 | width | Type | `280`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 03 | height | Type | `1`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 03 | layout.padding | Type | `0 16 0 16`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 03 | layout.gap | Type | `0`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| List item 04 | height | Multi-line | `52`: False<br>`64`: True |
| List item 04 | layout.gap | Type | `0`: Standard; Segmented (filled); Expandable; Draggable<br>`2`: Swipable - standard; Swipable - segmented |
| List item 04 | minHeight | Type | `48`: Standard; Segmented (filled); Expandable; Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 04 | shape | Type | `md.sys.shape.corner.extra-small (4)`: Standard; Segmented (filled); Expandable; Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 04 | fill | Type | `none`: Standard; Draggable; Swipable - standard; Swipable - segmented<br>`md.sys.color.surface`: Segmented (filled); Expandable |
| Divider 04 | width | Type | `280`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 04 | height | Type | `1`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 04 | layout.padding | Type | `0 16 0 16`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 04 | layout.gap | Type | `0`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| List item 05 | height | Multi-line | `52`: False<br>`64`: True |
| List item 05 | layout.gap | Type | `0`: Standard; Segmented (filled); Expandable; Draggable<br>`2`: Swipable - standard; Swipable - segmented |
| List item 05 | minHeight | Type | `48`: Standard; Segmented (filled); Expandable; Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 05 | shape | Type | `md.sys.shape.corner.extra-small (4)`: Standard; Segmented (filled); Expandable; Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 05 | fill | Type | `none`: Standard; Draggable; Swipable - standard; Swipable - segmented<br>`md.sys.color.surface`: Segmented (filled); Expandable |
| Divider 05 | width | Type | `280`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 05 | height | Type | `1`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 05 | layout.padding | Type | `0 16 0 16`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| Divider 05 | layout.gap | Type | `0`: Standard; Draggable; Swipable - standard<br>`none`: Segmented (filled); Expandable; Swipable - segmented |
| List item 06 | height | Multi-line | `52`: False<br>`64`: True |
| List item 06 | layout.gap | Type | `0`: Standard; Segmented (filled); Expandable; Draggable<br>`2`: Swipable - standard; Swipable - segmented |
| List item 06 | minHeight | Type | `48`: Standard; Segmented (filled); Expandable; Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 06 | shape | Type | `md.sys.shape.corner.extra-small (4)`: Standard; Segmented (filled); Expandable; Draggable<br>`none`: Swipable - standard; Swipable - segmented |
| List item 06 | fill | Type | `none`: Standard; Draggable; Swipable - standard; Swipable - segmented<br>`md.sys.color.surface`: Segmented (filled); Expandable |
| Divider 06 | width | Type | `280`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| Divider 06 | height | Type | `1`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| Divider 06 | layout.padding | Type | `0 16 0 16`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| Divider 06 | layout.gap | Type | `0`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| List item 07 | width | Type | `280`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 07 | height | Type × Multi-line | `84`: Standard \| False; Standard \| True<br>`64`: Segmented (filled) \| True; Expandable \| True<br>`80`: Expandable \| False<br>`none`: Draggable \| False; Draggable \| True; Swipable - standard \| False; Swipable - standard \| True; Swipable - segmented \| False; Swipable - segmented \| True<br>`52`: Segmented (filled) \| False |
| List item 07 | layout.padding | Type | `0 0 0 0`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 07 | layout.gap | Type | `0`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 07 | minHeight | Type | `48`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 07 | shape | Type | `md.sys.shape.corner.extra-small (4)`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 07 | fill | Type | `none`: Standard; Draggable; Swipable - standard; Swipable - segmented<br>`md.sys.color.surface`: Segmented (filled); Expandable |
| Divider 07 | width | Type | `280`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| Divider 07 | height | Type | `1`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| Divider 07 | layout.padding | Type | `0 16 0 16`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| Divider 07 | layout.gap | Type | `0`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| List item 08 | width | Type | `280`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 08 | height | Type × Multi-line | `84`: Standard \| False; Standard \| True<br>`64`: Segmented (filled) \| True; Expandable \| True<br>`80`: Expandable \| False<br>`none`: Draggable \| False; Draggable \| True; Swipable - standard \| False; Swipable - standard \| True; Swipable - segmented \| False; Swipable - segmented \| True<br>`52`: Segmented (filled) \| False |
| List item 08 | layout.padding | Type | `0 0 0 0`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 08 | layout.gap | Type | `0`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 08 | minHeight | Type | `48`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 08 | shape | Type | `md.sys.shape.corner.extra-small (4)`: Standard; Segmented (filled); Expandable<br>`none`: Draggable; Swipable - standard; Swipable - segmented |
| List item 08 | fill | Type | `none`: Standard; Draggable; Swipable - standard; Swipable - segmented<br>`md.sys.color.surface`: Segmented (filled); Expandable |
| Divider 08 | width | Type | `280`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| Divider 08 | height | Type | `1`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| Divider 08 | layout.padding | Type | `0 16 0 16`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |
| Divider 08 | layout.gap | Type | `0`: Standard<br>`none`: Segmented (filled); Expandable; Draggable; Swipable - standard; Swipable - segmented |

18 more rows in [tokens/list.tokens.json](tokens/list.tokens.json).


<a id="list-item"></a>

## List item

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59106-13183)

![List item](renders/list-item.png)

[Dark, redrawn](renders/list-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show trailing element | boolean | true |  |
| Show leading element | boolean | true |  |
| Show focus indicator | boolean | false |  |
| Content | slot |  |  |
| Alignment | variant | Middle-aligned | Middle-aligned, Top-aligned |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Dragged, Disabled |
| Selected | variant | False | False, True |

### Anatomy

Default variant (Alignment=Middle-aligned, State=Enabled, Selected=False), sizes are width × height.

```text
List item 280×80 [column, padding 0 0 0 0, gap 0]
  State layer 280×80 [row, padding 10 16 10 16, gap 12]
    Leading element 20×28 → Building blocks/Leading element [row, padding 0 0 0 0, gap 8]
    Content 155×60 [column, padding 0 0 0 0, gap 0]
      Content 155×60 → Building blocks/Content [column, padding 0 0 0 0, gap 0]
    Trailing element 49×28 → Building blocks/Trailing element [row, padding 0 0 0 0, gap 8]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `280` |
| root | height | Alignment × State | `80`: Middle-aligned \| Enabled; Middle-aligned \| Disabled; Middle-aligned \| Hovered; Middle-aligned \| Focused; Middle-aligned \| Pressed<br>`100`: Top-aligned \| Enabled; Top-aligned \| Disabled; Top-aligned \| Hovered; Top-aligned \| Focused; Top-aligned \| Pressed<br>`76`: Middle-aligned \| Dragged<br>`96`: Top-aligned \| Dragged |
| root | minHeight |  | `48` |
| root | shape | Alignment × State × Selected | `md.sys.shape.corner.extra-small (4)`: Middle-aligned \| Enabled \| False; Middle-aligned \| Disabled \| False; Top-aligned \| Enabled \| False; Top-aligned \| Disabled \| False; Top-aligned \| Hovered \| False<br>`md.sys.shape.corner.large (16)`: 17 combinations<br>`4`: Middle-aligned \| Hovered \| False<br>`16`: Top-aligned \| Pressed \| True |
| root | fill | Alignment × State × Selected | `none`: 11 combinations<br>`md.sys.color.secondary-container`: 8 combinations<br>`md.sys.color.on-surface@10%`: Top-aligned \| Disabled \| True<br>`md.sys.color.surface-container`: Middle-aligned \| Dragged \| False; Top-aligned \| Dragged \| False; Middle-aligned \| Dragged \| True; Top-aligned \| Dragged \| True |
| List item | width | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`280`: Dragged |
| List item | height | Alignment × State | `none`: 10 combinations<br>`80`: Middle-aligned \| Dragged<br>`100`: Top-aligned \| Dragged |
| List item | layout.padding | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`0 0 0 0`: Dragged |
| List item | layout.gap | Alignment × State × Selected | `none`: 20 combinations<br>`0`: Middle-aligned \| Dragged \| False; Top-aligned \| Dragged \| False; Top-aligned \| Dragged \| True<br>`10`: Middle-aligned \| Dragged \| True |
| List item | shape | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`16`: Dragged |
| List item | fill | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`md.sys.color.tertiary-container`: Dragged |
| List item | elevation | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`md.sys.elevation.level5`: Dragged |
| List item/State layer | width | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`280`: Dragged |
| List item/State layer | height | Alignment × State | `none`: 10 combinations<br>`80`: Middle-aligned \| Dragged<br>`100`: Top-aligned \| Dragged |
| List item/State layer | layout.padding | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`10 16 10 16`: Dragged |
| List item/State layer | layout.gap | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`12`: Dragged |
| List item/State layer | shape | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`md.sys.shape.corner.large (16)`: Dragged |
| List item/State layer | fill | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`md.sys.color.on-tertiary-container@16%`: Dragged |
| List item/State layer/Leading element | width | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`20`: Dragged |
| List item/State layer/Leading element | height | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`28`: Dragged |
| List item/State layer/Leading element | layout.padding | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`0 0 0 0`: Dragged |
| List item/State layer/Leading element | layout.gap | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`8`: Dragged |
| List item/State layer/Leading element | minHeight | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`28`: Dragged |
| List item/State layer/Content | width | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`155`: Dragged |
| List item/State layer/Content | height | Alignment × State | `none`: 10 combinations<br>`60`: Middle-aligned \| Dragged<br>`80`: Top-aligned \| Dragged |
| List item/State layer/Content | layout.padding | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`0 0 0 0`: Dragged |
| List item/State layer/Content | layout.gap | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`0`: Dragged |
| List item/State layer/Content/Content | width | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`155`: Dragged |
| List item/State layer/Content/Content | height | Alignment × State | `none`: 10 combinations<br>`60`: Middle-aligned \| Dragged<br>`80`: Top-aligned \| Dragged |
| List item/State layer/Content/Content | layout.padding | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`0 0 0 0`: Dragged |
| List item/State layer/Content/Content | layout.gap | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`0`: Dragged |
| List item/State layer/Content/Content | minHeight | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`32`: Dragged |
| List item/State layer/Trailing element | width | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`49`: Dragged |
| List item/State layer/Trailing element | height | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`28`: Dragged |
| List item/State layer/Trailing element | layout.padding | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`0 0 0 0`: Dragged |
| List item/State layer/Trailing element | layout.gap | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`8`: Dragged |
| List item/State layer/Trailing element | minHeight | State | `none`: Enabled; Disabled; Hovered; Focused; Pressed<br>`28`: Dragged |
| State layer | width | State | `280`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer | height | Alignment × State | `80`: Middle-aligned \| Enabled; Middle-aligned \| Disabled; Middle-aligned \| Hovered; Middle-aligned \| Focused; Middle-aligned \| Pressed<br>`100`: Top-aligned \| Enabled; Top-aligned \| Disabled; Top-aligned \| Hovered; Top-aligned \| Focused; Top-aligned \| Pressed<br>`none`: Middle-aligned \| Dragged; Top-aligned \| Dragged |
| State layer | layout.padding | State | `10 16 10 16`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer | layout.gap | State | `12`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer | shape | Alignment × State × Selected | `md.sys.shape.corner.medium (12)`: Middle-aligned \| Enabled \| False; Middle-aligned \| Disabled \| False; Middle-aligned \| Hovered \| False<br>`12`: 7 combinations<br>`md.sys.shape.corner.large (16)`: 8 combinations<br>`16`: Middle-aligned \| Focused \| False; Middle-aligned \| Pressed \| False<br>`none`: Middle-aligned \| Dragged \| False; Top-aligned \| Dragged \| False; Middle-aligned \| Dragged \| True; Top-aligned \| Dragged \| True |
| State layer | fill | Alignment × State × Selected | `none`: 11 combinations<br>`md.sys.color.on-surface@10%`: Middle-aligned \| Disabled \| True; Middle-aligned \| Focused \| False; Top-aligned \| Focused \| False<br>`md.sys.color.on-surface@8%`: Middle-aligned \| Hovered \| False; Top-aligned \| Hovered \| False; Middle-aligned \| Pressed \| False; Top-aligned \| Pressed \| False<br>`md.sys.color.on-secondary-container@8%`: Middle-aligned \| Hovered \| True; Top-aligned \| Hovered \| True; Middle-aligned \| Pressed \| True; Top-aligned \| Pressed \| True<br>`md.sys.color.on-secondary-container@10%`: Middle-aligned \| Focused \| True; Top-aligned \| Focused \| True |
| State layer/Leading element | width | State | `20`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Leading element | height | State | `28`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Leading element | layout.padding | State | `0 0 0 0`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Leading element | layout.gap | State | `8`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Leading element | minHeight | State | `28`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Leading element | opacity | State | `none`: Enabled; Hovered; Focused; Pressed; Dragged<br>`0.38`: Disabled |
| State layer/Content | width | State | `155`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Content | height | Alignment × State | `60`: Middle-aligned \| Enabled; Middle-aligned \| Disabled; Middle-aligned \| Hovered; Middle-aligned \| Focused; Middle-aligned \| Pressed<br>`80`: Top-aligned \| Enabled; Top-aligned \| Disabled; Top-aligned \| Hovered; Top-aligned \| Focused; Top-aligned \| Pressed<br>`none`: Middle-aligned \| Dragged; Top-aligned \| Dragged |
| State layer/Content | layout.padding | State | `0 0 0 0`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Content | layout.gap | State | `0`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Content/Content | width | State | `155`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Content/Content | height | Alignment × State | `60`: Middle-aligned \| Enabled; Middle-aligned \| Disabled; Middle-aligned \| Hovered; Middle-aligned \| Focused; Middle-aligned \| Pressed<br>`80`: Top-aligned \| Enabled; Top-aligned \| Disabled; Top-aligned \| Hovered; Top-aligned \| Focused; Top-aligned \| Pressed<br>`none`: Middle-aligned \| Dragged; Top-aligned \| Dragged |
| State layer/Content/Content | layout.padding | State | `0 0 0 0`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Content/Content | layout.gap | State | `0`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Content/Content | minHeight | State | `32`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Content/Content | opacity | State | `none`: Enabled; Hovered; Focused; Pressed; Dragged<br>`0.38`: Disabled |
| State layer/Trailing element | width | State | `49`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Trailing element | height | State | `28`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Trailing element | layout.padding | State | `0 0 0 0`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Trailing element | layout.gap | State | `8`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Trailing element | minHeight | State | `28`: Enabled; Disabled; Hovered; Focused; Pressed<br>`none`: Dragged |
| State layer/Trailing element | opacity | State | `none`: Enabled; Hovered; Focused; Pressed; Dragged<br>`0.38`: Disabled |
| State layer/Ripple | width | State | `none`: Enabled; Disabled; Hovered; Focused; Dragged<br>`240`: Pressed |
| State layer/Ripple | height | State | `none`: Enabled; Disabled; Hovered; Focused; Dragged<br>`57`: Pressed |
| State layer/Ripple | fill | State × Selected | `none`: 10 combinations<br>`md.sys.color.on-surface@10%`: Pressed \| False<br>`md.sys.color.on-secondary-container@10%`: Pressed \| True |
| Focus indicator | width | State | `none`: Enabled; Disabled; Hovered; Pressed; Dragged<br>`274`: Focused |
| Focus indicator | height | Alignment × State | `none`: 10 combinations<br>`74`: Middle-aligned \| Focused<br>`94`: Top-aligned \| Focused |
| Focus indicator | shape | State | `none`: Enabled; Disabled; Hovered; Pressed; Dragged<br>`13`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Disabled; Hovered; Pressed; Dragged<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Disabled; Hovered; Pressed; Dragged<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | ease-in-and-out |
| on hover | State: Enabled → Hovered | instant |  |
| on press | State: Hovered → Pressed | 200ms | ease-in-and-out |
| mouse leave | State: Pressed → Enabled | 200ms | ease-out |
| mouse leave | State: Pressed → Enabled | 200ms | ease-in-and-out |

<a id="list-item-accordion"></a>

## List item - Accordion 

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59106-13316)

![List item - Accordion ](renders/list-item-accordion.png)

[Dark, redrawn](renders/list-item-accordion.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Accordion | variant | Collapsed | Collapsed, Expanded |

### Anatomy

Default variant (Accordion=Collapsed), sizes are width × height.

```text
List item - Accordion  280×52 [column, padding 0 0 0 0, gap 10]
  List item 280×52 → List item [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `280` |
| root | height |  | `52` |
| root | layout.gap |  | `10` |
| List item | shape |  | `md.sys.shape.corner.extra-small (4)` |


<a id="list-item-swipe"></a>

## List Item - Swipe

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59106-13321)

![List Item - Swipe](renders/list-item-swipe.png)

[Dark, redrawn](renders/list-item-swipe.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Swipe state | variant | Default | Default, Initiate reveal, Swipe Action, Revealed |

### Anatomy

Default variant (Swipe state=Default), sizes are width × height.

```text
List Item - Swipe 280×52 [row, padding 0 0 0 0, gap 2]
  List item 280×52 → List item [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `280` |
| root | height |  | `52` |
| root | layout.gap |  | `2` |
| List item | minHeight |  | `48` |
| List item | shape |  | `md.sys.shape.corner.extra-small (4)` |
| List item | fill |  | `md.sys.color.surface` |
| Reveal element | width | Swipe state | `none`: Default<br>`28`: Initiate reveal<br>`148`: Revealed<br>`140`: Swipe Action |
| Reveal element | height | Swipe state | `none`: Default<br>`52`: Initiate reveal; Revealed; Swipe Action |
| Reveal element | layout.padding | Swipe state | `none`: Default<br>`0 0 0 0`: Initiate reveal; Revealed; Swipe Action |
| Reveal element | layout.gap | Swipe state | `none`: Default<br>`2`: Initiate reveal; Revealed; Swipe Action |


<a id="list-item-list-item-4-density-baseline"></a>

## List item/List Item: -4 Density (baseline)

List items can contain primary and supplemental actions represented by text, a leading icon and/or a trailing icon

Density can be used in denser UIs where space is limited. Density is only applied to the height.

🛠 Additional options 
List item - can be edited by selecting an individual list item and  selecting states, leading icons, trailing icons, and dividers from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-68562) · [Guidelines](https://m3.material.io/components/lists/overview)

![List item/List Item: -4 Density (baseline)](renders/list-item-list-item-4-density-baseline.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/list-item-list-item-4-density-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| State-layer | instance_swap | Building Blocks/state-layer/1. enabled |  |
| Show trailing supporting text | boolean | false |  |
| Show divider | boolean | false |  |
| Show leading avatar | boolean | true |  |
| Show leading icon | boolean | true |  |
| Show image | boolean | true |  |
| Show video thumbnail | boolean | true |  |
| Show checkbox | boolean | true |  |
| Show radio button | boolean | true |  |
| Show switch | boolean | true |  |
| Swap divider type | instance_swap | Horizontal/Full-width |  |
| Overline | text | Overline |  |
| Headline | text | List item |  |
| Trailing supporting text | text | 100+ |  |
| Supporting text | text | Supporting line text lorem ipsum dolor sit amet, consectetur. |  |
| Condition | variant | 3 line+ | 1 line, 2 line, 3 line+ |
| Leading | variant | None | None, Monogram, Icon, Image, Video, Check Box, Radio Button, Switch |
| Trailing | variant | None | None, Check Box, Icon, Radio Button, Switch |
| Show overline | variant | False | False, True |
| Show supporting text | variant | True | False, True |

### Anatomy

Default variant (Condition=3 line+, Leading=None, Trailing=None, Show overline=False, Show supporting text=True), sizes are width × height.

```text
List item/List Item: -4 Density (baseline) 360×72 [column, padding 0 0 0 0, gap 0]
  state-layer overlay 360×72 → Building Blocks/state-layer/1. enabled
  state-layer 360×72 [row, padding 4 16 4 16, gap 16]
    Content 328×64 [column, padding 0 0 0 0, gap 0]
      Overline 320×16 "Overline" (hidden)
      Headline 328×24 "List item"
      Supporting text 328×40 "Supporting line text lorem ipsum dolor s"
    Trailing supporting text 27×16 "100+" (hidden)
  Divider 360×0 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height | Condition × Leading × Trailing × Show overline × Show supporting text | `56`: 42 combinations<br>`88`: 23 combinations<br>`72`: 100 combinations<br>`108`: 7 combinations<br>`128`: 3 line+ \| Video \| Switch \| True \| True<br>`40`: 16 combinations<br>`92`: 7 combinations<br>`112`: 3 line+ \| Video \| Switch \| False \| True |
| root | minHeight | Condition | `56`: 2 line<br>`72`: 3 line+<br>`40`: 1 line |
| root | fill |  | `md.sys.color.surface` |
| state-layer overlay | width |  | `360` |
| state-layer overlay | height | Condition × Leading × Trailing × Show overline × Show supporting text | `56`: 42 combinations<br>`88`: 23 combinations<br>`72`: 100 combinations<br>`108`: 7 combinations<br>`128`: 3 line+ \| Video \| Switch \| True \| True<br>`40`: 16 combinations<br>`92`: 7 combinations<br>`112`: 3 line+ \| Video \| Switch \| False \| True |
| state-layer | width |  | `360` |
| state-layer | height | Condition × Leading × Trailing × Show overline × Show supporting text | `56`: 42 combinations<br>`88`: 23 combinations<br>`72`: 100 combinations<br>`108`: 7 combinations<br>`128`: 3 line+ \| Video \| Switch \| True \| True<br>`40`: 16 combinations<br>`92`: 7 combinations<br>`112`: 3 line+ \| Video \| Switch \| False \| True |
| state-layer | layout.padding | Condition × Leading | `0 16 0 16`: 11 combinations<br>`4 16 4 16`: 10 combinations |
| state-layer | layout.gap |  | `16` |
| state-layer | minHeight | Condition × Leading × Trailing × Show supporting text | `none`: 134 combinations<br>`72`: 3 line+ \| None \| None \| False |
| state-layer/Leading element | width | Leading | `52`: Switch<br>`24`: Radio Button; Icon<br>`48`: Check Box<br>`114`: Video<br>`56`: Image<br>`40`: Monogram<br>`none`: None |
| state-layer/Leading element | height | Condition × Leading × Trailing × Show overline × Show supporting text | `32`: 9 combinations<br>`64`: 85 combinations<br>`24`: 32 combinations<br>`48`: 9 combinations<br>`56`: 9 combinations<br>`40`: 18 combinations<br>`none`: 35 combinations |
| state-layer/Leading element | layout.padding | Leading | `0 0 0 0`: 7 combinations<br>`none`: None |
| state-layer/Leading element | layout.gap | Leading | `10`: Switch<br>`0`: Radio Button; Check Box; Video; Image; Icon; Monogram<br>`none`: None |
| state-layer/Leading element/.Building Blocks-Monogram | width | Leading | `none`: 7 combinations<br>`40`: Monogram |
| state-layer/Leading element/.Building Blocks-Monogram | height | Leading | `none`: 7 combinations<br>`40`: Monogram |
| state-layer/Leading element/.Building Blocks-Monogram | shape | Leading | `none`: 7 combinations<br>`full (100)`: Monogram |
| state-layer/Leading element/.Building Blocks-Monogram | fill | Leading | `none`: 7 combinations<br>`md.sys.color.primary-container`: Monogram |
| state-layer/Leading element/person | width | Leading | `none`: 7 combinations<br>`24`: Icon |
| state-layer/Leading element/person | height | Leading | `none`: 7 combinations<br>`24`: Icon |
| state-layer/Leading element/person | icon.color | Leading | `none`: 7 combinations<br>`md.sys.color.on-surface-variant`: Icon |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | width | Leading | `none`: 7 combinations<br>`56`: Image |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | height | Leading | `none`: 7 combinations<br>`56`: Image |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | layout.padding | Leading | `none`: 7 combinations<br>`0 0 0 0`: Image |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | layout.gap | Leading | `none`: 7 combinations<br>`10`: Image |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | width | Leading | `none`: 7 combinations<br>`114`: Video |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | height | Leading | `none`: 7 combinations<br>`64`: Video |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | layout.padding | Leading | `none`: 7 combinations<br>`0 0 0 0`: Video |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | layout.gap | Leading | `none`: 7 combinations<br>`10`: Video |
| state-layer/Leading element/Checkboxes | width | Leading | `none`: 7 combinations<br>`48`: Check Box |
| state-layer/Leading element/Checkboxes | height | Leading | `none`: 7 combinations<br>`48`: Check Box |
| state-layer/Leading element/Checkboxes | layout.padding | Leading | `none`: 7 combinations<br>`4 4 4 4`: Check Box |
| state-layer/Leading element/Checkboxes | layout.gap | Leading | `none`: 7 combinations<br>`0`: Check Box |
| state-layer/Leading element/Radio buttons | width | Leading | `none`: 7 combinations<br>`24`: Radio Button |
| state-layer/Leading element/Radio buttons | height | Leading | `none`: 7 combinations<br>`24`: Radio Button |
| state-layer/Leading element/Radio buttons | layout.padding | Leading | `none`: 7 combinations<br>`0 0 0 0`: Radio Button |
| state-layer/Leading element/Radio buttons | layout.gap | Leading | `none`: 7 combinations<br>`0`: Radio Button |
| state-layer/Leading element/Switch | width | Leading | `52`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | height | Leading | `32`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | layout.padding | Leading | `2 8 2 8`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | layout.gap | Leading | `0`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | shape | Leading | `full (100)`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | fill | Leading | `md.sys.color.surface-container-highest`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | stroke | Leading | `md.sys.color.outline`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | stroke.width | Leading | `2`: Switch<br>`none`: 7 combinations |
| state-layer/Content | width | Condition × Leading × Trailing | 21 values, see tokens file |
| state-layer/Content | height | Condition × Leading × Trailing × Show overline × Show supporting text | 9 values, see tokens file |
| state-layer/Content/Overline | fill |  | `md.sys.color.on-surface-variant` |
| state-layer/Content/Overline | typography |  | `md.sys.typescale.label-medium` |
| state-layer/Content/Headline | fill |  | `md.sys.color.on-surface` |
| state-layer/Content/Headline | typography |  | `md.sys.typescale.body-large` |
| state-layer/Content/Supporting text | fill |  | `md.sys.color.on-surface-variant` |
| state-layer/Content/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| state-layer/Trailing supporting text | fill | Trailing | `none`: Icon; Radio Button; Switch; Check Box<br>`md.sys.color.on-surface-variant`: None |
| state-layer/Trailing supporting text | typography | Trailing | `none`: Icon; Radio Button; Switch; Check Box<br>`md.sys.typescale.label-small`: None |
| state-layer/Trailing element | width | Condition × Leading × Trailing | `24`: 33 combinations<br>`none`: 21 combinations<br>`52`: 12 combinations<br>`44`: 11 combinations<br>`48`: 1 line \| None \| Check Box |
| state-layer/Trailing element | height | Condition × Leading × Trailing × Show overline × Show supporting text | `24`: 66 combinations<br>`none`: 52 combinations<br>`32`: 24 combinations<br>`48`: 24 combinations<br>`64`: 31 combinations |
| state-layer/Trailing element | layout.padding | Trailing | `0 0 0 0`: Icon; Radio Button; Switch; Check Box<br>`none`: None |
| state-layer/Trailing element | layout.gap | Trailing | `10`: Icon; Radio Button; Switch; Check Box<br>`none`: None |
| state-layer/Trailing element/Trailing supporting text | fill | Condition × Leading × Trailing | `md.sys.color.on-surface-variant`: 53 combinations<br>`none`: 25 combinations |
| state-layer/Trailing element/Trailing supporting text | typography | Condition × Leading × Trailing | `md.sys.typescale.label-small`: 53 combinations<br>`none`: 25 combinations |
| state-layer/Trailing element/Checkboxes | width | Condition × Leading × Trailing | `none`: 66 combinations<br>`44`: 11 combinations<br>`48`: 1 line \| None \| Check Box |
| state-layer/Trailing element/Checkboxes | height | Trailing | `none`: Icon; None; Radio Button; Switch<br>`48`: Check Box |
| state-layer/Trailing element/Checkboxes | layout.padding | Condition × Leading × Trailing | `none`: 66 combinations<br>`4 4 4 0`: 11 combinations<br>`4 4 4 4`: 1 line \| None \| Check Box |
| state-layer/Trailing element/Checkboxes | layout.gap | Trailing | `none`: Icon; None; Radio Button; Switch<br>`0`: Check Box |
| state-layer/Trailing element/Switch | width | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`52`: Switch |
| state-layer/Trailing element/Switch | height | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`32`: Switch |
| state-layer/Trailing element/Switch | layout.padding | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`2 8 2 8`: Switch |
| state-layer/Trailing element/Switch | layout.gap | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`0`: Switch |
| state-layer/Trailing element/Switch | shape | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`full (100)`: Switch |
| state-layer/Trailing element/Switch | fill | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`md.sys.color.surface-container-highest`: Switch |
| state-layer/Trailing element/Switch | stroke | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`md.sys.color.outline`: Switch |
| state-layer/Trailing element/Switch | stroke.width | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`2`: Switch |
| state-layer/Trailing element/Radio buttons | width | Trailing | `none`: Icon; None; Switch; Check Box<br>`24`: Radio Button |
| state-layer/Trailing element/Radio buttons | height | Trailing | `none`: Icon; None; Switch; Check Box<br>`24`: Radio Button |
| state-layer/Trailing element/Radio buttons | layout.padding | Trailing | `none`: Icon; None; Switch; Check Box<br>`0 0 0 0`: Radio Button |
| state-layer/Trailing element/Radio buttons | layout.gap | Trailing | `none`: Icon; None; Switch; Check Box<br>`0`: Radio Button |
| state-layer/Trailing element/arrow_right | width | Trailing | `24`: Icon<br>`none`: None; Radio Button; Switch; Check Box |
| state-layer/Trailing element/arrow_right | height | Trailing | `24`: Icon<br>`none`: None; Radio Button; Switch; Check Box |

3 more rows in [tokens/list-item-list-item-4-density-baseline.tokens.json](tokens/list-item-list-item-4-density-baseline.tokens.json).


<a id="list-item-list-item-2-density-baseline"></a>

## List item/List Item: -2 Density (baseline)

List items can contain primary and supplemental actions represented by text, a leading icon and/or a trailing icon

Density can be used in denser UIs where space is limited. Density is only applied to the height.

🛠 Additional options 
List item - can be edited by selecting an individual list item and  selecting states, leading icons, trailing icons, and dividers from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-65924) · [Guidelines](https://m3.material.io/components/lists/overview)

![List item/List Item: -2 Density (baseline)](renders/list-item-list-item-2-density-baseline.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/list-item-list-item-2-density-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| State-layer | instance_swap | Building Blocks/state-layer/1. enabled |  |
| Show trailing supporting text | boolean | false |  |
| Show divider | boolean | false |  |
| Show leading avatar | boolean | true |  |
| Show leading icon | boolean | true |  |
| Show image | boolean | true |  |
| Show video thumbnail | boolean | true |  |
| Show checkbox | boolean | true |  |
| Show radio button | boolean | true |  |
| Show switch | boolean | true |  |
| Swap divider type | instance_swap | Horizontal/Full-width |  |
| Headline | text | List item |  |
| Overline | text | Overline |  |
| Trailing supporting text | text | 100+ |  |
| Supporting text | text | Supporting line text lorem ipsum dolor sit amet, consectetur. |  |
| Condition | variant | 3 line+ | 1 line, 2 line, 3 line+ |
| Leading | variant | None | None, Monogram, Icon, Image, Video, Check Box, Radio Button, Switch |
| Trailing | variant | None | None, Check Box, Icon, Radio Button, Switch |
| Show overline | variant | False | False, True |
| Show supporting text | variant | True | False, True |

### Anatomy

Default variant (Condition=3 line+, Leading=None, Trailing=None, Show overline=False, Show supporting text=True), sizes are width × height.

```text
List item/List Item: -2 Density (baseline) 360×80 [column, padding 0 0 0 0, gap 0]
  state-layer overlay 360×80 → Building Blocks/state-layer/1. enabled
  state-layer 360×80 [row, padding 8 16 8 16, gap 16]
    Content 328×64 [column, padding 0 0 0 0, gap 0]
      Overline 320×16 "Overline" (hidden)
      Headline 328×24 "List item"
      Supporting text 328×40 "Supporting line text lorem ipsum dolor s"
    Trailing supporting text 27×16 "100+" (hidden)
  Divider 360×1 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height | Condition × Leading × Trailing × Show overline × Show supporting text | `64`: 57 combinations<br>`96`: 23 combinations<br>`80`: 100 combinations<br>`116`: 7 combinations<br>`136`: 3 line+ \| Video \| Switch \| True \| True<br>`48`: 21 combinations<br>`100`: 7 combinations<br>`120`: 3 line+ \| Video \| Switch \| False \| True |
| root | minHeight | Condition | `64`: 2 line<br>`80`: 3 line+<br>`48`: 1 line |
| root | fill |  | `md.sys.color.surface` |
| state-layer overlay | width |  | `360` |
| state-layer overlay | height | Condition × Leading × Trailing × Show overline × Show supporting text | `64`: 57 combinations<br>`96`: 23 combinations<br>`80`: 100 combinations<br>`116`: 7 combinations<br>`136`: 3 line+ \| Video \| Switch \| True \| True<br>`48`: 21 combinations<br>`100`: 7 combinations<br>`120`: 3 line+ \| Video \| Switch \| False \| True |
| state-layer | width |  | `360` |
| state-layer | height | Condition × Leading × Trailing × Show overline × Show supporting text | `64`: 57 combinations<br>`96`: 23 combinations<br>`80`: 100 combinations<br>`116`: 7 combinations<br>`136`: 3 line+ \| Video \| Switch \| True \| True<br>`48`: 21 combinations<br>`100`: 7 combinations<br>`120`: 3 line+ \| Video \| Switch \| False \| True |
| state-layer | layout.padding | Condition × Leading | `4 16 4 16`: 14 combinations<br>`8 16 8 16`: 10 combinations |
| state-layer | layout.gap |  | `16` |
| state-layer | minHeight | Condition × Leading × Trailing × Show supporting text | `none`: 154 combinations<br>`80`: 3 line+ \| None \| None \| False |
| state-layer/Leading element | width | Leading | `52`: Switch<br>`24`: Radio Button; Icon<br>`48`: Check Box<br>`114`: Video<br>`56`: Image<br>`40`: Monogram<br>`none`: None |
| state-layer/Leading element | height | Condition × Leading × Trailing × Show overline × Show supporting text | `32`: 9 combinations<br>`64`: 85 combinations<br>`24`: 32 combinations<br>`48`: 9 combinations<br>`56`: 24 combinations<br>`40`: 23 combinations<br>`none`: 35 combinations |
| state-layer/Leading element | layout.padding | Leading | `0 0 0 0`: 7 combinations<br>`none`: None |
| state-layer/Leading element | layout.gap | Leading | `10`: Switch<br>`0`: Radio Button; Check Box; Video; Image; Icon; Monogram<br>`none`: None |
| state-layer/Leading element/.Building Blocks-Monogram | width | Leading | `none`: 7 combinations<br>`40`: Monogram |
| state-layer/Leading element/.Building Blocks-Monogram | height | Leading | `none`: 7 combinations<br>`40`: Monogram |
| state-layer/Leading element/.Building Blocks-Monogram | shape | Leading | `none`: 7 combinations<br>`full (100)`: Monogram |
| state-layer/Leading element/.Building Blocks-Monogram | fill | Leading | `none`: 7 combinations<br>`md.sys.color.primary-container`: Monogram |
| state-layer/Leading element/person | width | Leading | `none`: 7 combinations<br>`24`: Icon |
| state-layer/Leading element/person | height | Leading | `none`: 7 combinations<br>`24`: Icon |
| state-layer/Leading element/person | icon.color | Leading | `none`: 7 combinations<br>`md.sys.color.on-surface-variant`: Icon |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | width | Leading | `none`: 7 combinations<br>`56`: Image |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | height | Leading | `none`: 7 combinations<br>`56`: Image |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | layout.padding | Leading | `none`: 7 combinations<br>`0 0 0 0`: Image |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | layout.gap | Leading | `none`: 7 combinations<br>`10`: Image |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | width | Leading | `none`: 7 combinations<br>`114`: Video |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | height | Leading | `none`: 7 combinations<br>`64`: Video |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | layout.padding | Leading | `none`: 7 combinations<br>`0 0 0 0`: Video |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | layout.gap | Leading | `none`: 7 combinations<br>`10`: Video |
| state-layer/Leading element/Checkboxes | width | Leading | `none`: 7 combinations<br>`48`: Check Box |
| state-layer/Leading element/Checkboxes | height | Leading | `none`: 7 combinations<br>`48`: Check Box |
| state-layer/Leading element/Checkboxes | layout.padding | Leading | `none`: 7 combinations<br>`4 4 4 4`: Check Box |
| state-layer/Leading element/Checkboxes | layout.gap | Leading | `none`: 7 combinations<br>`0`: Check Box |
| state-layer/Leading element/Radio buttons | width | Leading | `none`: 7 combinations<br>`24`: Radio Button |
| state-layer/Leading element/Radio buttons | height | Leading | `none`: 7 combinations<br>`24`: Radio Button |
| state-layer/Leading element/Radio buttons | layout.padding | Leading | `none`: 7 combinations<br>`0 0 0 0`: Radio Button |
| state-layer/Leading element/Radio buttons | layout.gap | Leading | `none`: 7 combinations<br>`0`: Radio Button |
| state-layer/Leading element/Switch | width | Leading | `52`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | height | Leading | `32`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | layout.padding | Leading | `2 8 2 8`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | layout.gap | Leading | `0`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | shape | Leading | `full (100)`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | fill | Leading | `md.sys.color.surface-container-highest`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | stroke | Leading | `md.sys.color.outline`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | stroke.width | Leading | `2`: Switch<br>`none`: 7 combinations |
| state-layer/Content | width | Condition × Leading × Trailing | 21 values, see tokens file |
| state-layer/Content | height | Condition × Leading × Trailing × Show overline × Show supporting text | 9 values, see tokens file |
| state-layer/Content/Overline | fill |  | `md.sys.color.on-surface-variant` |
| state-layer/Content/Overline | typography |  | `md.sys.typescale.label-medium` |
| state-layer/Content/Headline | fill |  | `md.sys.color.on-surface` |
| state-layer/Content/Headline | typography |  | `md.sys.typescale.body-large` |
| state-layer/Content/Supporting text | fill |  | `md.sys.color.on-surface-variant` |
| state-layer/Content/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| state-layer/Trailing supporting text | fill | Trailing | `none`: Icon; Radio Button; Switch; Check Box<br>`md.sys.color.on-surface-variant`: None |
| state-layer/Trailing supporting text | typography | Trailing | `none`: Icon; Radio Button; Switch; Check Box<br>`md.sys.typescale.label-small`: None |
| state-layer/Trailing element | width | Condition × Leading × Trailing | `24`: 39 combinations<br>`none`: 24 combinations<br>`52`: 15 combinations<br>`44`: 14 combinations<br>`48`: 1 line \| None \| Check Box |
| state-layer/Trailing element | height | Condition × Leading × Trailing × Show overline × Show supporting text | `24`: 74 combinations<br>`none`: 56 combinations<br>`32`: 28 combinations<br>`48`: 28 combinations<br>`64`: 31 combinations |
| state-layer/Trailing element | layout.padding | Trailing | `0 0 0 0`: Icon; Radio Button; Switch; Check Box<br>`none`: None |
| state-layer/Trailing element | layout.gap | Trailing | `10`: Icon; Radio Button; Switch; Check Box<br>`none`: None |
| state-layer/Trailing element/Trailing supporting text | fill | Condition × Leading × Trailing | `md.sys.color.on-surface-variant`: 65 combinations<br>`none`: 28 combinations |
| state-layer/Trailing element/Trailing supporting text | typography | Condition × Leading × Trailing | `md.sys.typescale.label-small`: 65 combinations<br>`none`: 28 combinations |
| state-layer/Trailing element/Checkboxes | width | Condition × Leading × Trailing | `none`: 78 combinations<br>`44`: 14 combinations<br>`48`: 1 line \| None \| Check Box |
| state-layer/Trailing element/Checkboxes | height | Trailing | `none`: Icon; None; Radio Button; Switch<br>`48`: Check Box |
| state-layer/Trailing element/Checkboxes | layout.padding | Condition × Leading × Trailing | `none`: 78 combinations<br>`4 4 4 0`: 14 combinations<br>`4 4 4 4`: 1 line \| None \| Check Box |
| state-layer/Trailing element/Checkboxes | layout.gap | Trailing | `none`: Icon; None; Radio Button; Switch<br>`0`: Check Box |
| state-layer/Trailing element/Switch | width | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`52`: Switch |
| state-layer/Trailing element/Switch | height | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`32`: Switch |
| state-layer/Trailing element/Switch | layout.padding | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`2 8 2 8`: Switch |
| state-layer/Trailing element/Switch | layout.gap | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`0`: Switch |
| state-layer/Trailing element/Switch | shape | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`full (100)`: Switch |
| state-layer/Trailing element/Switch | fill | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`md.sys.color.surface-container-highest`: Switch |
| state-layer/Trailing element/Switch | stroke | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`md.sys.color.outline`: Switch |
| state-layer/Trailing element/Switch | stroke.width | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`2`: Switch |
| state-layer/Trailing element/Radio buttons | width | Trailing | `none`: Icon; None; Switch; Check Box<br>`24`: Radio Button |
| state-layer/Trailing element/Radio buttons | height | Trailing | `none`: Icon; None; Switch; Check Box<br>`24`: Radio Button |
| state-layer/Trailing element/Radio buttons | layout.padding | Trailing | `none`: Icon; None; Switch; Check Box<br>`0 0 0 0`: Radio Button |
| state-layer/Trailing element/Radio buttons | layout.gap | Trailing | `none`: Icon; None; Switch; Check Box<br>`0`: Radio Button |
| state-layer/Trailing element/arrow_right | width | Trailing | `24`: Icon<br>`none`: None; Radio Button; Switch; Check Box |
| state-layer/Trailing element/arrow_right | height | Trailing | `24`: Icon<br>`none`: None; Radio Button; Switch; Check Box |

3 more rows in [tokens/list-item-list-item-2-density-baseline.tokens.json](tokens/list-item-list-item-2-density-baseline.tokens.json).


<a id="list-item-list-item-0-density-baseline"></a>

## List item/List Item: 0 Density (baseline)

List items can contain primary and supplemental actions represented by text, a leading icon and/or a trailing icon

Density can be used in denser UIs where space is limited. Density is only applied to the height.

🛠 Additional options 
List item - can be edited by selecting an individual list item and  selecting states, leading icons, trailing icons, and dividers from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-63037) · [Guidelines](https://m3.material.io/components/lists/overview)

![List item/List Item: 0 Density (baseline)](renders/list-item-list-item-0-density-baseline.png)

[Dark, redrawn](renders/list-item-list-item-0-density-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| State-layer | instance_swap | Building Blocks/state-layer/1. enabled |  |
| Show trailing supporting text | boolean | false |  |
| Show divider | boolean | false |  |
| Show leading avatar | boolean | true |  |
| Show leading icon | boolean | true |  |
| Show image | boolean | true |  |
| Show video thumbnail | boolean | true |  |
| Show checkbox | boolean | true |  |
| Show radio button | boolean | true |  |
| Show switch | boolean | true |  |
| Swap divider type | instance_swap | Horizontal/Full-width |  |
| Headline | text | List item |  |
| Overline | text | Overline |  |
| Trailing supporting text | text | 100+ |  |
| Supporting text | text | Supporting line text lorem ipsum dolor sit amet, consectetur. |  |
| Condition | variant | 3 line+ | 1 line, 2 line, 3 line+ |
| Leading | variant | None | None, Monogram, Icon, Image, Video, Check Box, Radio Button, Switch |
| Trailing | variant | None | None, Check Box, Icon, Radio Button, Switch |
| Show overline | variant | False | False, True |
| Show supporting text | variant | True | False, True |

### Anatomy

Default variant (Condition=3 line+, Leading=None, Trailing=None, Show overline=False, Show supporting text=True), sizes are width × height.

```text
List item/List Item: 0 Density (baseline) 360×88 [column, padding 0 0 0 0, gap 0]
  state-layer overlay 360×88 → Building Blocks/state-layer/1. enabled
  state-layer 360×88 [row, padding 12 16 12 16, gap 16]
    Content 328×64 [column, padding 0 0 0 0, gap 0]
      Overline 320×16 "Overline" (hidden)
      Headline 328×24 "List item"
      Supporting text 328×40 "Supporting line text lorem ipsum dolor s"
    Trailing supporting text 27×16 "100+" (hidden)
  Divider 360×1 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height | Condition × Leading × Trailing × Show overline × Show supporting text | `56`: 42 combinations<br>`72`: 57 combinations<br>`104`: 23 combinations<br>`88`: 100 combinations<br>`124`: 7 combinations<br>`144`: 3 line+ \| Video \| Switch \| True \| True<br>`108`: 7 combinations<br>`128`: 3 line+ \| Video \| Switch \| False \| True |
| root | minHeight | Condition | `56`: 1 line<br>`72`: 2 line<br>`88`: 3 line+ |
| root | fill |  | `md.sys.color.surface` |
| state-layer overlay | width |  | `360` |
| state-layer overlay | height | Condition × Leading × Trailing × Show overline × Show supporting text | `56`: 42 combinations<br>`72`: 57 combinations<br>`104`: 23 combinations<br>`88`: 100 combinations<br>`124`: 7 combinations<br>`144`: 3 line+ \| Video \| Switch \| True \| True<br>`108`: 7 combinations<br>`128`: 3 line+ \| Video \| Switch \| False \| True |
| state-layer | width |  | `360` |
| state-layer | height | Condition × Leading × Trailing × Show overline × Show supporting text | `56`: 42 combinations<br>`72`: 57 combinations<br>`104`: 23 combinations<br>`88`: 100 combinations<br>`124`: 7 combinations<br>`144`: 3 line+ \| Video \| Switch \| True \| True<br>`108`: 7 combinations<br>`128`: 3 line+ \| Video \| Switch \| False \| True |
| state-layer | layout.padding | Condition × Leading | `8 16 8 16`: 14 combinations<br>`12 16 12 16`: 10 combinations |
| state-layer | layout.gap |  | `16` |
| state-layer | minHeight | Condition × Leading × Trailing × Show supporting text | `none`: 154 combinations<br>`88`: 3 line+ \| None \| None \| False |
| state-layer/Leading element | width | Leading | `52`: Switch<br>`24`: Radio Button; Icon<br>`48`: Check Box<br>`114`: Video<br>`56`: Image<br>`40`: Monogram<br>`none`: None |
| state-layer/Leading element | height | Condition × Leading × Trailing × Show overline × Show supporting text | `32`: 11 combinations<br>`64`: 85 combinations<br>`24`: 39 combinations<br>`48`: 11 combinations<br>`56`: 24 combinations<br>`40`: 28 combinations<br>`none`: 40 combinations |
| state-layer/Leading element | layout.padding | Leading | `0 0 0 0`: 7 combinations<br>`none`: None |
| state-layer/Leading element | layout.gap | Leading | `10`: Switch<br>`0`: Radio Button; Check Box; Video; Image; Icon; Monogram<br>`none`: None |
| state-layer/Leading element/.Building Blocks-Monogram | width | Leading | `none`: 7 combinations<br>`40`: Monogram |
| state-layer/Leading element/.Building Blocks-Monogram | height | Leading | `none`: 7 combinations<br>`40`: Monogram |
| state-layer/Leading element/.Building Blocks-Monogram | shape | Leading | `none`: 7 combinations<br>`full (100)`: Monogram |
| state-layer/Leading element/.Building Blocks-Monogram | fill | Leading | `none`: 7 combinations<br>`md.sys.color.primary-container`: Monogram |
| state-layer/Leading element/person | width | Leading | `none`: 7 combinations<br>`24`: Icon |
| state-layer/Leading element/person | height | Leading | `none`: 7 combinations<br>`24`: Icon |
| state-layer/Leading element/person | icon.color | Leading | `none`: 7 combinations<br>`md.sys.color.on-surface-variant`: Icon |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | width | Leading | `none`: 7 combinations<br>`56`: Image |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | height | Leading | `none`: 7 combinations<br>`56`: Image |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | layout.padding | Leading | `none`: 7 combinations<br>`0 0 0 0`: Image |
| state-layer/Leading element/.Building Blocks-image-Thumbnail | layout.gap | Leading | `none`: 7 combinations<br>`10`: Image |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | width | Leading | `none`: 7 combinations<br>`114`: Video |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | height | Leading | `none`: 7 combinations<br>`64`: Video |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | layout.padding | Leading | `none`: 7 combinations<br>`0 0 0 0`: Video |
| state-layer/Leading element/.Building Blocks-video-Thumbnail | layout.gap | Leading | `none`: 7 combinations<br>`10`: Video |
| state-layer/Leading element/Checkboxes | width | Leading | `none`: 7 combinations<br>`48`: Check Box |
| state-layer/Leading element/Checkboxes | height | Leading | `none`: 7 combinations<br>`48`: Check Box |
| state-layer/Leading element/Checkboxes | layout.padding | Leading | `none`: 7 combinations<br>`4 4 4 4`: Check Box |
| state-layer/Leading element/Checkboxes | layout.gap | Leading | `none`: 7 combinations<br>`0`: Check Box |
| state-layer/Leading element/Radio buttons | width | Leading | `none`: 7 combinations<br>`24`: Radio Button |
| state-layer/Leading element/Radio buttons | height | Leading | `none`: 7 combinations<br>`24`: Radio Button |
| state-layer/Leading element/Radio buttons | layout.padding | Leading | `none`: 7 combinations<br>`0 0 0 0`: Radio Button |
| state-layer/Leading element/Radio buttons | layout.gap | Leading | `none`: 7 combinations<br>`0`: Radio Button |
| state-layer/Leading element/Switch | width | Leading | `52`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | height | Leading | `32`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | layout.padding | Leading | `2 8 2 8`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | layout.gap | Leading | `0`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | shape | Leading | `full (100)`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | fill | Leading | `md.sys.color.surface-container-highest`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | stroke | Leading | `md.sys.color.outline`: Switch<br>`none`: 7 combinations |
| state-layer/Leading element/Switch | stroke.width | Leading | `2`: Switch<br>`none`: 7 combinations |
| state-layer/Content | width | Condition × Leading × Trailing | 21 values, see tokens file |
| state-layer/Content | height | Condition × Leading × Trailing × Show overline × Show supporting text | 9 values, see tokens file |
| state-layer/Content/Overline | fill |  | `md.sys.color.on-surface-variant` |
| state-layer/Content/Overline | typography |  | `md.sys.typescale.label-medium` |
| state-layer/Content/Headline | fill |  | `md.sys.color.on-surface` |
| state-layer/Content/Headline | typography |  | `md.sys.typescale.body-large` |
| state-layer/Content/Supporting text | fill |  | `md.sys.color.on-surface-variant` |
| state-layer/Content/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| state-layer/Trailing supporting text | fill | Trailing | `none`: Icon; Radio Button; Switch; Check Box<br>`md.sys.color.on-surface-variant`: None |
| state-layer/Trailing supporting text | typography | Trailing | `none`: Icon; Radio Button; Switch; Check Box<br>`md.sys.typescale.label-small`: None |
| state-layer/Trailing element | width | Condition × Leading × Trailing | `24`: 39 combinations<br>`none`: 24 combinations<br>`52`: 15 combinations<br>`44`: 14 combinations<br>`48`: 1 line \| None \| Check Box |
| state-layer/Trailing element | height | Condition × Leading × Trailing × Show overline × Show supporting text | `24`: 83 combinations<br>`none`: 62 combinations<br>`32`: 31 combinations<br>`48`: 31 combinations<br>`64`: 31 combinations |
| state-layer/Trailing element | layout.padding | Trailing | `0 0 0 0`: Icon; Radio Button; Switch; Check Box<br>`none`: None |
| state-layer/Trailing element | layout.gap | Trailing | `10`: Icon; Radio Button; Switch; Check Box<br>`none`: None |
| state-layer/Trailing element/Trailing supporting text | fill | Condition × Leading × Trailing | `md.sys.color.on-surface-variant`: 65 combinations<br>`none`: 28 combinations |
| state-layer/Trailing element/Trailing supporting text | typography | Condition × Leading × Trailing | `md.sys.typescale.label-small`: 65 combinations<br>`none`: 28 combinations |
| state-layer/Trailing element/Checkboxes | width | Condition × Leading × Trailing | `none`: 78 combinations<br>`44`: 14 combinations<br>`48`: 1 line \| None \| Check Box |
| state-layer/Trailing element/Checkboxes | height | Trailing | `none`: Icon; None; Radio Button; Switch<br>`48`: Check Box |
| state-layer/Trailing element/Checkboxes | layout.padding | Condition × Leading × Trailing | `none`: 78 combinations<br>`4 4 4 0`: 14 combinations<br>`4 4 4 4`: 1 line \| None \| Check Box |
| state-layer/Trailing element/Checkboxes | layout.gap | Trailing | `none`: Icon; None; Radio Button; Switch<br>`0`: Check Box |
| state-layer/Trailing element/Switch | width | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`52`: Switch |
| state-layer/Trailing element/Switch | height | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`32`: Switch |
| state-layer/Trailing element/Switch | layout.padding | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`2 8 2 8`: Switch |
| state-layer/Trailing element/Switch | layout.gap | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`0`: Switch |
| state-layer/Trailing element/Switch | shape | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`full (100)`: Switch |
| state-layer/Trailing element/Switch | fill | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`md.sys.color.surface-container-highest`: Switch |
| state-layer/Trailing element/Switch | stroke | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`md.sys.color.outline`: Switch |
| state-layer/Trailing element/Switch | stroke.width | Trailing | `none`: Icon; None; Radio Button; Check Box<br>`2`: Switch |
| state-layer/Trailing element/Radio buttons | width | Trailing | `none`: Icon; None; Switch; Check Box<br>`24`: Radio Button |
| state-layer/Trailing element/Radio buttons | height | Trailing | `none`: Icon; None; Switch; Check Box<br>`24`: Radio Button |
| state-layer/Trailing element/Radio buttons | layout.padding | Trailing | `none`: Icon; None; Switch; Check Box<br>`0 0 0 0`: Radio Button |
| state-layer/Trailing element/Radio buttons | layout.gap | Trailing | `none`: Icon; None; Switch; Check Box<br>`0`: Radio Button |
| state-layer/Trailing element/arrow_right | width | Trailing | `24`: Icon<br>`none`: None; Radio Button; Switch; Check Box |
| state-layer/Trailing element/arrow_right | height | Trailing | `24`: Icon<br>`none`: None; Radio Button; Switch; Check Box |

3 more rows in [tokens/list-item-list-item-0-density-baseline.tokens.json](tokens/list-item-list-item-0-density-baseline.tokens.json).


<a id="list-4-density-baseline"></a>

## List: -4 Density (baseline)

Lists are vertically organized groups of text and images (List Items).

Density can be used in denser UIs where space is limited. Density is only applied to the height.

🛠 Additional options 
List item - can be edited by selecting an individual list item and  selecting states, leading icons, trailing icons, and dividers from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-63021) · [Guidelines](https://m3.material.io/components/lists/overview)

![List: -4 Density (baseline)](renders/list-4-density-baseline.png)

[Dark, redrawn](renders/list-4-density-baseline.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
List: -4 Density (baseline) 360×480 [column, padding 0 0 0 0, gap 0]
  List item 1 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 2 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 3 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 4 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 5 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 6 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 7 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 8 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 9 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 10 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 11 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 12 360×40 → List item/List Item: -4 Density (baseline) [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `480` |
| root | fill |  | `md.sys.color.surface` |
| List item 1 | minHeight |  | `40` |
| List item 2 | minHeight |  | `40` |
| List item 3 | minHeight |  | `40` |
| List item 4 | minHeight |  | `40` |
| List item 5 | minHeight |  | `40` |
| List item 6 | minHeight |  | `40` |
| List item 7 | minHeight |  | `40` |
| List item 8 | minHeight |  | `40` |
| List item 9 | minHeight |  | `40` |
| List item 10 | minHeight |  | `40` |
| List item 11 | minHeight |  | `40` |
| List item 12 | minHeight |  | `40` |


<a id="list-2-density-baseline"></a>

## List: -2 Density (baseline)

Lists are vertically organized groups of text and images (List Items).

Density can be used in denser UIs where space is limited. Density is only applied to the height.

🛠 Additional options 
List item - can be edited by selecting an individual list item and  selecting states, leading icons, trailing icons, and dividers from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-63008) · [Guidelines](https://m3.material.io/components/lists/overview)

![List: -2 Density (baseline)](renders/list-2-density-baseline.png)

[Dark, redrawn](renders/list-2-density-baseline.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
List: -2 Density (baseline) 360×576 [column, padding 0 0 0 0, gap 0]
  List item 1 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 2 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 3 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 4 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 5 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 6 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 7 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 8 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 9 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 10 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 11 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 12 360×48 → List item/List Item: -2 Density (baseline) [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `576` |
| root | fill |  | `md.sys.color.surface` |
| List item 1 | minHeight |  | `48` |
| List item 2 | minHeight |  | `48` |
| List item 3 | minHeight |  | `48` |
| List item 4 | minHeight |  | `48` |
| List item 5 | minHeight |  | `48` |
| List item 6 | minHeight |  | `48` |
| List item 7 | minHeight |  | `48` |
| List item 8 | minHeight |  | `48` |
| List item 9 | minHeight |  | `48` |
| List item 10 | minHeight |  | `48` |
| List item 11 | minHeight |  | `48` |
| List item 12 | minHeight |  | `48` |


<a id="list-baseline"></a>

## List (baseline)

Lists are vertically organized groups of text and images (List Items).

Density can be used in denser UIs where space is limited. Density is only applied to the height.

🛠 Additional options 
List item - can be edited by selecting an individual list item and  selecting states, leading icons, trailing icons, and dividers from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-62995) · [Guidelines](https://m3.material.io/components/lists/overview)

![List (baseline)](renders/list-baseline.png)

[Dark, redrawn](renders/list-baseline.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
List (baseline) 360×672 [column, padding 0 0 0 0, gap 0]
  List item 1 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 2 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 3 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 4 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 5 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 6 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 7 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 8 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 9 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 10 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 11 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
  List item 12 360×56 → List item/List Item: 0 Density (baseline) [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `672` |
| root | fill |  | `md.sys.color.surface` |
| List item 1 | minHeight |  | `56` |
| List item 2 | minHeight |  | `56` |
| List item 3 | minHeight |  | `56` |
| List item 4 | minHeight |  | `56` |
| List item 5 | minHeight |  | `56` |
| List item 6 | minHeight |  | `56` |
| List item 7 | minHeight |  | `56` |
| List item 8 | minHeight |  | `56` |
| List item 9 | minHeight |  | `56` |
| List item 10 | minHeight |  | `56` |
| List item 11 | minHeight |  | `56` |
| List item 12 | minHeight |  | `56` |


<a id="building-blocks-leading-element"></a>

## Building blocks/Leading element

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59106-13333)

![Building blocks/Leading element](renders/building-blocks-leading-element.png)

[Dark, redrawn](renders/building-blocks-leading-element.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Selected | boolean | true |  |
| Content | slot |  |  |
| Type | variant | Icon | Icon, Indent, Image, Avatar, Video, Icon button, Checkbox, Radio, Switch, Slot |

### Anatomy

Default variant (Type=Icon), sizes are width × height.

```text
Building blocks/Leading element 20×28 [row, padding 0 0 0 0, gap 8]
  Icon 20×20 icon:stars
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type | `20`: Icon; Indent<br>`56`: Image<br>`114`: Video<br>`40`: Avatar<br>`48`: Icon button; Checkbox; Radio<br>`52`: Switch<br>`53`: Slot |
| root | height | Type | `28`: Icon<br>`32`: Indent; Switch<br>`56`: Image<br>`64`: Video<br>`40`: Avatar; Slot<br>`48`: Icon button; Checkbox; Radio |
| root | layout.padding | Type | `0 0 0 0`: 9 combinations<br>`0 8 0 8`: Indent |
| root | layout.gap | Type | `8`: 8 combinations<br>`10`: Image<br>`0`: Slot |
| root | minHeight | Type | `28`: Icon<br>`32`: Indent<br>`none`: 8 combinations |
| Content | width | Type | `none`: 9 combinations<br>`53`: Slot |
| Content | height | Type | `none`: 9 combinations<br>`40`: Slot |
| Content | layout.padding | Type | `none`: 9 combinations<br>`0 0 0 0`: Slot |
| Content | layout.gap | Type | `none`: 9 combinations<br>`8`: Slot |
| Content/Slot-component | width | Type | `none`: 9 combinations<br>`53`: Slot |
| Content/Slot-component | height | Type | `none`: 9 combinations<br>`40`: Slot |
| Content/Slot-component | layout.padding | Type | `none`: 9 combinations<br>`0 0 0 0`: Slot |
| Content/Slot-component | layout.gap | Type | `none`: 9 combinations<br>`0`: Slot |
| Content/Slot-component | shape | Type | `none`: 9 combinations<br>`12`: Slot |
| Content/Slot-component | fill | Type | `none`: 9 combinations<br>`md.sys.color.primary-container`: Slot |
| Content/Slot-component | stroke | Type | `none`: 9 combinations<br>`md.sys.color.primary`: Slot |
| Content/Slot-component | stroke.width | Type | `none`: 9 combinations<br>`2`: Slot |
| Switch | width | Type | `none`: 9 combinations<br>`52`: Switch |
| Switch | height | Type | `none`: 9 combinations<br>`32`: Switch |
| Switch | layout.padding | Type | `none`: 9 combinations<br>`2 4 2 4`: Switch |
| Switch | layout.gap | Type | `none`: 9 combinations<br>`0`: Switch |
| Switch | shape | Type | `none`: 9 combinations<br>`full (100)`: Switch |
| Switch | fill | Type | `none`: 9 combinations<br>`md.sys.color.primary`: Switch |
| Radio buttons | width | Type | `none`: 9 combinations<br>`48`: Radio |
| Radio buttons | height | Type | `none`: 9 combinations<br>`48`: Radio |
| Radio buttons | layout.padding | Type | `none`: 9 combinations<br>`0 0 0 0`: Radio |
| Radio buttons | layout.gap | Type | `none`: 9 combinations<br>`0`: Radio |
| Checkboxes | width | Type | `none`: 9 combinations<br>`48`: Checkbox |
| Checkboxes | height | Type | `none`: 9 combinations<br>`48`: Checkbox |
| Checkboxes | layout.padding | Type | `none`: 9 combinations<br>`4 4 4 4`: Checkbox |
| Checkboxes | layout.gap | Type | `none`: 9 combinations<br>`0`: Checkbox |
| Icon button | width | Type | `none`: 9 combinations<br>`48`: Icon button |
| Icon button | height | Type | `none`: 9 combinations<br>`48`: Icon button |
| Icon button | layout.padding | Type | `none`: 9 combinations<br>`0 0 0 0`: Icon button |
| Icon button | layout.gap | Type | `none`: 9 combinations<br>`0`: Icon button |
| Avatar | width | Type | `none`: 9 combinations<br>`40`: Avatar |
| Avatar | height | Type | `none`: 9 combinations<br>`40`: Avatar |
| Avatar | shape | Type | `none`: 9 combinations<br>`full (100)`: Avatar |
| Video thumbnail | width | Type | `none`: 9 combinations<br>`114`: Video |
| Video thumbnail | height | Type | `none`: 9 combinations<br>`64`: Video |
| Video thumbnail | shape | Type | `none`: 9 combinations<br>`4`: Video |
| Video thumbnail | fill | Type | `none`: 9 combinations<br>`md.sys.color.surface-container-high + image(FIT)`: Video |
| Video thumbnail | stroke | Type | `none`: 9 combinations<br>`md.sys.color.outline-variant`: Video |
| Video thumbnail | stroke.width | Type | `none`: 9 combinations<br>`1`: Video |
| Thumbnail | width | Type | `none`: 9 combinations<br>`56`: Image |
| Thumbnail | height | Type | `none`: 9 combinations<br>`56`: Image |
| Thumbnail/Thumbnail | width | Type | `none`: 9 combinations<br>`56`: Image |
| Thumbnail/Thumbnail | height | Type | `none`: 9 combinations<br>`56`: Image |
| Thumbnail/Thumbnail | shape | Type | `none`: 9 combinations<br>`4`: Image |
| Thumbnail/Thumbnail | fill | Type | `none`: 9 combinations<br>`md.sys.color.surface-container-high + image(FIT)`: Image |
| Thumbnail/Thumbnail | stroke | Type | `none`: 9 combinations<br>`md.sys.color.outline-variant`: Image |
| Thumbnail/Thumbnail | stroke.width | Type | `none`: 9 combinations<br>`1`: Image |
| Thumbnail/Thumbnail selected check | width | Type | `none`: 9 combinations<br>`20`: Image |
| Thumbnail/Thumbnail selected check | height | Type | `none`: 9 combinations<br>`20`: Image |
| Thumbnail/Thumbnail selected check | shape | Type | `none`: 9 combinations<br>`30`: Image |
| Thumbnail/Thumbnail selected check | fill | Type | `none`: 9 combinations<br>`md.sys.color.primary`: Image |
| Thumbnail/Thumbnail selected check/Icon | width | Type | `none`: 9 combinations<br>`20`: Image |
| Thumbnail/Thumbnail selected check/Icon | height | Type | `none`: 9 combinations<br>`20`: Image |
| Thumbnail/Thumbnail selected check/Icon | icon.color | Type | `none`: 9 combinations<br>`md.sys.color.on-primary`: Image |
| Icon | width | Type | `20`: Icon<br>`none`: 9 combinations |
| Icon | height | Type | `20`: Icon<br>`none`: 9 combinations |
| Icon | icon.color | Type | `md.sys.color.on-surface-variant`: Icon<br>`none`: 9 combinations |


<a id="building-blocks-trailing-element"></a>

## Building blocks/Trailing element

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59106-13356)

![Building blocks/Trailing element](renders/building-blocks-trailing-element.png)

[Dark, redrawn](renders/building-blocks-trailing-element.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show trailing text | boolean | true |  |
| Trailing text | text | ⌘C |  |
| Icon | instance_swap | arrow_right |  |
| Content | slot |  |  |
| Type | variant | Icon | Accordion button, Checkbox, Icon, Icon button, Radio, Switch, Slot, Trailing text only |

### Anatomy

Default variant (Type=Icon), sizes are width × height.

```text
Building blocks/Trailing element 49×28 [row, padding 0 0 0 0, gap 8]
  Trailing text 21×20 "⌘C"
  Icon 20×20 icon:arrow_right
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type | `49`: Icon<br>`21`: Trailing text only<br>`77`: Checkbox; Radio; Icon button<br>`81`: Switch<br>`32`: Accordion button<br>`53`: Slot |
| root | height | Type | `28`: Icon; Trailing text only<br>`48`: Checkbox; Radio<br>`32`: Switch<br>`40`: Icon button; Accordion button; Slot |
| root | layout.gap | Type | `8`: Icon; Checkbox; Radio; Switch; Icon button; Accordion button<br>`4`: Trailing text only<br>`0`: Slot |
| root | minHeight | Type | `28`: Icon; Trailing text only<br>`none`: Checkbox; Radio; Switch; Icon button; Accordion button; Slot |
| root | minWidth | Type | `none`: 7 combinations<br>`32`: Accordion button |
| root | shape | Type | `none`: 7 combinations<br>`12`: Slot |
| Content | width | Type | `none`: 7 combinations<br>`53`: Slot |
| Content | height | Type | `none`: 7 combinations<br>`40`: Slot |
| Content | layout.padding | Type | `none`: 7 combinations<br>`0 0 0 0`: Slot |
| Content | layout.gap | Type | `none`: 7 combinations<br>`8`: Slot |
| Content/Slot-component | width | Type | `none`: 7 combinations<br>`53`: Slot |
| Content/Slot-component | height | Type | `none`: 7 combinations<br>`40`: Slot |
| Content/Slot-component | layout.padding | Type | `none`: 7 combinations<br>`0 0 0 0`: Slot |
| Content/Slot-component | layout.gap | Type | `none`: 7 combinations<br>`0`: Slot |
| Content/Slot-component | shape | Type | `none`: 7 combinations<br>`12`: Slot |
| Content/Slot-component | fill | Type | `none`: 7 combinations<br>`md.sys.color.primary-container`: Slot |
| Content/Slot-component | stroke | Type | `none`: 7 combinations<br>`md.sys.color.primary`: Slot |
| Content/Slot-component | stroke.width | Type | `none`: 7 combinations<br>`2`: Slot |
| Accordion buttton | width | Type | `none`: 7 combinations<br>`32`: Accordion button |
| Accordion buttton | height | Type | `none`: 7 combinations<br>`40`: Accordion button |
| Accordion buttton | layout.padding | Type | `none`: 7 combinations<br>`0 0 0 0`: Accordion button |
| Accordion buttton | layout.gap | Type | `none`: 7 combinations<br>`8`: Accordion button |
| Accordion buttton | minWidth | Type | `none`: 7 combinations<br>`32`: Accordion button |
| Accordion buttton | shape | Type | `none`: 7 combinations<br>`60`: Accordion button |
| Accordion buttton | fill | Type | `none`: 7 combinations<br>`md.sys.color.surface`: Accordion button |
| Trailing text | fill | Type | `md.sys.color.on-surface-variant`: Icon; Trailing text only; Checkbox; Radio; Switch; Icon button<br>`none`: Accordion button; Slot |
| Trailing text | typography | Type | `md.sys.typescale.label-large`: Icon; Trailing text only; Checkbox; Radio; Switch; Icon button<br>`none`: Accordion button; Slot |
| Icon button - tonal | width | Type | `none`: 7 combinations<br>`48`: Icon button |
| Icon button - tonal | height | Type | `none`: 7 combinations<br>`40`: Icon button |
| Icon button - tonal | layout.padding | Type | `none`: 7 combinations<br>`0 0 0 0`: Icon button |
| Icon button - tonal | layout.gap | Type | `none`: 7 combinations<br>`0`: Icon button |
| Switch | width | Type | `none`: 7 combinations<br>`52`: Switch |
| Switch | height | Type | `none`: 7 combinations<br>`32`: Switch |
| Switch | layout.padding | Type | `none`: 7 combinations<br>`2 4 2 4`: Switch |
| Switch | layout.gap | Type | `none`: 7 combinations<br>`0`: Switch |
| Switch | shape | Type | `none`: 7 combinations<br>`full (100)`: Switch |
| Switch | fill | Type | `none`: 7 combinations<br>`md.sys.color.primary`: Switch |
| Radio buttons | width | Type | `none`: 7 combinations<br>`48`: Radio |
| Radio buttons | height | Type | `none`: 7 combinations<br>`48`: Radio |
| Radio buttons | layout.padding | Type | `none`: 7 combinations<br>`0 0 0 0`: Radio |
| Radio buttons | layout.gap | Type | `none`: 7 combinations<br>`0`: Radio |
| Checkboxes | width | Type | `none`: 7 combinations<br>`48`: Checkbox |
| Checkboxes | height | Type | `none`: 7 combinations<br>`48`: Checkbox |
| Checkboxes | layout.padding | Type | `none`: 7 combinations<br>`4 4 4 4`: Checkbox |
| Checkboxes | layout.gap | Type | `none`: 7 combinations<br>`0`: Checkbox |
| Icon | width | Type | `20`: Icon<br>`none`: 7 combinations |
| Icon | height | Type | `20`: Icon<br>`none`: 7 combinations |
| Icon | icon.color | Type | `md.sys.color.on-surface-variant`: Icon<br>`none`: 7 combinations |


<a id="building-blocks-content"></a>

## Building blocks/Content

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59106-13378)

![Building blocks/Content](renders/building-blocks-content.png)

[Dark, redrawn](renders/building-blocks-content.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show overline text | boolean | true |  |
| Show supporting text | boolean | true |  |
| Overline text | text | Overline |  |
| Label text | text | Label text |  |
| Supporting text | text | Supporting line text, lorem ipsum dolor |  |
| Content | slot |  |  |
| Type | variant | Text | Text, Slot |

### Anatomy

Default variant (Type=Text), sizes are width × height.

```text
Building blocks/Content 400×60 [column, padding 0 0 0 0, gap 0]
  Overline 400×16 "Overline"
  Label text 400×24 "Label text"
  Supporting text 400×20 "Supporting line text, lorem ipsum dolor"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type | `400`: Text<br>`53`: Slot |
| root | height | Type | `60`: Text<br>`40`: Slot |
| root | minHeight | Type | `32`: Text<br>`none`: Slot |
| root | shape | Type | `none`: Text<br>`12`: Slot |
| Content | width | Type | `none`: Text<br>`53`: Slot |
| Content | height | Type | `none`: Text<br>`40`: Slot |
| Content | layout.padding | Type | `none`: Text<br>`0 0 0 0`: Slot |
| Content | layout.gap | Type | `none`: Text<br>`0`: Slot |
| Content/Slot-component | width | Type | `none`: Text<br>`53`: Slot |
| Content/Slot-component | height | Type | `none`: Text<br>`40`: Slot |
| Content/Slot-component | layout.padding | Type | `none`: Text<br>`0 0 0 0`: Slot |
| Content/Slot-component | layout.gap | Type | `none`: Text<br>`0`: Slot |
| Content/Slot-component | shape | Type | `none`: Text<br>`12`: Slot |
| Content/Slot-component | fill | Type | `none`: Text<br>`md.sys.color.primary-container`: Slot |
| Content/Slot-component | stroke | Type | `none`: Text<br>`md.sys.color.primary`: Slot |
| Content/Slot-component | stroke.width | Type | `none`: Text<br>`2`: Slot |
| Overline | fill | Type | `md.sys.color.on-surface-variant`: Text<br>`none`: Slot |
| Overline | typography | Type | `md.sys.typescale.label-medium`: Text<br>`none`: Slot |
| Label text | fill | Type | `md.sys.color.on-surface`: Text<br>`none`: Slot |
| Label text | typography | Type | `md.sys.typescale.body-large`: Text<br>`none`: Slot |
| Supporting text | fill | Type | `md.sys.color.on-surface-variant`: Text<br>`none`: Slot |
| Supporting text | typography | Type | `md.sys.typescale.body-medium`: Text<br>`none`: Slot |


<a id="building-blocks-reveal-element"></a>

## Building blocks/Reveal element

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59106-13386)

![Building blocks/Reveal element](renders/building-blocks-reveal-element.png)

[Dark, redrawn](renders/building-blocks-reveal-element.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Actions | variant | 1 | 1, 2, 3 |
| Type | variant | Initiate reveal | Initiate reveal, Revealed, Swipe action |

### Anatomy

Default variant (Actions=1, Type=Initiate reveal), sizes are width × height.

```text
Building blocks/Reveal element 8×48 [row, padding 0 0 0 0, gap 2]
  Reveal element 01 8×48 [row, padding 10 10 10 10, gap 10]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Actions × Type | 9 values, see tokens file |
| root | height |  | `48` |
| root | layout.gap |  | `2` |
| Reveal element 03 | width | Actions × Type | `none`: 1 \| Initiate reveal; 1 \| Revealed; 1 \| Swipe action; 2 \| Revealed; 2 \| Swipe action; 2 \| Initiate reveal<br>`48`: 3 \| Revealed<br>`8`: 3 \| Swipe action; 3 \| Initiate reveal |
| Reveal element 03 | height | Actions | `none`: 1; 2<br>`48`: 3 |
| Reveal element 03 | layout.padding | Actions × Type | `none`: 1 \| Initiate reveal; 1 \| Revealed; 1 \| Swipe action; 2 \| Revealed; 2 \| Swipe action; 2 \| Initiate reveal<br>`0 0 0 0`: 3 \| Revealed<br>`10 10 10 10`: 3 \| Swipe action; 3 \| Initiate reveal |
| Reveal element 03 | layout.gap | Actions × Type | `none`: 1 \| Initiate reveal; 1 \| Revealed; 1 \| Swipe action; 2 \| Revealed; 2 \| Swipe action; 2 \| Initiate reveal<br>`0`: 3 \| Revealed<br>`10`: 3 \| Swipe action; 3 \| Initiate reveal |
| Reveal element 03 | shape | Actions × Type | `none`: 7 combinations<br>`30`: 3 \| Swipe action; 3 \| Initiate reveal |
| Reveal element 03 | fill | Actions × Type | `none`: 7 combinations<br>`md.sys.color.secondary-container`: 3 \| Swipe action; 3 \| Initiate reveal |
| Reveal element 02 | width | Actions × Type | `none`: 1 \| Initiate reveal; 1 \| Revealed; 1 \| Swipe action<br>`48`: 2 \| Revealed; 3 \| Revealed<br>`8`: 2 \| Swipe action; 3 \| Swipe action; 2 \| Initiate reveal; 3 \| Initiate reveal |
| Reveal element 02 | height | Actions | `none`: 1<br>`48`: 2; 3 |
| Reveal element 02 | layout.padding | Actions × Type | `none`: 1 \| Initiate reveal; 1 \| Revealed; 1 \| Swipe action<br>`0 0 0 0`: 2 \| Revealed; 3 \| Revealed<br>`10 10 10 10`: 2 \| Swipe action; 3 \| Swipe action; 2 \| Initiate reveal; 3 \| Initiate reveal |
| Reveal element 02 | layout.gap | Actions × Type | `none`: 1 \| Initiate reveal; 1 \| Revealed; 1 \| Swipe action<br>`0`: 2 \| Revealed; 3 \| Revealed<br>`10`: 2 \| Swipe action; 3 \| Swipe action; 2 \| Initiate reveal; 3 \| Initiate reveal |
| Reveal element 02 | shape | Actions × Type | `none`: 1 \| Initiate reveal; 1 \| Revealed; 1 \| Swipe action; 2 \| Revealed; 3 \| Revealed<br>`30`: 2 \| Swipe action; 3 \| Swipe action; 2 \| Initiate reveal; 3 \| Initiate reveal |
| Reveal element 02 | fill | Actions × Type | `none`: 1 \| Initiate reveal; 1 \| Revealed; 1 \| Swipe action; 2 \| Revealed; 3 \| Revealed<br>`md.sys.color.secondary-container`: 2 \| Swipe action; 3 \| Swipe action; 2 \| Initiate reveal; 3 \| Initiate reveal |
| Reveal element 01 | width | Actions × Type | `8`: 1 \| Initiate reveal; 2 \| Initiate reveal; 3 \| Initiate reveal<br>`52`: 1 \| Revealed<br>`120`: 1 \| Swipe action; 2 \| Swipe action; 3 \| Swipe action<br>`48`: 2 \| Revealed; 3 \| Revealed |
| Reveal element 01 | layout.padding | Type | `10 10 10 10`: Initiate reveal<br>`0 0 0 0`: Revealed; Swipe action |
| Reveal element 01 | layout.gap | Type | `10`: Initiate reveal<br>`0`: Revealed; Swipe action |
| Reveal element 01 | shape | Type | `30`: Initiate reveal<br>`none`: Revealed; Swipe action |
| Reveal element 01 | fill | Type | `md.sys.color.primary`: Initiate reveal<br>`none`: Revealed; Swipe action |


<a id="building-blocks-list-item-accordion-buttton"></a>

## Building blocks/List item/Accordion buttton

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59106-13414)

![Building blocks/List item/Accordion buttton](renders/building-blocks-list-item-accordion-buttton.png)

[Dark, redrawn](renders/building-blocks-list-item-accordion-buttton.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Type | variant | Expand | Expand, Collapse |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |

### Anatomy

Default variant (Type=Expand, State=Enabled), sizes are width × height.

```text
Building blocks/List item/Accordion buttton 32×40 [row, padding 0 0 0 0, gap 8]
  Content 32×32 [column, padding 0 0 0 0, gap 0]
    State-layer 32×32 [row, padding 0 0 0 0, gap 0]
      Icon 20×20 icon:keyboard_arrow_down
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `32` |
| root | height |  | `40` |
| root | layout.gap |  | `8` |
| root | minWidth |  | `32` |
| root | shape |  | `60` |
| root | fill | Type × State | `md.sys.color.surface`: Expand \| Enabled<br>`none`: Expand \| Hovered; Expand \| Focused; Expand \| Pressed; Collapse \| Hovered; Collapse \| Focused; Collapse \| Pressed<br>`md.sys.color.surface-container`: Collapse \| Enabled |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused<br>`8`: Pressed |
| Content/State-layer | width |  | `32` |
| Content/State-layer | height |  | `32` |
| Content/State-layer | fill | State | `none`: Enabled<br>`md.sys.color.on-surface-variant@8%`: Hovered; Pressed<br>`md.sys.color.on-surface-variant@10%`: Focused |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | State | `none`: Enabled; Hovered; Focused<br>`md.sys.color.on-surface-variant@10%`: Pressed |
| Content/State-layer/Icon | width |  | `20` |
| Content/State-layer/Icon | height |  | `20` |
| Content/State-layer/Icon | icon.color |  | `md.sys.color.on-surface-variant` |


<a id="building-blocks-monogram"></a>

## .Building Blocks/Monogram

Profile avatar 
-- 
To use an image, hide the Initial layer and insert an image fill into the Background

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-70952)

![.Building Blocks/Monogram](renders/building-blocks-monogram.png)

[Dark, redrawn](renders/building-blocks-monogram.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Monogram 40×40
  Initial 40×40 "A"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `40` |
| root | shape |  | `full (100)` |
| root | fill |  | `md.sys.color.primary-container` |
| Initial | fill |  | `md.sys.color.on-primary-container` |
| Initial | typography |  | `md.sys.typescale.title-medium` |


<a id="building-blocks-state-layer-2-hovered"></a>

## Building Blocks/state-layer/2. hovered

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-70955)

![Building Blocks/state-layer/2. hovered](renders/building-blocks-state-layer-2-hovered.png)

[Dark, redrawn](renders/building-blocks-state-layer-2-hovered.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Building Blocks/state-layer/2. hovered 40×40
  Rectangle 1 40×40
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `40` |
| Rectangle 1 | fill |  | `md.sys.color.on-surface@8%` |


<a id="building-blocks-state-layer-1-enabled"></a>

## Building Blocks/state-layer/1. enabled

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-70957)

![Building Blocks/state-layer/1. enabled](renders/building-blocks-state-layer-1-enabled.png)

[Dark, redrawn](renders/building-blocks-state-layer-1-enabled.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Building Blocks/state-layer/1. enabled 40×40
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `40` |


<a id="building-blocks-state-layer-3-focused"></a>

## Building Blocks/state-layer/3. focused

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-70958)

![Building Blocks/state-layer/3. focused](renders/building-blocks-state-layer-3-focused.png)

[Dark, redrawn](renders/building-blocks-state-layer-3-focused.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show focus indicator | boolean | false |  |

### Anatomy

Default variant, sizes are width × height.

```text
Building Blocks/state-layer/3. focused 40×40
  Rectangle 2 40×40
  Focus indicator 34×34 → Focus indicator (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `40` |
| Rectangle 2 | fill |  | `md.sys.color.on-surface@10%` |
| Focus indicator | width |  | `34` |
| Focus indicator | height |  | `34` |
| Focus indicator | shape |  | `12` |
| Focus indicator | stroke |  | `md.sys.color.secondary` |
| Focus indicator | stroke.width |  | `3` |


<a id="building-blocks-state-layer-4-pressed"></a>

## Building Blocks/state-layer/4. pressed

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-70960)

![Building Blocks/state-layer/4. pressed](renders/building-blocks-state-layer-4-pressed.png)

[Dark, redrawn](renders/building-blocks-state-layer-4-pressed.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Building Blocks/state-layer/4. pressed 40×40
  Rectangle 3 40×40
  Ripple 42×27
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `40` |
| Rectangle 3 | fill |  | `md.sys.color.on-surface@8%` |
| Ripple | fill |  | `md.sys.color.on-surface@8%` |


<a id="building-blocks-state-layer-5-dragged"></a>

## Building Blocks/state-layer/5. dragged

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-70963)

![Building Blocks/state-layer/5. dragged](renders/building-blocks-state-layer-5-dragged.png)

[Dark, redrawn](renders/building-blocks-state-layer-5-dragged.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Building Blocks/state-layer/5. dragged 40×40
  Rectangle 4 40×40
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `40` |
| root | fill |  | `md.sys.color.surface` |
| root | elevation |  | `md.sys.elevation.level5` |
| Rectangle 4 | fill |  | `md.sys.color.on-surface@16%` |


<a id="building-blocks-image-thumbnail"></a>

## .Building Blocks/image-Thumbnail

Image thumbnail 
-- 
Replace fill with Image Fill of your choice

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-70966)

![.Building Blocks/image-Thumbnail](renders/building-blocks-image-thumbnail.png)

[Dark, redrawn](renders/building-blocks-image-thumbnail.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/image-Thumbnail 56×56 [row, padding 0 0 0 0, gap 10]
  Thumbnail 56×56
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `56` |
| root | height |  | `56` |
| root | layout.gap |  | `10` |
| Thumbnail | fill |  | `md.sys.color.surface-container-high + image(FIT)` |


<a id="building-blocks-video-thumbnail"></a>

## .Building Blocks/video-Thumbnail

Image thumbnail 
-- 
Replace fill with Image Fill of your choice

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51964-70968)

![.Building Blocks/video-Thumbnail](renders/building-blocks-video-thumbnail.png)

[Dark, redrawn](renders/building-blocks-video-thumbnail.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/video-Thumbnail 114×64 [column, padding 0 0 0 0, gap 10]
  Thumbnail 114×64
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `114` |
| root | height |  | `64` |
| root | layout.gap |  | `10` |
| Thumbnail | fill |  | `md.sys.color.surface-container-high + image(FIT)` |


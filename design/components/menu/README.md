# Menu

Figma page: [Menu](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14250) · 18 components · 69 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Menu](#menu) | current | 6 | [spec](specs/menu.spec.json) | [tokens](tokens/menu.tokens.json) |
| [Menu item/Standard](#menu-item-standard) | current | 11 | [spec](specs/menu-item-standard.spec.json) | [tokens](tokens/menu-item-standard.tokens.json) |
| [Menu item/Vibrant](#menu-item-vibrant) | current | 11 | [spec](specs/menu-item-vibrant.spec.json) | [tokens](tokens/menu-item-vibrant.tokens.json) |
| [Menu with Text field - Example 1](#menu-with-text-field-example-1) | baseline (superseded) | 1 | [spec](specs/menu-with-text-field-example-1.spec.json) | [tokens](tokens/menu-with-text-field-example-1.tokens.json) |
| [Menu with Text field - Example 2](#menu-with-text-field-example-2) | baseline (superseded) | 1 | [spec](specs/menu-with-text-field-example-2.spec.json) | [tokens](tokens/menu-with-text-field-example-2.tokens.json) |
| [Menu - Icon button Example](#menu-icon-button-example) | baseline (superseded) | 1 | [spec](specs/menu-icon-button-example.spec.json) | [tokens](tokens/menu-icon-button-example.tokens.json) |
| [Menu (baseline)](#menu-baseline) | baseline (superseded) | 3 | [spec](specs/menu-baseline.spec.json) | [tokens](tokens/menu-baseline.tokens.json) |
| [.Building Blocks/Leading element](#building-blocks-leading-element-2) | current building block | 3 | [spec](specs/building-blocks-leading-element-2.spec.json) | [tokens](tokens/building-blocks-leading-element-2.tokens.json) |
| [.Building Blocks/Content](#building-blocks-content) | current building block | 2 | [spec](specs/building-blocks-content.spec.json) | [tokens](tokens/building-blocks-content.tokens.json) |
| [.Building Blocks/Trailing element](#building-blocks-trailing-element-2) | current building block | 4 | [spec](specs/building-blocks-trailing-element-2.spec.json) | [tokens](tokens/building-blocks-trailing-element-2.tokens.json) |
| [.Building Blocks/Label-basic](#building-blocks-label-basic) | current building block | 1 | [spec](specs/building-blocks-label-basic.spec.json) | [tokens](tokens/building-blocks-label-basic.tokens.json) |
| [.Building Blocks/Label-vibrant](#building-blocks-label-vibrant) | current building block | 1 | [spec](specs/building-blocks-label-vibrant.spec.json) | [tokens](tokens/building-blocks-label-vibrant.tokens.json) |
| [Building Blocks/Menu list item](#building-blocks-menu-list-item) | baseline (superseded) building block | 5 | [spec](specs/building-blocks-menu-list-item.spec.json) | [tokens](tokens/building-blocks-menu-list-item.tokens.json) |
| [Building Blocks/Menu list item: -2 density](#building-blocks-menu-list-item-2-density) | baseline (superseded) building block | 5 | [spec](specs/building-blocks-menu-list-item-2-density.spec.json) | [tokens](tokens/building-blocks-menu-list-item-2-density.tokens.json) |
| [Building Blocks/Menu list item: -4 density](#building-blocks-menu-list-item-4-density) | baseline (superseded) building block | 5 | [spec](specs/building-blocks-menu-list-item-4-density.spec.json) | [tokens](tokens/building-blocks-menu-list-item-4-density.tokens.json) |
| [Building Blocks/Leading element](#building-blocks-leading-element) | baseline (superseded) building block | 3 | [spec](specs/building-blocks-leading-element.spec.json) | [tokens](tokens/building-blocks-leading-element.tokens.json) |
| [Building Blocks/Trailing element](#building-blocks-trailing-element) | baseline (superseded) building block | 3 | [spec](specs/building-blocks-trailing-element.spec.json) | [tokens](tokens/building-blocks-trailing-element.tokens.json) |
| [Building Blocks/Trailing element-selected](#building-blocks-trailing-element-selected) | baseline (superseded) building block | 3 | [spec](specs/building-blocks-trailing-element-selected.spec.json) | [tokens](tokens/building-blocks-trailing-element-selected.tokens.json) |

<a id="menu"></a>

## Menu

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58966-3975)

![Menu](renders/menu.png)

[Dark, redrawn](renders/menu.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show scrollbar | boolean | false |  |
| Show section label | boolean | false |  |
| List 1 content | slot |  |  |
| List 2 content | slot |  |  |
| List 3 content | slot |  |  |
| Theme | variant | Standard | Standard, Vibrant |
| Groups | variant | 1 | 1, 2, 3 |

### Anatomy

Default variant (Theme=Standard, Groups=1), sizes are width × height.

```text
Menu 208×292 [row, padding 0 0 0 0, gap 0]
  List 1 content 208×292 [column, padding 2 0 2 0, gap 0]
    Label 01 - First 208×32 → .Building Blocks/Label-basic [column, padding 0 4 0 4, gap 2] (hidden)
    Menu-item 01 - First 208×48 → Menu item/Standard [column, padding 2 4 2 4, gap 4]
    Menu-item 02 208×48 → Menu item/Standard [column, padding 2 4 2 4, gap 4]
    Menu-item 03 208×48 → Menu item/Standard [column, padding 2 4 2 4, gap 4]
    Menu-item 04 208×48 → Menu item/Standard [column, padding 2 4 2 4, gap 4]
    Menu-item 05 208×48 → Menu item/Standard [column, padding 2 4 2 4, gap 4]
    Menu-item 06 192×48 → Menu item/Standard [column, padding 2 4 2 4, gap 4] (hidden)
    Label 02 208×32 → .Building Blocks/Label-basic [column, padding 0 4 0 4, gap 2] (hidden)
    Menu-item 07 208×46 → Menu item/Standard [column, padding 2 4 2 4, gap 4] (hidden)
    Menu-item 08 208×46 → Menu item/Standard [column, padding 2 4 2 4, gap 4] (hidden)
    Menu-item 09 208×46 → Menu item/Standard [column, padding 2 4 2 4, gap 4] (hidden)
    Menu-item 10 208×46 → Menu item/Standard [column, padding 2 4 2 4, gap 4] (hidden)
    Menu-item 11 208×46 → Menu item/Standard [column, padding 2 4 2 4, gap 4] (hidden)
    Menu-item 12 - Last 208×48 → Menu item/Standard [column, padding 2 4 2 4, gap 4]
  Scrollbar 12×292 (hidden)
    Scrollbar 4×170
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `208` |
| root | height | Theme × Groups | `598`: Vibrant \| 3<br>`394`: Vibrant \| 2; Standard \| 2<br>`292`: Vibrant \| 1; Standard \| 1<br>`592`: Standard \| 3 |
| root | layout.gap | Groups | `0`: 1<br>`2`: 2; 3 |
| root | shape |  | `md.sys.shape.corner.large (16)` |
| root | elevation |  | `md.sys.elevation.level3` |
| root | fill | Theme × Groups | `none`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`md.sys.color.tertiary-container`: Vibrant \| 1<br>`md.sys.color.surface-container-low`: Standard \| 1 |
| List 1 content | height | Groups | `292`: 1<br>`196`: 2; 3 |
| List 1 content | layout.padding |  | `2 0 2 0` |
| List 1 content | shape | Theme × Groups | `md.sys.shape.corner.small (8)`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`8`: Vibrant \| 1<br>`none`: Standard \| 1 |
| List 1 content | fill | Theme × Groups | `md.sys.color.tertiary-container`: Vibrant \| 3; Vibrant \| 2<br>`none`: Vibrant \| 1; Standard \| 1<br>`md.sys.color.surface-container-low`: Standard \| 3; Standard \| 2 |
| List 1 content/Label 01 - First | layout.padding |  | `0 4 0 4` |
| List 1 content/Label 01 - First | layout.gap |  | `2` |
| List 1 content/Label 01 - First | minWidth |  | `48` |
| List 1 content/Label 01 - First | minHeight |  | `32` |
| List 1 content/Label 01 - First | shape | Theme × Groups | `4`: Vibrant \| 3; Vibrant \| 2; Vibrant \| 1; Standard \| 3; Standard \| 2<br>`md.sys.shape.corner.extra-small (4)`: Standard \| 1 |
| List 1 content/Label 01 - First | fill | Theme | `md.sys.color.tertiary-container`: Vibrant<br>`md.sys.color.surface-container-low`: Standard |
| List 1 content/Menu-item 01 - First | layout.padding |  | `2 4 2 4` |
| List 1 content/Menu-item 01 - First | layout.gap |  | `4` |
| List 1 content/Menu-item 01 - First | minWidth |  | `48` |
| List 1 content/Menu-item 01 - First | fill | Theme | `md.sys.color.tertiary-container`: Vibrant<br>`md.sys.color.surface-container-low`: Standard |
| List 1 content/Menu-item 02 | layout.padding |  | `2 4 2 4` |
| List 1 content/Menu-item 02 | layout.gap |  | `4` |
| List 1 content/Menu-item 02 | minWidth |  | `48` |
| List 1 content/Menu-item 02 | fill | Theme | `md.sys.color.tertiary-container`: Vibrant<br>`md.sys.color.surface-container-low`: Standard |
| List 1 content/Menu-item 03 | layout.padding |  | `2 4 2 4` |
| List 1 content/Menu-item 03 | layout.gap |  | `4` |
| List 1 content/Menu-item 03 | minWidth |  | `48` |
| List 1 content/Menu-item 03 | fill | Theme | `md.sys.color.tertiary-container`: Vibrant<br>`md.sys.color.surface-container-low`: Standard |
| List 1 content/Menu-item 04 | layout.padding |  | `2 4 2 4` |
| List 1 content/Menu-item 04 | layout.gap |  | `4` |
| List 1 content/Menu-item 04 | minWidth |  | `48` |
| List 1 content/Menu-item 04 | fill | Theme | `md.sys.color.tertiary-container`: Vibrant<br>`md.sys.color.surface-container-low`: Standard |
| List 1 content/Menu-item 05 | layout.padding |  | `2 4 2 4` |
| List 1 content/Menu-item 05 | layout.gap |  | `4` |
| List 1 content/Menu-item 05 | minWidth |  | `48` |
| List 1 content/Menu-item 05 | fill | Theme | `md.sys.color.tertiary-container`: Vibrant<br>`md.sys.color.surface-container-low`: Standard |
| List 1 content/Menu-item 06 | width | Groups | `192`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 06 | height | Groups | `48`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 06 | layout.padding | Groups | `2 4 2 4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 06 | layout.gap | Groups | `4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 06 | minWidth | Groups | `48`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 06 | fill | Theme × Groups | `none`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`md.sys.color.tertiary-container`: Vibrant \| 1<br>`md.sys.color.surface-container-low`: Standard \| 1 |
| List 1 content/Label 02 | width | Groups | `208`: 1<br>`none`: 2; 3 |
| List 1 content/Label 02 | height | Groups | `32`: 1<br>`none`: 2; 3 |
| List 1 content/Label 02 | layout.padding | Groups | `0 4 0 4`: 1<br>`none`: 2; 3 |
| List 1 content/Label 02 | layout.gap | Groups | `2`: 1<br>`none`: 2; 3 |
| List 1 content/Label 02 | minWidth | Groups | `48`: 1<br>`none`: 2; 3 |
| List 1 content/Label 02 | minHeight | Groups | `32`: 1<br>`none`: 2; 3 |
| List 1 content/Label 02 | shape | Theme × Groups | `none`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`4`: Vibrant \| 1<br>`md.sys.shape.corner.extra-small (4)`: Standard \| 1 |
| List 1 content/Label 02 | fill | Theme × Groups | `none`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`md.sys.color.tertiary-container`: Vibrant \| 1<br>`md.sys.color.surface-container-low`: Standard \| 1 |
| List 1 content/Menu-item 07 | width | Groups | `208`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 07 | height | Groups | `46`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 07 | layout.padding | Groups | `2 4 2 4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 07 | layout.gap | Groups | `4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 07 | minWidth | Groups | `48`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 07 | fill | Theme × Groups | `none`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`md.sys.color.tertiary-container`: Vibrant \| 1<br>`md.sys.color.surface-container-low`: Standard \| 1 |
| List 1 content/Menu-item 08 | width | Groups | `208`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 08 | height | Groups | `46`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 08 | layout.padding | Groups | `2 4 2 4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 08 | layout.gap | Groups | `4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 08 | minWidth | Groups | `48`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 08 | fill | Theme × Groups | `none`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`md.sys.color.tertiary-container`: Vibrant \| 1<br>`md.sys.color.surface-container-low`: Standard \| 1 |
| List 1 content/Menu-item 09 | width | Groups | `208`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 09 | height | Groups | `46`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 09 | layout.padding | Groups | `2 4 2 4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 09 | layout.gap | Groups | `4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 09 | minWidth | Groups | `48`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 09 | fill | Theme × Groups | `none`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`md.sys.color.tertiary-container`: Vibrant \| 1<br>`md.sys.color.surface-container-low`: Standard \| 1 |
| List 1 content/Menu-item 10 | width | Groups | `208`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 10 | height | Groups | `46`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 10 | layout.padding | Groups | `2 4 2 4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 10 | layout.gap | Groups | `4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 10 | minWidth | Groups | `48`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 10 | fill | Theme × Groups | `none`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`md.sys.color.tertiary-container`: Vibrant \| 1<br>`md.sys.color.surface-container-low`: Standard \| 1 |
| List 1 content/Menu-item 11 | width | Groups | `208`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 11 | height | Groups | `46`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 11 | layout.padding | Groups | `2 4 2 4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 11 | layout.gap | Groups | `4`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 11 | minWidth | Groups | `48`: 1<br>`none`: 2; 3 |
| List 1 content/Menu-item 11 | fill | Theme × Groups | `none`: Vibrant \| 3; Vibrant \| 2; Standard \| 3; Standard \| 2<br>`md.sys.color.tertiary-container`: Vibrant \| 1<br>`md.sys.color.surface-container-low`: Standard \| 1 |

122 more rows in [tokens/menu.tokens.json](tokens/menu.tokens.json).


<a id="menu-item-standard"></a>

## Menu item/Standard

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58966-4100)

![Menu item/Standard](renders/menu-item-standard.png)

[Dark, redrawn](renders/menu-item-standard.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show leading element | boolean | true |  |
| Show trailing element | boolean | true |  |
| Show divider | boolean | false |  |
| Show focus indicator | boolean | false |  |
| Content | slot |  |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled, Active |
| Selected | variant | False | False, True |

### Anatomy

Default variant (State=Enabled, Selected=False), sizes are width × height.

```text
Menu item/Standard 228×48 [column, padding 2 4 2 4, gap 4]
  Content 220×44 [column, padding 0 0 0 0, gap 10]
    State Layer 220×44 [row, padding 12 12 12 12, gap 8]
      Leading element 20×20 → .Building Blocks/Leading element [row, padding 0 0 0 0, gap 8]
      Content 140×20 [column, padding 0 0 0 0, gap 0]
        Content 140×20 → .Building Blocks/Content [column, padding 0 0 0 0, gap 0]
      Trailing element 20×20 → .Building Blocks/Trailing element [row, padding 0 0 0 0, gap 8]
  Divider 220×4 → Horizontal/Middle-inset [column, padding 2 8 2 8, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `228` |
| root | height |  | `48` |
| root | layout.padding |  | `2 4 2 4` |
| root | layout.gap |  | `4` |
| root | minWidth |  | `48` |
| root | fill |  | `md.sys.color.surface-container-low` |
| Content | layout.gap |  | `10` |
| Content | shape | Selected | `md.sys.shape.corner.extra-small (4)`: False<br>`md.sys.shape.corner.medium (12)`: True |
| Content | fill | State × Selected | `none`: 7 combinations<br>`md.sys.color.tertiary-container`: Enabled \| True; Hovered \| True; Focused \| True; Pressed \| True |
| Content/State Layer | width |  | `220` |
| Content/State Layer | height |  | `44` |
| Content/State Layer | layout.padding |  | `12 12 12 12` |
| Content/State Layer | layout.gap |  | `8` |
| Content/State Layer | minWidth |  | `48` |
| Content/State Layer | shape | Selected | `md.sys.shape.corner.extra-small (4)`: False<br>`md.sys.shape.corner.medium (12)`: True |
| Content/State Layer | fill | State × Selected | `none`: Enabled \| False; Enabled \| True; Disabled \| False; Disabled \| True<br>`md.sys.color.on-surface@8%`: Hovered \| False; Pressed \| False; Active \| False<br>`md.sys.color.on-tertiary-container@8%`: Hovered \| True; Focused \| True; Pressed \| True<br>`md.sys.color.on-surface@10%`: Focused \| False |
| Content/State Layer/Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled; Active<br>`224`: Focused |
| Content/State Layer/Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled; Active<br>`48`: Focused |
| Content/State Layer/Focus indicator | shape | State × Selected | `none`: 9 combinations<br>`6`: Focused \| False<br>`14`: Focused \| True |
| Content/State Layer/Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled; Active<br>`md.sys.color.secondary`: Focused |
| Content/State Layer/Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled; Active<br>`2`: Focused |
| Content/State Layer/Leading element | layout.gap |  | `8` |
| Content/State Layer/Leading element | opacity | State | `none`: Enabled; Hovered; Focused; Pressed; Active<br>`0.38`: Disabled |
| Content/State Layer/Trailing element | layout.gap |  | `8` |
| Content/State Layer/Trailing element | opacity | State | `none`: Enabled; Hovered; Focused; Pressed; Active<br>`0.38`: Disabled |
| Content/State Layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled; Active<br>`183.5`: Pressed |
| Content/State Layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled; Active<br>`29`: Pressed |
| Content/State Layer/Ripple | fill | State × Selected | `none`: 9 combinations<br>`md.sys.color.on-surface@10%`: Pressed \| False<br>`md.sys.color.on-tertiary-container@8%`: Pressed \| True |
| Divider | width |  | `220` |
| Divider | height |  | `4` |
| Divider | layout.padding |  | `2 8 2 8` |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 300ms | ease-in-and-out |
| on hover | State: Enabled → Hovered | 300ms | ease-out |
| on press | State: Hovered → Pressed | 300ms | ease-out |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 300ms | ease-out |

<a id="menu-item-vibrant"></a>

## Menu item/Vibrant

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58966-4171)

![Menu item/Vibrant](renders/menu-item-vibrant.png)

[Dark, redrawn](renders/menu-item-vibrant.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show leading element | boolean | true |  |
| Show trailing element | boolean | true |  |
| Show divider | boolean | false |  |
| Show focus indicator | boolean | false |  |
| Content | slot |  |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled, Active |
| Selected | variant | False | False, True |

### Anatomy

Default variant (State=Enabled, Selected=False), sizes are width × height.

```text
Menu item/Vibrant 228×48 [column, padding 2 4 2 4, gap 4]
  Container 220×44 [column, padding 0 0 0 0, gap auto]
    State Layer 220×44 [row, padding 12 12 12 12, gap 8]
      Leading element 20×20 → .Building Blocks/Leading element [row, padding 0 0 0 0, gap 8]
      Content 140×20 [column, padding 0 0 0 0, gap 0]
        Content 140×20 → .Building Blocks/Content [column, padding 0 0 0 0, gap 0]
      Trailing element 20×20 → .Building Blocks/Trailing element [row, padding 0 0 0 0, gap 8]
  Divider 220×4 → Horizontal/Middle-inset [column, padding 2 8 2 8, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `228` |
| root | height |  | `48` |
| root | layout.padding |  | `2 4 2 4` |
| root | layout.gap |  | `4` |
| root | minWidth |  | `48` |
| root | fill |  | `md.sys.color.tertiary-container` |
| Container | width |  | `220` |
| Container | height |  | `44` |
| Container | layout.gap |  | `auto` |
| Container | shape | Selected | `md.sys.shape.corner.extra-small (4)`: False<br>`md.sys.shape.corner.medium (12)`: True |
| Container | fill | Selected | `none`: False<br>`md.sys.color.tertiary`: True |
| Container/State Layer | width |  | `220` |
| Container/State Layer | height |  | `44` |
| Container/State Layer | layout.padding |  | `12 12 12 12` |
| Container/State Layer | layout.gap |  | `8` |
| Container/State Layer | minWidth |  | `48` |
| Container/State Layer | shape | Selected | `md.sys.shape.corner.extra-small (4)`: False<br>`md.sys.shape.corner.medium (12)`: True |
| Container/State Layer | fill | State × Selected | `none`: Enabled \| False; Disabled \| False<br>`md.sys.color.tertiary`: Enabled \| True; Disabled \| True<br>`md.sys.color.on-tertiary@8%`: Hovered \| False; Hovered \| True; Pressed \| False; Pressed \| True; Active \| False<br>`md.sys.color.on-tertiary-container@10%`: Focused \| False<br>`md.sys.color.on-tertiary@10%`: Focused \| True |
| Container/State Layer/Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled; Active<br>`224`: Focused |
| Container/State Layer/Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled; Active<br>`48`: Focused |
| Container/State Layer/Focus indicator | shape | State × Selected | `none`: 9 combinations<br>`6`: Focused \| False<br>`14`: Focused \| True |
| Container/State Layer/Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled; Active<br>`md.sys.color.secondary`: Focused |
| Container/State Layer/Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled; Active<br>`2`: Focused |
| Container/State Layer/Leading element | layout.gap |  | `8` |
| Container/State Layer/Leading element | opacity | State | `none`: Enabled; Hovered; Focused; Pressed; Active<br>`0.38`: Disabled |
| Container/State Layer/Trailing element | layout.gap |  | `8` |
| Container/State Layer/Trailing element | opacity | State | `none`: Enabled; Hovered; Focused; Pressed; Active<br>`0.38`: Disabled |
| Container/State Layer/Ripple | width | State × Selected | `none`: 9 combinations<br>`183.5`: Pressed \| False<br>`184`: Pressed \| True |
| Container/State Layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled; Active<br>`29`: Pressed |
| Container/State Layer/Ripple | fill | State × Selected | `none`: 9 combinations<br>`md.sys.color.on-tertiary-container@10%`: Pressed \| False<br>`md.sys.color.on-tertiary@10%`: Pressed \| True |
| Divider | width |  | `220` |
| Divider | height |  | `4` |
| Divider | layout.padding |  | `2 8 2 8` |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | instant |  |
| on hover | State: Enabled → Hovered | 300ms | ease-out |
| on press | State: Hovered → Pressed | instant |  |
| mouse leave | State: Pressed → Enabled | 200ms | ease-out |

<a id="menu-with-text-field-example-1"></a>

## Menu with Text field - Example 1

This is an example of the Menu in use. Menus display a list of choices on a temporary surface. They appear when users interact with a button, action, or other control.  

🛠 Additional options 
Menu list item - can be edited by selecting individual list item and  selecting wether it is enabled, selected, and has a divider from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-37013) · [Guidelines](https://m3.material.io/components/menus/overview)

![Menu with Text field - Example 1](renders/menu-with-text-field-example-1.png)

[Dark, redrawn](renders/menu-with-text-field-example-1.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Menu with Text field - Example 1 200×304 [column, padding 8 0 0 0, gap 0]
  Text field 200×56 → Text field [column, padding 0 0 0 0, gap 0]
  Menu (baseline) 200×240 → Menu (baseline) [row, padding 8 0 8 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `200` |
| root | height |  | `304` |
| root | layout.padding |  | `8 0 0 0` |
| Text field | shape |  | `4 4 0 0` |
| Menu (baseline) | layout.padding |  | `8 0 8 0` |
| Menu (baseline) | minWidth |  | `112` |
| Menu (baseline) | maxWidth |  | `280` |
| Menu (baseline) | shape |  | `4` |
| Menu (baseline) | fill |  | `md.sys.color.surface-container` |
| Menu (baseline) | elevation |  | `md.sys.elevation.level2` |


<a id="menu-with-text-field-example-2"></a>

## Menu with Text field - Example 2

This is an example of the Menu in use. Menus display a list of choices on a temporary surface. They appear when users interact with a button, action, or other control.  

🛠 Additional options 
Menu list item - can be edited by selecting individual list item and  selecting wether it is enabled, selected, and has a divider from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-37016) · [Guidelines](https://m3.material.io/components/menus/overview)

![Menu with Text field - Example 2](renders/menu-with-text-field-example-2.png)

[Dark, redrawn](renders/menu-with-text-field-example-2.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Menu with Text field - Example 2 200×304 [column, padding 8 0 0 0, gap 0]
  Text field 200×56 → Text field [column, padding 0 0 0 0, gap 0]
  Menu (baseline) 200×240 → Menu (baseline) [row, padding 8 0 8 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `200` |
| root | height |  | `304` |
| root | layout.padding |  | `8 0 0 0` |
| Text field | shape |  | `4 4 0 0` |
| Menu (baseline) | layout.padding |  | `8 0 8 0` |
| Menu (baseline) | minWidth |  | `112` |
| Menu (baseline) | maxWidth |  | `280` |
| Menu (baseline) | shape |  | `4` |
| Menu (baseline) | fill |  | `md.sys.color.surface-container` |
| Menu (baseline) | elevation |  | `md.sys.elevation.level2` |


<a id="menu-icon-button-example"></a>

## Menu - Icon button Example

This is an example of the Menu in use. Menus display a list of choices on a temporary surface. They appear when users interact with a button, action, or other control.  

🛠 Additional options 
Menu list item - can be edited by selecting individual list item and  selecting wether it is enabled, selected, and has a divider from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-37019) · [Guidelines](https://m3.material.io/components/menus/overview)

![Menu - Icon button Example](renders/menu-icon-button-example.png)

[Dark, redrawn](renders/menu-icon-button-example.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Menu - Icon button Example 200×288 [column, padding 0 0 0 0, gap 0]
  Icon button 48×48 → Icon button [row, padding 0 0 0 0, gap 0]
  Menu (baseline) 200×240 → Menu (baseline) [row, padding 8 0 8 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `200` |
| root | height |  | `288` |
| Icon button | width |  | `48` |
| Icon button | height |  | `48` |
| Menu (baseline) | layout.padding |  | `8 0 8 0` |
| Menu (baseline) | minWidth |  | `112` |
| Menu (baseline) | maxWidth |  | `280` |
| Menu (baseline) | shape |  | `4` |
| Menu (baseline) | fill |  | `md.sys.color.surface-container` |
| Menu (baseline) | elevation |  | `md.sys.elevation.level2` |


<a id="menu-baseline"></a>

## Menu (baseline)

Menus display a list of choices on a temporary surface. They appear when users interact with a button, action, or other control.


🛠 Additional options
Menu list item - can be edited by selecting individual list item and selecting wether it is enabled, selected, and has a divider from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-36963) · [Guidelines](https://m3.material.io/components/menus/overview)

![Menu (baseline)](renders/menu-baseline.png)

[Dark, redrawn](renders/menu-baseline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show scrollbar | boolean | false |  |
| Density | variant | 0 | 0, -2, -4 |

### Anatomy

Default variant (Density=0), sizes are width × height.

```text
Menu (baseline) 200×688 [row, padding 8 0 8 0, gap 0]
  Menu list 200×672 [column, padding 0 0 0 0, gap 0]
    Menu list item 1 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 2 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 3 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 4 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 5 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 6 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 7 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 8 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 9 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 10 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 11 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
    Menu list item 12 200×56 → Building Blocks/Menu list item [column, padding 0 0 0 0, gap 0]
  Scrollbar 12×672 (hidden)
    Scrollbar 4×550
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `200` |
| root | height | Density | `688`: 0<br>`592`: -2<br>`496`: -4 |
| root | layout.padding |  | `8 0 8 0` |
| root | minWidth |  | `112` |
| root | maxWidth |  | `280` |
| root | shape |  | `4` |
| root | fill |  | `md.sys.color.surface-container` |
| root | elevation |  | `md.sys.elevation.level2` |
| Menu list | height | Density | `672`: 0<br>`576`: -2<br>`480`: -4 |
| Menu list/Menu list item 1 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 2 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 3 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 4 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 5 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 6 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 7 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 8 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 9 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 10 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 11 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Menu list/Menu list item 12 | height | Density | `56`: 0<br>`48`: -2<br>`40`: -4 |
| Scrollbar | height | Density | `672`: 0<br>`576`: -2<br>`480`: -4 |
| Scrollbar/Scrollbar | height | Density | `550`: 0<br>`470`: -2<br>`390`: -4 |
| Scrollbar/Scrollbar | shape |  | `full (100)` |
| Scrollbar/Scrollbar | fill |  | `md.sys.color.outline` |


<a id="building-blocks-leading-element-2"></a>

## .Building Blocks/Leading element

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58966-4243)

![.Building Blocks/Leading element](renders/building-blocks-leading-element-2.png)

[Dark, redrawn](renders/building-blocks-leading-element-2.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Content | slot |  |  |
| Type | variant | Indent | Icon, Indent, Slot |

### Anatomy

Default variant (Type=Indent), sizes are width × height.

```text
.Building Blocks/Leading element 20×20 [column, padding 8 8 8 8, gap 8]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type | `20`: Indent; Icon<br>`44`: Slot |
| root | height | Type | `20`: Indent; Icon<br>`36`: Slot |
| root | layout.padding | Type | `8 8 8 8`: Indent<br>`0 0 0 0`: Icon; Slot |
| root | layout.gap |  | `8` |
| Content | width | Type | `none`: Indent; Icon<br>`44`: Slot |
| Content | height | Type | `none`: Indent; Icon<br>`36`: Slot |
| Content | layout.padding | Type | `none`: Indent; Icon<br>`0 0 0 0`: Slot |
| Content | layout.gap | Type | `none`: Indent; Icon<br>`8`: Slot |
| Content/Slot-component | width | Type | `none`: Indent; Icon<br>`44`: Slot |
| Content/Slot-component | height | Type | `none`: Indent; Icon<br>`36`: Slot |
| Content/Slot-component | layout.padding | Type | `none`: Indent; Icon<br>`16 16 16 16`: Slot |
| Content/Slot-component | layout.gap | Type | `none`: Indent; Icon<br>`0`: Slot |
| Content/Slot-component | shape | Type | `none`: Indent; Icon<br>`16`: Slot |
| Content/Slot-component | fill | Type | `none`: Indent; Icon<br>`md.sys.color.primary-container`: Slot |
| Content/Slot-component | stroke | Type | `none`: Indent; Icon<br>`md.sys.color.primary`: Slot |
| Content/Slot-component | stroke.width | Type | `none`: Indent; Icon<br>`2`: Slot |
| Icon | width | Type | `none`: Indent; Slot<br>`20`: Icon |
| Icon | height | Type | `none`: Indent; Slot<br>`20`: Icon |
| Icon | icon.color | Type | `none`: Indent; Slot<br>`md.sys.color.on-surface-variant`: Icon |


<a id="building-blocks-content"></a>

## .Building Blocks/Content

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58966-4249)

![.Building Blocks/Content](renders/building-blocks-content.png)

[Dark, redrawn](renders/building-blocks-content.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show supporting text | boolean | false |  |
| Supporting text | text | Supporting text |  |
| Label text | text | Label |  |
| Content | slot |  |  |
| Type | variant | Text | Text, Slot |

### Anatomy

Default variant (Type=Text), sizes are width × height.

```text
.Building Blocks/Content 62.5×20 [column, padding 0 0 0 0, gap 0]
  Label 62.5×20 "Label"
  Supporting text 62.5×16 "Supporting text" (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `62.5` |
| root | height | Type | `20`: Text<br>`36`: Slot |
| Content | width | Type | `none`: Text<br>`62.5`: Slot |
| Content | height | Type | `none`: Text<br>`36`: Slot |
| Content | layout.padding | Type | `none`: Text<br>`0 0 0 0`: Slot |
| Content | layout.gap | Type | `none`: Text<br>`0`: Slot |
| Content/Slot-component | width | Type | `none`: Text<br>`62.5`: Slot |
| Content/Slot-component | height | Type | `none`: Text<br>`36`: Slot |
| Content/Slot-component | layout.padding | Type | `none`: Text<br>`16 16 16 16`: Slot |
| Content/Slot-component | layout.gap | Type | `none`: Text<br>`0`: Slot |
| Content/Slot-component | shape | Type | `none`: Text<br>`16`: Slot |
| Content/Slot-component | fill | Type | `none`: Text<br>`md.sys.color.primary-container`: Slot |
| Content/Slot-component | stroke | Type | `none`: Text<br>`md.sys.color.primary`: Slot |
| Content/Slot-component | stroke.width | Type | `none`: Text<br>`2`: Slot |
| Label | fill | Type | `md.sys.color.on-surface`: Text<br>`none`: Slot |
| Label | typography | Type | `md.sys.typescale.label-large`: Text<br>`none`: Slot |
| Supporting text | fill | Type | `md.sys.color.on-surface-variant`: Text<br>`none`: Slot |
| Supporting text | typography | Type | `md.sys.typescale.body-small`: Text<br>`none`: Slot |


<a id="building-blocks-trailing-element-2"></a>

## .Building Blocks/Trailing element

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58966-4255)

![.Building Blocks/Trailing element](renders/building-blocks-trailing-element-2.png)

[Dark, redrawn](renders/building-blocks-trailing-element-2.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | arrow_right |  |
| Show trailing text | boolean | true |  |
| Trailing text | text | ⌘C |  |
| Content | slot |  |  |
| Type | variant | Text | Text, Icon, Slot, Badge |

### Anatomy

Default variant (Type=Text), sizes are width × height.

```text
.Building Blocks/Trailing element 21×20 [row, padding 0 0 0 0, gap 0]
  Trailing text 21×20 "⌘C"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type | `21`: Text<br>`49`: Icon<br>`69`: Slot<br>`60`: Badge |
| root | height | Type | `20`: Text; Icon<br>`36`: Slot; Badge |
| root | layout.gap | Type | `0`: Text<br>`8`: Icon; Slot; Badge |
| Badges | width | Type | `none`: Text; Icon; Slot<br>`31`: Badge |
| Badges | height | Type | `none`: Text; Icon; Slot<br>`16`: Badge |
| Badges | layout.padding | Type | `none`: Text; Icon; Slot<br>`0 4 0 4`: Badge |
| Badges | layout.gap | Type | `none`: Text; Icon; Slot<br>`0`: Badge |
| Badges | minWidth | Type | `none`: Text; Icon; Slot<br>`16`: Badge |
| Badges | maxWidth | Type | `none`: Text; Icon; Slot<br>`34`: Badge |
| Badges | shape | Type | `none`: Text; Icon; Slot<br>`full (100)`: Badge |
| Badges | fill | Type | `none`: Text; Icon; Slot<br>`md.sys.color.error`: Badge |
| Trailing text | fill |  | `md.sys.color.on-surface-variant` |
| Trailing text | typography |  | `md.sys.typescale.label-large` |
| Content | width | Type | `none`: Text; Icon; Badge<br>`40`: Slot |
| Content | height | Type | `none`: Text; Icon; Badge<br>`36`: Slot |
| Content | layout.padding | Type | `none`: Text; Icon; Badge<br>`0 0 0 0`: Slot |
| Content | layout.gap | Type | `none`: Text; Icon; Badge<br>`8`: Slot |
| Content/Slot-component | width | Type | `none`: Text; Icon; Badge<br>`40`: Slot |
| Content/Slot-component | height | Type | `none`: Text; Icon; Badge<br>`36`: Slot |
| Content/Slot-component | layout.padding | Type | `none`: Text; Icon; Badge<br>`16 16 16 16`: Slot |
| Content/Slot-component | layout.gap | Type | `none`: Text; Icon; Badge<br>`0`: Slot |
| Content/Slot-component | shape | Type | `none`: Text; Icon; Badge<br>`16`: Slot |
| Content/Slot-component | fill | Type | `none`: Text; Icon; Badge<br>`md.sys.color.primary-container`: Slot |
| Content/Slot-component | stroke | Type | `none`: Text; Icon; Badge<br>`md.sys.color.primary`: Slot |
| Content/Slot-component | stroke.width | Type | `none`: Text; Icon; Badge<br>`2`: Slot |
| Icon | width | Type | `none`: Text; Slot; Badge<br>`20`: Icon |
| Icon | height | Type | `none`: Text; Slot; Badge<br>`20`: Icon |
| Icon | icon.color | Type | `none`: Text; Slot; Badge<br>`md.sys.color.on-surface-variant`: Icon |


<a id="building-blocks-label-basic"></a>

## .Building Blocks/Label-basic

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58966-4267)

![.Building Blocks/Label-basic](renders/building-blocks-label-basic.png)

[Dark, redrawn](renders/building-blocks-label-basic.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show icon | boolean | false |  |
| Show divider | boolean | false |  |
| Section label | text | Label |  |
| Icon | instance_swap | stars_filled |  |

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Label-basic 119.5×32 [column, padding 0 4 0 4, gap 2]
  Content 111.5×32 [row, padding 6 12 0 12, gap 8]
    Icon 20×20 icon:stars_filled (hidden)
    Label 87.5×26 "Label"
  Divider 111.5×4 → Horizontal/Middle-inset [column, padding 2 8 2 8, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `119.5` |
| root | height |  | `32` |
| root | layout.padding |  | `0 4 0 4` |
| root | layout.gap |  | `2` |
| root | minWidth |  | `48` |
| root | minHeight |  | `32` |
| root | shape |  | `4` |
| root | fill |  | `md.sys.color.surface-container-low` |
| Content | layout.padding |  | `6 12 0 12` |
| Content | layout.gap |  | `8` |
| Content | minWidth |  | `48` |
| Content/Icon | width |  | `20` |
| Content/Icon | height |  | `20` |
| Content/Icon | icon.color |  | `md.sys.color.on-surface-variant` |
| Content/Label | fill |  | `md.sys.color.on-surface-variant` |
| Content/Label | typography |  | `md.sys.typescale.label-large` |
| Divider | width |  | `111.5` |
| Divider | height |  | `4` |
| Divider | layout.padding |  | `2 8 2 8` |


<a id="building-blocks-label-vibrant"></a>

## .Building Blocks/Label-vibrant

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58966-4272)

![.Building Blocks/Label-vibrant](renders/building-blocks-label-vibrant.png)

[Dark, redrawn](renders/building-blocks-label-vibrant.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show Icon | boolean | false |  |
| Show divider | boolean | false |  |
| Section label | text | Label |  |
| Icon | instance_swap | stars_filled |  |

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Label-vibrant 119.5×32 [column, padding 0 4 0 4, gap 2]
  Content 111.5×32 [row, padding 6 12 0 12, gap 8]
    Icon 20×20 icon:stars_filled (hidden)
    Label 87.5×26 "Label"
  Divider 111.5×4 → Horizontal/Middle-inset [column, padding 2 8 2 8, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `119.5` |
| root | height |  | `32` |
| root | layout.padding |  | `0 4 0 4` |
| root | layout.gap |  | `2` |
| root | minWidth |  | `48` |
| root | minHeight |  | `32` |
| root | shape |  | `4` |
| root | fill |  | `md.sys.color.tertiary-container` |
| Content | layout.padding |  | `6 12 0 12` |
| Content | layout.gap |  | `8` |
| Content | minWidth |  | `48` |
| Content/Icon | width |  | `20` |
| Content/Icon | height |  | `20` |
| Content/Icon | icon.color |  | `md.sys.color.tertiary` |
| Content/Label | fill |  | `md.sys.color.on-tertiary-container` |
| Content/Label | typography |  | `md.sys.typescale.label-large` |
| Divider | width |  | `111.5` |
| Divider | height |  | `4` |
| Divider | layout.padding |  | `2 8 2 8` |


<a id="building-blocks-menu-list-item"></a>

## Building Blocks/Menu list item

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-37026)

![Building Blocks/Menu list item](renders/building-blocks-menu-list-item.png)

[Dark, redrawn](renders/building-blocks-menu-list-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | Menu item |  |
| Show divider | boolean | true |  |
| Show leading element | boolean | true |  |
| Show trailing element | boolean | true |  |
| Supporting text | text | Supporting text |  |
| Show supporting text | boolean | false |  |
| Show focus indicator | boolean | false |  |
| Content | slot |  |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Selected, Disabled |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
Building Blocks/Menu list item 200×73 [column, padding 0 0 0 0, gap 0]
  state-layer 200×56 [row, padding 8 12 8 12, gap 12]
    Leading element 24×24 → Building Blocks/Leading element
    Content 104×24 [column, padding 0 0 0 0, gap 0]
      Label text 104×24 "Menu item"
      Supporting text 104×20 "Supporting text" (hidden)
    Trailing element 24×24 → Building Blocks/Trailing element
  Divider 200×17 → Horizontal/Full-width [column, padding 8 0 8 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `200` |
| root | height |  | `73` |
| state-layer | width |  | `200` |
| state-layer | height |  | `56` |
| state-layer | layout.padding |  | `8 12 8 12` |
| state-layer | layout.gap |  | `12` |
| state-layer | opacity | State | `0.38`: Disabled<br>`none`: Selected; Hovered; Focused; Enabled |
| state-layer | fill | State | `none`: Disabled; Enabled<br>`md.sys.color.secondary-container`: Selected<br>`md.sys.color.on-surface@8%`: Hovered<br>`md.sys.color.on-surface@10%`: Focused |
| state-layer/Content/Label text | fill | State | `md.sys.color.on-surface`: Disabled; Hovered; Focused; Enabled<br>`md.sys.color.on-secondary-container`: Selected |
| state-layer/Content/Label text | typography |  | `md.sys.typescale.body-large` |
| state-layer/Content/Supporting text | fill | State | `md.sys.color.on-surface-variant`: Disabled; Hovered; Focused; Enabled<br>`md.sys.color.on-secondary-container`: Selected |
| state-layer/Content/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| state-layer/Focus indicator | width | State | `none`: Disabled; Selected; Hovered; Enabled<br>`194`: Focused |
| state-layer/Focus indicator | height | State | `none`: Disabled; Selected; Hovered; Enabled<br>`50`: Focused |
| state-layer/Focus indicator | shape | State | `none`: Disabled; Selected; Hovered; Enabled<br>`12`: Focused |
| state-layer/Focus indicator | stroke | State | `none`: Disabled; Selected; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| state-layer/Focus indicator | stroke.width | State | `none`: Disabled; Selected; Hovered; Enabled<br>`3`: Focused |
| Divider | width |  | `200` |
| Divider | height |  | `17` |
| Divider | layout.padding |  | `8 0 8 0` |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-menu-list-item-2-density"></a>

## Building Blocks/Menu list item: -2 density

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-37051)

![Building Blocks/Menu list item: -2 density](renders/building-blocks-menu-list-item-2-density.png)

[Dark, redrawn](renders/building-blocks-menu-list-item-2-density.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | Menu item |  |
| Show divider | boolean | true |  |
| Show leading element | boolean | true |  |
| Show trailing element | boolean | true |  |
| Show supporting text | boolean | false |  |
| Supporting text | text | Supporting text |  |
| Show focus indicator | boolean | false |  |
| Content | slot |  |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Selected, Disabled |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
Building Blocks/Menu list item: -2 density 200×65 [column, padding 0 0 0 0, gap 0]
  state-layer 200×48 [row, padding 8 12 8 12, gap 12]
    Leading element 24×24 → Building Blocks/Leading element
    Content 104×24 [column, padding 0 0 0 0, gap 0]
      Label text 104×24 "Menu item"
      Supporting text 81×40 "Supporting text" (hidden)
    Trailing element 24×24 → Building Blocks/Trailing element
  Divider 200×17 → Horizontal/Full-width [column, padding 8 0 8 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `200` |
| root | height |  | `65` |
| state-layer | width |  | `200` |
| state-layer | height |  | `48` |
| state-layer | layout.padding |  | `8 12 8 12` |
| state-layer | layout.gap |  | `12` |
| state-layer | opacity | State | `0.38`: Disabled<br>`none`: Selected; Hovered; Focused; Enabled |
| state-layer | fill | State | `none`: Disabled; Enabled<br>`md.sys.color.secondary-container`: Selected<br>`md.sys.color.on-surface@8%`: Hovered<br>`md.sys.color.on-surface@10%`: Focused |
| state-layer/Content/Label text | fill | State | `md.sys.color.on-surface`: Disabled; Hovered; Focused; Enabled<br>`md.sys.color.on-secondary-container`: Selected |
| state-layer/Content/Label text | typography |  | `md.sys.typescale.body-large` |
| state-layer/Content/Supporting text | fill | State | `md.sys.color.on-surface-variant`: Disabled; Hovered; Focused; Enabled<br>`md.sys.color.on-secondary-container`: Selected |
| state-layer/Content/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| state-layer/Focus indicator | width | State | `none`: Disabled; Selected; Hovered; Enabled<br>`194`: Focused |
| state-layer/Focus indicator | height | State | `none`: Disabled; Selected; Hovered; Enabled<br>`42`: Focused |
| state-layer/Focus indicator | shape | State | `none`: Disabled; Selected; Hovered; Enabled<br>`12`: Focused |
| state-layer/Focus indicator | stroke | State | `none`: Disabled; Selected; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| state-layer/Focus indicator | stroke.width | State | `none`: Disabled; Selected; Hovered; Enabled<br>`3`: Focused |
| Divider | width |  | `200` |
| Divider | height |  | `17` |
| Divider | layout.padding |  | `8 0 8 0` |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-menu-list-item-4-density"></a>

## Building Blocks/Menu list item: -4 density

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-37076)

![Building Blocks/Menu list item: -4 density](renders/building-blocks-menu-list-item-4-density.png)

[Dark, redrawn](renders/building-blocks-menu-list-item-4-density.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | Menu item |  |
| Show divider | boolean | true |  |
| Show leading element | boolean | true |  |
| Show trailing element | boolean | true |  |
| Supporting text | text | Supporting text |  |
| Show supporting text | boolean | false |  |
| Show focus indicator | boolean | false |  |
| Content | slot |  |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Selected, Disabled |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
Building Blocks/Menu list item: -4 density 200×57 [column, padding 0 0 0 0, gap 0]
  state-layer 200×40 [row, padding 8 12 8 12, gap 12]
    Leading element 24×24 → Building Blocks/Leading element
    Content 104×24 [column, padding 0 0 0 0, gap 0]
      Label text 104×24 "Menu item"
      Supporting text 104×20 "Supporting text" (hidden)
    Trailing element 24×24 → Building Blocks/Trailing element
  Divider 200×17 → Horizontal/Full-width [column, padding 8 0 8 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `200` |
| root | height |  | `57` |
| state-layer | width |  | `200` |
| state-layer | height |  | `40` |
| state-layer | layout.padding |  | `8 12 8 12` |
| state-layer | layout.gap |  | `12` |
| state-layer | opacity | State | `0.38`: Disabled<br>`none`: Selected; Hovered; Focused; Enabled |
| state-layer | fill | State | `none`: Disabled; Enabled<br>`md.sys.color.secondary-container`: Selected<br>`md.sys.color.on-surface@8%`: Hovered<br>`md.sys.color.on-surface@10%`: Focused |
| state-layer/Content/Label text | fill | State | `md.sys.color.on-surface`: Disabled; Hovered; Focused; Enabled<br>`md.sys.color.on-secondary-container`: Selected |
| state-layer/Content/Label text | typography |  | `md.sys.typescale.body-large` |
| state-layer/Content/Supporting text | fill | State | `md.sys.color.on-surface-variant`: Disabled; Hovered; Focused; Enabled<br>`md.sys.color.on-secondary-container`: Selected |
| state-layer/Content/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| state-layer/Focus indicator | width | State | `none`: Disabled; Selected; Hovered; Enabled<br>`194`: Focused |
| state-layer/Focus indicator | height | State | `none`: Disabled; Selected; Hovered; Enabled<br>`34`: Focused |
| state-layer/Focus indicator | shape | State | `none`: Disabled; Selected; Hovered; Enabled<br>`12`: Focused |
| state-layer/Focus indicator | stroke | State | `none`: Disabled; Selected; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| state-layer/Focus indicator | stroke.width | State | `none`: Disabled; Selected; Hovered; Enabled<br>`3`: Focused |
| Divider | width |  | `200` |
| Divider | height |  | `17` |
| Divider | layout.padding |  | `8 0 8 0` |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-leading-element"></a>

## Building Blocks/Leading element

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-37101)

![Building Blocks/Leading element](renders/building-blocks-leading-element.png)

[Dark, redrawn](renders/building-blocks-leading-element.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Leading icon | instance_swap | content_cut |  |
| Content | slot |  |  |
| Type | variant | Icon | Icon, Indent, Slot |

### Anatomy

Default variant (Type=Icon), sizes are width × height.

```text
Building Blocks/Leading element 24×24
  icon 24×24 icon:content_cut
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `24` |
| root | height |  | `24` |
| root | layout.padding | Type | `none`: Icon; Indent<br>`0 0 0 0`: Slot |
| root | layout.gap | Type | `none`: Icon; Indent<br>`0`: Slot |
| Content | width | Type | `none`: Icon; Indent<br>`24`: Slot |
| Content | height | Type | `none`: Icon; Indent<br>`24`: Slot |
| Content | layout.padding | Type | `none`: Icon; Indent<br>`0 0 0 0`: Slot |
| Content | layout.gap | Type | `none`: Icon; Indent<br>`0`: Slot |
| icon | width | Type | `24`: Icon<br>`none`: Indent; Slot |
| icon | height | Type | `24`: Icon<br>`none`: Indent; Slot |
| icon | icon.color | Type | `md.sys.color.on-surface-variant`: Icon<br>`none`: Indent; Slot |


<a id="building-blocks-trailing-element"></a>

## Building Blocks/Trailing element

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-37105)

![Building Blocks/Trailing element](renders/building-blocks-trailing-element.png)

[Dark, redrawn](renders/building-blocks-trailing-element.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Trailing icon | instance_swap | arrow_right |  |
| Trailing text | text | ⌘C |  |
| Content | slot |  |  |
| Type | variant | Icon | Icon, Text, Slot |

### Anatomy

Default variant (Type=Icon), sizes are width × height.

```text
Building Blocks/Trailing element 24×24
  icon 24×24 icon:arrow_right
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type | `24`: Icon; Slot<br>`37`: Text |
| root | height |  | `24` |
| root | layout.padding | Type | `none`: Icon; Text<br>`0 0 0 0`: Slot |
| root | layout.gap | Type | `none`: Icon; Text<br>`0`: Slot |
| Content | width | Type | `none`: Icon; Text<br>`24`: Slot |
| Content | height | Type | `none`: Icon; Text<br>`24`: Slot |
| Content | layout.padding | Type | `none`: Icon; Text<br>`0 0 0 0`: Slot |
| Content | layout.gap | Type | `none`: Icon; Text<br>`8`: Slot |
| Trailing text | fill | Type | `none`: Icon; Slot<br>`md.sys.color.on-surface-variant`: Text |
| Trailing text | typography | Type | `none`: Icon; Slot<br>`md.sys.typescale.body-large`: Text |
| icon | width | Type | `24`: Icon<br>`none`: Text; Slot |
| icon | height | Type | `24`: Icon<br>`none`: Text; Slot |
| icon | icon.color | Type | `md.sys.color.on-surface-variant`: Icon<br>`none`: Text; Slot |


<a id="building-blocks-trailing-element-selected"></a>

## Building Blocks/Trailing element-selected

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55286-1288)

![Building Blocks/Trailing element-selected](renders/building-blocks-trailing-element-selected.png)

[Dark, redrawn](renders/building-blocks-trailing-element-selected.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Trailing icon | instance_swap | arrow_right |  |
| Trailing text | text | ⌘C |  |
| Content | slot |  |  |
| Type | variant | Icon | Icon, Text, Slot |

### Anatomy

Default variant (Type=Icon), sizes are width × height.

```text
Building Blocks/Trailing element-selected 24×24
  icon 24×24 icon:arrow_right
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type | `24`: Icon; Slot<br>`37`: Text |
| root | height |  | `24` |
| root | layout.padding | Type | `none`: Icon; Text<br>`0 0 0 0`: Slot |
| root | layout.gap | Type | `none`: Icon; Text<br>`0`: Slot |
| Content | width | Type | `none`: Icon; Text<br>`24`: Slot |
| Content | height | Type | `none`: Icon; Text<br>`24`: Slot |
| Content | layout.padding | Type | `none`: Icon; Text<br>`0 0 0 0`: Slot |
| Content | layout.gap | Type | `none`: Icon; Text<br>`0`: Slot |
| Trailing text | fill | Type | `none`: Icon; Slot<br>`md.sys.color.on-secondary-container`: Text |
| Trailing text | typography | Type | `none`: Icon; Slot<br>`md.sys.typescale.body-large`: Text |
| icon | width | Type | `24`: Icon<br>`none`: Text; Slot |
| icon | height | Type | `24`: Icon<br>`none`: Text; Slot |
| icon | icon.color | Type | `md.sys.color.on-secondary-container`: Icon<br>`none`: Text; Slot |


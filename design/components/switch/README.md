# Switch

Figma page: [Switch](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14257) · 1 components · 20 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Switch](#switch) | current | 20 | [spec](specs/switch.spec.json) | [tokens](tokens/switch.tokens.json) |

<a id="switch"></a>

## Switch

Switches are the preferred way to adjust settings. They're used to control binary options – think On/Off or True/False.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54446-25289) · [Guidelines](https://m3.material.io/components/switch/overview)

![Switch](renders/switch.png)

[Dark, redrawn](renders/switch.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show focus indicator | boolean | false |  |
| Selected | variant | True | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |
| Icon | variant | False | False, True |

### Anatomy

Default variant (Selected=True, State=Enabled, Icon=False), sizes are width × height.

```text
Switch 52×32 [row, padding 2 4 2 4, gap 0]
  Handle 44×28
    Target 48×48 [row, padding 4 4 4 4, gap 0]
      State-layer 40×40 [column, padding 8 8 8 8, gap 8]
        Handle shape 24×24 [row, padding 11 11 11 11, gap 0]
          Container 2×2
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `52` |
| root | height |  | `32` |
| root | layout.padding | Selected × State × Icon | `2 4 2 4`: 8 combinations<br>`2 2 2 2`: True \| Pressed \| False; True \| Pressed \| True; False \| Pressed \| False; False \| Pressed \| True<br>`2 8 2 8`: False \| Enabled \| False; False \| Hovered \| False; False \| Focused \| False; False \| Disabled \| False<br>`4 4 4 4`: False \| Enabled \| True; False \| Hovered \| True; False \| Focused \| True; False \| Disabled \| True |
| root | shape |  | `full (100)` |
| root | fill | Selected × State | `md.sys.color.primary`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed<br>`md.sys.color.on-surface@10%`: True \| Disabled<br>`md.sys.color.surface-container-highest`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.surface-variant@10%`: False \| Disabled |
| root | stroke | Selected × State | `none`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed; True \| Disabled<br>`md.sys.color.outline`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled |
| root | stroke.width | Selected | `none`: True<br>`2`: False |
| Handle | width | Selected × State × Icon | `44`: 12 combinations<br>`48`: True \| Pressed \| False; True \| Pressed \| True; False \| Pressed \| False; False \| Pressed \| True<br>`36`: False \| Enabled \| False; False \| Hovered \| False; False \| Focused \| False; False \| Disabled \| False |
| Handle | height | Selected × State × Icon | `28`: 16 combinations<br>`24`: False \| Enabled \| True; False \| Hovered \| True; False \| Focused \| True; False \| Disabled \| True |
| Handle/Target | layout.padding |  | `4 4 4 4` |
| Handle/Target/State-layer | width |  | `40` |
| Handle/Target/State-layer | height |  | `40` |
| Handle/Target/State-layer | layout.padding | Selected × State × Icon | `8 8 8 8`: 12 combinations<br>`6 6 6 6`: True \| Pressed \| False; True \| Pressed \| True; False \| Pressed \| False; False \| Pressed \| True<br>`12 12 12 12`: False \| Enabled \| False; False \| Hovered \| False; False \| Focused \| False; False \| Disabled \| False |
| Handle/Target/State-layer | layout.gap |  | `8` |
| Handle/Target/State-layer | shape |  | `full (100)` |
| Handle/Target/State-layer | fill | Selected × State | `none`: True \| Enabled; True \| Disabled; False \| Enabled; False \| Disabled<br>`md.sys.color.primary@8%`: True \| Hovered<br>`md.sys.color.primary@10%`: True \| Focused; True \| Pressed<br>`md.sys.color.on-surface@8%`: False \| Hovered<br>`md.sys.color.on-surface@10%`: False \| Focused; False \| Pressed |
| Handle/Target/State-layer/Handle shape | width | Selected × State × Icon | `24`: 12 combinations<br>`28`: True \| Pressed \| False; True \| Pressed \| True; False \| Pressed \| False; False \| Pressed \| True<br>`16`: False \| Enabled \| False; False \| Hovered \| False; False \| Focused \| False; False \| Disabled \| False |
| Handle/Target/State-layer/Handle shape | height | Selected × State × Icon | `24`: 12 combinations<br>`28`: True \| Pressed \| False; True \| Pressed \| True; False \| Pressed \| False; False \| Pressed \| True<br>`16`: False \| Enabled \| False; False \| Hovered \| False; False \| Focused \| False; False \| Disabled \| False |
| Handle/Target/State-layer/Handle shape | layout.padding | Selected × State × Icon | `11 11 11 11`: 12 combinations<br>`13 13 13 13`: True \| Pressed \| False; True \| Pressed \| True; False \| Pressed \| False; False \| Pressed \| True<br>`7 7 7 7`: False \| Enabled \| False; False \| Hovered \| False; False \| Focused \| False; False \| Disabled \| False |
| Handle/Target/State-layer/Handle shape | shape |  | `24` |
| Handle/Target/State-layer/Handle shape | fill | Selected × State | `md.sys.color.on-primary`: True \| Enabled<br>`md.sys.color.primary-container`: True \| Hovered; True \| Focused; True \| Pressed<br>`md.sys.color.surface`: True \| Disabled<br>`md.sys.color.outline`: False \| Enabled<br>`md.sys.color.on-surface-variant`: False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled |
| Handle/Target/State-layer/Handle shape | opacity | Selected × State | `none`: 9 combinations<br>`0.38`: False \| Disabled |
| Handle/Target/State-layer/Handle shape/Container | width |  | `2` |
| Handle/Target/State-layer/Handle shape/Container | height |  | `2` |
| Handle/Target/State-layer/Handle shape/Container | shape | Selected | `23`: True<br>`full (100)`: False |
| Handle/Target/State-layer/Handle shape/Container | opacity | Selected × State | `none`: 9 combinations<br>`0.38`: False \| Disabled |
| Handle/Target/State-layer/Handle shape/Icon | width | Icon | `none`: False<br>`16`: True |
| Handle/Target/State-layer/Handle shape/Icon | height | Icon | `none`: False<br>`16`: True |
| Handle/Target/State-layer/Handle shape/Icon | icon.color | Selected × State × Icon | `none`: 10 combinations<br>`md.sys.color.on-primary-container`: True \| Enabled \| True; True \| Hovered \| True; True \| Focused \| True; True \| Pressed \| True<br>`md.sys.color.on-surface`: True \| Disabled \| True<br>`md.sys.color.surface-container-highest`: False \| Enabled \| True; False \| Hovered \| True; False \| Focused \| True; False \| Pressed \| True; False \| Disabled \| True |
| Handle/Target/State-layer/Handle shape/Icon | opacity | State × Icon | `none`: 9 combinations<br>`0.38`: Disabled \| True |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`56`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`36`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| mouse up | Selected: False → True, State: Pressed → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

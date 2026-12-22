# Sliders

Figma page: [Sliders](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14255) · 10 components · 307 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Standard slider](#standard-slider) | current | 120 | [spec](specs/standard-slider.spec.json) | [tokens](tokens/standard-slider.tokens.json) |
| [Centered slider](#centered-slider) | current | 120 | [spec](specs/centered-slider.spec.json) | [tokens](tokens/centered-slider.tokens.json) |
| [Range slider](#range-slider) | current | 60 | [spec](specs/range-slider.spec.json) | [tokens](tokens/range-slider.tokens.json) |
| [.Building Blocks/Handle](#building-blocks-handle) | current building block | 1 | [spec](specs/building-blocks-handle.spec.json) | [tokens](tokens/building-blocks-handle.tokens.json) |
| [.Building Blocks/Track stop](#building-blocks-track-stop) | current building block | 1 | [spec](specs/building-blocks-track-stop.spec.json) | [tokens](tokens/building-blocks-track-stop.tokens.json) |
| [.Building Blocks/Inactive track left](#building-blocks-inactive-track-left) | current building block | 1 | [spec](specs/building-blocks-inactive-track-left.spec.json) | [tokens](tokens/building-blocks-inactive-track-left.tokens.json) |
| [.Building Blocks/Inactive track](#building-blocks-inactive-track) | current building block | 1 | [spec](specs/building-blocks-inactive-track.spec.json) | [tokens](tokens/building-blocks-inactive-track.tokens.json) |
| [.Building Blocks/Stops](#building-blocks-stops) | current building block | 1 | [spec](specs/building-blocks-stops.spec.json) | [tokens](tokens/building-blocks-stops.tokens.json) |
| [.Building Blocks/Active track](#building-blocks-active-track) | current building block | 1 | [spec](specs/building-blocks-active-track.spec.json) | [tokens](tokens/building-blocks-active-track.tokens.json) |
| [.Building Blocks/Value indicator](#building-blocks-value-indicator) | current building block | 1 | [spec](specs/building-blocks-value-indicator.spec.json) | [tokens](tokens/building-blocks-value-indicator.tokens.json) |

<a id="standard-slider"></a>

## Standard slider

Standard sliders can be freely dragged to any value in the range. A slider can be either continuous or discrete.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-10356) · [Guidelines](https://m3.material.io/components/sliders/overview)

![Standard slider](renders/standard-slider.png)

[Dark, redrawn](renders/standard-slider.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show value indicator | boolean | true |  |
| Show stops | boolean | false |  |
| Icon | instance_swap | volume_up |  |
| Show icon | boolean | false |  |
| Orientation | variant | Horizontal | Horizontal, Vertical |
| Size | variant | XSmall | Large, XLarge, Medium, Small, XSmall |
| State | variant | Enabled | Enabled, Hovered, Pressed, Disabled |
| Value | variant | 50 | 0, 50, 100 |

### Anatomy

Default variant (Orientation=Horizontal, Size=XSmall, State=Enabled, Value=50), sizes are width × height.

```text
Standard slider 354×44 [row, padding 0 0 0 0, gap 6]
  Active track 169×16 → .Building Blocks/Active track [column, padding 0 0 0 0, gap 0]
  Handle 4×44 → .Building Blocks/Handle
  Inactive track 169×16 → .Building Blocks/Inactive track [row, padding 0 0 0 0, gap auto]
  Stops 354×4 → .Building Blocks/Stops [row, padding 0 4 0 4, gap auto] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Orientation × Size × State × Value | `354`: 59 combinations<br>`360`: Horizontal \| XLarge \| Enabled \| 0<br>`44`: 24 combinations<br>`52`: 12 combinations<br>`68`: 12 combinations<br>`108`: 12 combinations |
| root | height | Orientation × Size | `44`: Horizontal \| XSmall; Horizontal \| Small<br>`52`: Horizontal \| Medium<br>`68`: Horizontal \| Large<br>`108`: Horizontal \| XLarge<br>`354`: Vertical \| XSmall; Vertical \| Small; Vertical \| Medium; Vertical \| Large; Vertical \| XLarge |
| root | layout.padding | Orientation × State × Value | 9 values, see tokens file |
| root | layout.gap |  | `6` |
| Active track | width | State × Value | `169`: Enabled \| 50; Hovered \| 50; Disabled \| 50<br>`340`: Enabled \| 100; Hovered \| 100; Disabled \| 100<br>`none`: Enabled \| 0; Hovered \| 0; Pressed \| 0; Disabled \| 0<br>`170`: Pressed \| 50<br>`341`: Pressed \| 100 |
| Active track | height | Size × Value | `16`: XSmall \| 50; XSmall \| 100<br>`none`: XSmall \| 0; Small \| 0; Medium \| 0; Large \| 0; XLarge \| 0<br>`24`: Small \| 50; Small \| 100<br>`40`: Medium \| 50; Medium \| 100<br>`56`: Large \| 50; Large \| 100<br>`96`: XLarge \| 50; XLarge \| 100 |
| Active track | layout.padding | Value | `none`: 0<br>`0 0 0 0`: 50; 100 |
| Active track | layout.gap | Value | `none`: 0<br>`0`: 50; 100 |
| Active track | opacity | State × Value | `none`: 10 combinations<br>`0.38`: Disabled \| 50; Disabled \| 100 |
| Handle | width | State | `4`: Enabled; Hovered; Disabled<br>`2`: Pressed |
| Handle | height | Size | `44`: XSmall; Small<br>`52`: Medium<br>`68`: Large<br>`108`: XLarge |
| Handle | shape |  | `2` |
| Handle | fill | State | `md.sys.color.primary`: Enabled; Hovered; Pressed<br>`md.sys.color.on-surface`: Disabled |
| Handle | opacity | State | `none`: Enabled; Hovered; Pressed<br>`0.38`: Disabled |
| Inactive track | width | Orientation × Size × State × Value | `169`: 30 combinations<br>`none`: 40 combinations<br>`340`: 29 combinations<br>`170`: 10 combinations<br>`341`: 10 combinations<br>`346`: Horizontal \| XLarge \| Enabled \| 0 |
| Inactive track | height | Size × Value | `16`: XSmall \| 50; XSmall \| 0<br>`none`: XSmall \| 100; Small \| 100; Medium \| 100; Large \| 100; XLarge \| 100<br>`24`: Small \| 50; Small \| 0<br>`40`: Medium \| 50; Medium \| 0<br>`56`: Large \| 50; Large \| 0<br>`96`: XLarge \| 50; XLarge \| 0 |
| Inactive track | layout.padding | Value | `0 0 0 0`: 0; 50<br>`none`: 100 |
| Inactive track | layout.gap | Orientation × State × Value | `auto`: 13 combinations<br>`none`: 8 combinations<br>`0`: Vertical \| Enabled \| 0; Vertical \| Hovered \| 0; Vertical \| Pressed \| 50 |
| Value indicator | width | State | `none`: Enabled; Hovered; Disabled<br>`48`: Pressed |
| Value indicator | height | State | `none`: Enabled; Hovered; Disabled<br>`44`: Pressed |
| Value indicator | layout.padding | State | `none`: Enabled; Hovered; Disabled<br>`12 16 12 16`: Pressed |
| Value indicator | layout.gap | State | `none`: Enabled; Hovered; Disabled<br>`8`: Pressed |
| Value indicator | shape | State | `none`: Enabled; Hovered; Disabled<br>`full (1000)`: Pressed |
| Value indicator | fill | State | `none`: Enabled; Hovered; Disabled<br>`md.sys.color.inverse-surface`: Pressed |
| Stops | width | Orientation × Size × State × Value | `354`: 119 combinations<br>`360`: Horizontal \| XLarge \| Enabled \| 0 |
| Stops | layout.padding |  | `0 4 0 4` |
| Stops | layout.gap |  | `auto` |
| Stops | opacity | State × Value | `none`: 11 combinations<br>`0.38`: Disabled \| 0 |
| Icon | width | Size | `none`: XSmall; Small<br>`24`: Medium; Large<br>`32`: XLarge |
| Icon | height | Size | `none`: XSmall; Small<br>`24`: Medium; Large<br>`32`: XLarge |
| Icon | icon.color | Size × State × Value | `none`: 24 combinations<br>`md.sys.color.on-primary`: 18 combinations<br>`md.sys.color.on-secondary-container`: 9 combinations<br>`md.sys.color.inverse-on-surface`: Medium \| Disabled \| 50; Medium \| Disabled \| 100; Large \| Disabled \| 50; Large \| Disabled \| 100; XLarge \| Disabled \| 50; XLarge \| Disabled \| 100<br>`md.sys.color.on-surface`: Medium \| Disabled \| 0; Large \| Disabled \| 0; XLarge \| Disabled \| 0 |
| Icon | opacity | Orientation × Size × State × Value | `none`: 117 combinations<br>`0.38`: Horizontal \| Medium \| Disabled \| 0; Horizontal \| Large \| Disabled \| 0; Horizontal \| XLarge \| Disabled \| 0 |


<a id="centered-slider"></a>

## Centered slider

Centered sliders have the starting value in the middle of the slider.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-10979) · [Guidelines](https://m3.material.io/components/sliders/overview)

![Centered slider](renders/centered-slider.png)

[Dark, redrawn](renders/centered-slider.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show value indicator | boolean | true |  |
| Show stops | boolean | false |  |
| Orientation | variant | Horizontal | Horizontal, Vertical |
| Size | variant | XSmall | Large, XLarge, Medium, Small, XSmall |
| State | variant | Enabled | Enabled, Hovered, Pressed, Disabled |
| Value | variant | 0 | -50, 0, +50 |

### Anatomy

Default variant (Orientation=Horizontal, Size=XSmall, State=Enabled, Value=0), sizes are width × height.

```text
Centered slider 354×44
  Track and handle 177×16 [row, padding 0 0 0 0, gap 6]
    Inactive track - left 177×16 → .Building Blocks/Inactive track left [column, padding 0 8 0 0, gap 0]
    Handle 4×44 → .Building Blocks/Handle
  Inactive track - right 177×16 → .Building Blocks/Inactive track [row, padding 0 0 0 8, gap auto]
  Stops 354×4 → .Building Blocks/Stops [row, padding 0 4 0 4, gap auto] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Orientation × Size | `354`: Horizontal \| XSmall; Horizontal \| Small; Horizontal \| Medium; Horizontal \| Large; Horizontal \| XLarge<br>`44`: Vertical \| XSmall; Vertical \| Small<br>`52`: Vertical \| Medium<br>`68`: Vertical \| Large<br>`108`: Vertical \| XLarge |
| root | height | Orientation × Size | `44`: Horizontal \| XSmall; Horizontal \| Small<br>`52`: Horizontal \| Medium<br>`68`: Horizontal \| Large<br>`108`: Horizontal \| XLarge<br>`354`: Vertical \| XSmall; Vertical \| Small; Vertical \| Medium; Vertical \| Large; Vertical \| XLarge |
| Track and handle | width | Value | `177`: 0<br>`88`: -50<br>`266`: +50 |
| Track and handle | height | Size | `16`: XSmall<br>`24`: Small<br>`40`: Medium<br>`56`: Large<br>`96`: XLarge |
| Track and handle | layout.padding | Value | `0 0 0 0`: 0; -50<br>`none`: +50 |
| Track and handle | layout.gap | Value | `6`: 0; -50<br>`none`: +50 |
| Track and handle/Inactive track - left | width | Value | `177`: 0; +50<br>`88`: -50 |
| Track and handle/Inactive track - left | height | Size | `16`: XSmall<br>`24`: Small<br>`40`: Medium<br>`56`: Large<br>`96`: XLarge |
| Track and handle/Inactive track - left | layout.padding | State × Value | `0 8 0 0`: Enabled \| 0; Enabled \| -50; Hovered \| 0; Hovered \| -50; Disabled \| 0; Disabled \| -50<br>`0 2 0 0`: Enabled \| +50; Hovered \| +50; Pressed \| +50; Disabled \| +50<br>`0 7 0 0`: Pressed \| 0; Pressed \| -50 |
| Track and handle/Active track | width | Value | `none`: 0; -50<br>`89`: +50 |
| Track and handle/Active track | height | Size × Value | `none`: 10 combinations<br>`16`: XSmall \| +50<br>`24`: Small \| +50<br>`40`: Medium \| +50<br>`56`: Large \| +50<br>`96`: XLarge \| +50 |
| Track and handle/Active track | layout.padding | Orientation × State × Value | `none`: 16 combinations<br>`0 8 0 2`: 7 combinations<br>`0 7 0 2`: Horizontal \| Pressed \| +50 |
| Track and handle/Active track | layout.gap | Value | `none`: 0; -50<br>`0`: +50 |
| Track and handle/Active track | shape | Value | `none`: 0; -50<br>`2`: +50 |
| Track and handle/Handle | width | State | `4`: Enabled; Hovered; Disabled<br>`2`: Pressed |
| Track and handle/Handle | height | Size | `44`: XSmall; Small<br>`52`: Medium<br>`68`: Large<br>`108`: XLarge |
| Track and handle/Handle | shape |  | `2` |
| Track and handle/Handle | fill | State | `md.sys.color.primary`: Enabled; Hovered; Pressed<br>`md.sys.color.on-surface`: Disabled |
| Track and handle/Handle | opacity | State | `none`: Enabled; Hovered; Pressed<br>`0.38`: Disabled |
| Track and handle/Value indicator | width | State | `none`: Enabled; Hovered; Disabled<br>`48`: Pressed |
| Track and handle/Value indicator | height | State | `none`: Enabled; Hovered; Disabled<br>`44`: Pressed |
| Track and handle/Value indicator | layout.padding | State | `none`: Enabled; Hovered; Disabled<br>`12 16 12 16`: Pressed |
| Track and handle/Value indicator | layout.gap | State | `none`: Enabled; Hovered; Disabled<br>`8`: Pressed |
| Track and handle/Value indicator | shape | State | `none`: Enabled; Hovered; Disabled<br>`full (1000)`: Pressed |
| Track and handle/Value indicator | fill | State | `none`: Enabled; Hovered; Disabled<br>`md.sys.color.inverse-surface`: Pressed |
| Active track | width | Value | `none`: 0; +50<br>`89`: -50 |
| Active track | height | Size × Value | `none`: 10 combinations<br>`16`: XSmall \| -50<br>`24`: Small \| -50<br>`40`: Medium \| -50<br>`56`: Large \| -50<br>`96`: XLarge \| -50 |
| Active track | layout.padding | Orientation × Size × State × Value | `none`: 80 combinations<br>`0 2 0 8`: 33 combinations<br>`0 2 0 7`: 7 combinations |
| Active track | layout.gap | Value | `none`: 0; +50<br>`0`: -50 |
| Inactive track - right | width | Value | `177`: 0; -50<br>`88`: +50 |
| Inactive track - right | height | Size | `16`: XSmall<br>`24`: Small<br>`40`: Medium<br>`56`: Large<br>`96`: XLarge |
| Inactive track - right | layout.padding | State × Value | `0 0 0 8`: Enabled \| 0; Enabled \| +50; Hovered \| 0; Hovered \| +50; Disabled \| 0; Disabled \| +50<br>`0 0 0 2`: Enabled \| -50; Hovered \| -50; Pressed \| -50; Disabled \| -50<br>`0 0 0 7`: Pressed \| 0; Pressed \| +50 |
| Inactive track - right | layout.gap |  | `auto` |
| Stops | layout.padding |  | `0 4 0 4` |
| Stops | layout.gap |  | `auto` |
| Stops | opacity | State × Value | `none`: 11 combinations<br>`0.38`: Disabled \| 0 |


<a id="range-slider"></a>

## Range slider

Range selection sliders have two handles that set the minimum and maximum of a range.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-11810) · [Guidelines](https://m3.material.io/components/sliders/overview)

![Range slider](renders/range-slider.png)

[Dark, redrawn](renders/range-slider.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show value indicator | boolean | true |  |
| Show stops | boolean | false |  |
| Orientation | variant | Horizontal | Horizontal |
| Size | variant | XSmall | Large, XLarge, Medium, Small, XSmall |
| State | variant | Enabled | Enabled, Hovered, Pressed, Disabled |
| Value | variant | 0 | -50, 0, +50 |

### Anatomy

Default variant (Orientation=Horizontal, Size=XSmall, State=Enabled, Value=0), sizes are width × height.

```text
Range slider 354×44
  Track and handle - left 177×16 [row, padding 0 13 0 0, gap 0]
    Inactive track - left 164×16 → .Building Blocks/Inactive track left [column, padding 0 0 0 0, gap 0]
    Handle - left 4×44 → .Building Blocks/Handle
  Track and handle - right 177×16 [row, padding 0 0 0 13, gap 0]
    Inactive track - right 164×16 → .Building Blocks/Inactive track [row, padding 0 0 0 0, gap auto]
    Handle - right 4×44 → .Building Blocks/Handle
  Track dot - centered 4×4 → .Building Blocks/Track dot
  Stops 354×4 → .Building Blocks/Stops [row, padding 0 4 0 4, gap auto] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `354` |
| root | height | Size | `44`: XSmall; Small; Medium<br>`68`: Large<br>`108`: XLarge |
| Track and handle - left | width | State × Value | `177`: 7 combinations<br>`178`: Pressed \| 0<br>`76`: Enabled \| -50; Hovered \| -50; Pressed \| -50; Disabled \| -50 |
| Track and handle - left | height | Size | `16`: XSmall<br>`24`: Small<br>`40`: Medium<br>`56`: Large<br>`96`: XLarge |
| Track and handle - left | layout.padding | State × Value | `0 13 0 0`: Enabled \| 0; Hovered \| 0; Pressed \| 0; Disabled \| 0<br>`0 8 0 0`: 7 combinations<br>`0 7 0 0`: Pressed \| -50 |
| Track and handle - left/Inactive track - left | width | State × Value | `164`: Enabled \| 0; Hovered \| 0; Disabled \| 0<br>`165`: Pressed \| 0<br>`68`: Enabled \| -50; Hovered \| -50; Disabled \| -50<br>`69`: Pressed \| -50<br>`169`: Enabled \| +50; Hovered \| +50; Pressed \| +50; Disabled \| +50 |
| Track and handle - left/Inactive track - left | height | Size | `16`: XSmall<br>`24`: Small<br>`40`: Medium<br>`56`: Large<br>`96`: XLarge |
| Track and handle - left/Handle - left | width | State × Value | `4`: 11 combinations<br>`2`: Pressed \| -50 |
| Track and handle - left/Handle - left | height | Size | `44`: XSmall; Small<br>`52`: Medium<br>`68`: Large<br>`108`: XLarge |
| Track and handle - left/Handle - left | shape |  | `2` |
| Track and handle - left/Handle - left | fill | State | `md.sys.color.primary`: Enabled; Hovered; Pressed<br>`md.sys.color.on-surface`: Disabled |
| Track and handle - left/Handle - left | opacity | State | `none`: Enabled; Hovered; Pressed<br>`0.38`: Disabled |
| Track and handle - left/Value indicator | width | State × Value | `none`: 11 combinations<br>`48`: Pressed \| -50 |
| Track and handle - left/Value indicator | height | State × Value | `none`: 11 combinations<br>`44`: Pressed \| -50 |
| Track and handle - left/Value indicator | layout.padding | State × Value | `none`: 11 combinations<br>`12 16 12 16`: Pressed \| -50 |
| Track and handle - left/Value indicator | layout.gap | State × Value | `none`: 11 combinations<br>`8`: Pressed \| -50 |
| Track and handle - left/Value indicator | shape | State × Value | `none`: 11 combinations<br>`full (1000)`: Pressed \| -50 |
| Track and handle - left/Value indicator | fill | State × Value | `none`: 11 combinations<br>`md.sys.color.inverse-surface`: Pressed \| -50 |
| Active track | width | Value | `none`: 0<br>`101`: -50<br>`97`: +50 |
| Active track | height | Size × Value | `none`: XSmall \| 0; Small \| 0; Medium \| 0; Large \| 0; XLarge \| 0<br>`16`: XSmall \| -50; XSmall \| +50<br>`24`: Small \| -50; Small \| +50<br>`40`: Medium \| -50; Medium \| +50<br>`56`: Large \| -50; Large \| +50<br>`96`: XLarge \| -50; XLarge \| +50 |
| Active track | layout.padding | State × Value | `none`: Enabled \| 0; Hovered \| 0; Pressed \| 0; Disabled \| 0<br>`0 8 0 8`: Enabled \| -50; Hovered \| -50; Disabled \| -50; Enabled \| +50; Hovered \| +50; Disabled \| +50<br>`0 8 0 7`: Pressed \| -50<br>`0 7 0 8`: Pressed \| +50 |
| Active track | layout.gap | Value | `none`: 0<br>`0`: -50; +50 |
| Active track | opacity | State × Value | `none`: 10 combinations<br>`0.38`: Disabled \| -50; Disabled \| +50 |
| Track and handle - right | width | State × Value | `177`: 7 combinations<br>`176`: Pressed \| 0<br>`80`: Enabled \| +50; Hovered \| +50; Pressed \| +50; Disabled \| +50 |
| Track and handle - right | height | Size | `16`: XSmall<br>`24`: Small<br>`40`: Medium<br>`56`: Large<br>`96`: XLarge |
| Track and handle - right | layout.padding | Size × State × Value | `0 0 0 13`: 15 combinations<br>`0 0 0 11`: XSmall \| Pressed \| 0; Small \| Pressed \| 0; Medium \| Pressed \| 0; Large \| Pressed \| 0; XLarge \| Pressed \| 0<br>`0 0 0 8`: 34 combinations<br>`0 0 0 7`: XSmall \| Pressed \| +50; Small \| Pressed \| +50; Medium \| Pressed \| +50; Large \| Pressed \| +50; XLarge \| Pressed \| +50<br>`0 0 0 10`: Small \| Enabled \| -50 |
| Track and handle - right/Inactive track - right | width | Size × State × Value | `164`: 15 combinations<br>`165`: XSmall \| Pressed \| 0; Small \| Pressed \| 0; Medium \| Pressed \| 0; Large \| Pressed \| 0; XLarge \| Pressed \| 0<br>`169`: 19 combinations<br>`72`: 15 combinations<br>`73`: XSmall \| Pressed \| +50; Small \| Pressed \| +50; Medium \| Pressed \| +50; Large \| Pressed \| +50; XLarge \| Pressed \| +50<br>`167`: Small \| Enabled \| -50 |
| Track and handle - right/Inactive track - right | height | Size | `16`: XSmall<br>`24`: Small<br>`40`: Medium<br>`56`: Large<br>`96`: XLarge |
| Track and handle - right/Inactive track - right | layout.gap |  | `auto` |
| Track and handle - right/Handle - right | width | State × Value | `4`: 10 combinations<br>`2`: Pressed \| 0; Pressed \| +50 |
| Track and handle - right/Handle - right | height | Size | `44`: XSmall; Small<br>`52`: Medium<br>`68`: Large<br>`108`: XLarge |
| Track and handle - right/Handle - right | shape |  | `2` |
| Track and handle - right/Handle - right | fill | State | `md.sys.color.primary`: Enabled; Hovered; Pressed<br>`md.sys.color.on-surface`: Disabled |
| Track and handle - right/Handle - right | opacity | State | `none`: Enabled; Hovered; Pressed<br>`0.38`: Disabled |
| Track and handle - right/Value indicator | width | State × Value | `none`: 10 combinations<br>`48`: Pressed \| 0; Pressed \| +50 |
| Track and handle - right/Value indicator | height | State × Value | `none`: 10 combinations<br>`44`: Pressed \| 0; Pressed \| +50 |
| Track and handle - right/Value indicator | layout.padding | State × Value | `none`: 10 combinations<br>`12 16 12 16`: Pressed \| 0; Pressed \| +50 |
| Track and handle - right/Value indicator | layout.gap | State × Value | `none`: 10 combinations<br>`8`: Pressed \| 0; Pressed \| +50 |
| Track and handle - right/Value indicator | shape | State × Value | `none`: 10 combinations<br>`full (1000)`: Pressed \| 0; Pressed \| +50 |
| Track and handle - right/Value indicator | fill | State × Value | `none`: 10 combinations<br>`md.sys.color.inverse-surface`: Pressed \| 0; Pressed \| +50 |
| Track dot - centered | width | State × Value | `4`: Enabled \| 0; Disabled \| 0<br>`none`: 10 combinations |
| Track dot - centered | height | State × Value | `4`: Enabled \| 0; Disabled \| 0<br>`none`: 10 combinations |
| Stops | layout.padding |  | `0 4 0 4` |
| Stops | layout.gap |  | `auto` |


<a id="building-blocks-handle"></a>

## .Building Blocks/Handle

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-12360)

![.Building Blocks/Handle](renders/building-blocks-handle.png)

[Dark, redrawn](renders/building-blocks-handle.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Handle 4×44
  State-layer 4×44 (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `4` |
| root | height |  | `44` |
| root | shape |  | `2` |
| root | fill |  | `md.sys.color.primary` |
| State-layer | width |  | `4` |
| State-layer | height |  | `44` |
| State-layer | shape |  | `4` |
| State-layer | fill |  | `md.sys.color.on-primary@8%` |


<a id="building-blocks-track-stop"></a>

## .Building Blocks/Track stop

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-12362)

![.Building Blocks/Track stop](renders/building-blocks-track-stop.png)

[Dark, redrawn](renders/building-blocks-track-stop.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | 58008:10331 |  |
| Show stops | boolean | false |  |
| Show icon | boolean | false |  |
| Show value indicator | boolean | true |  |

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Track stop 4×4
  Dot 4×4
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `4` |
| root | height |  | `4` |
| Dot | fill |  | `md.sys.color.primary` |


<a id="building-blocks-inactive-track-left"></a>

## .Building Blocks/Inactive track left

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-12364)

![.Building Blocks/Inactive track left](renders/building-blocks-inactive-track-left.png)

[Dark, redrawn](renders/building-blocks-inactive-track-left.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Inactive track left 354×16 [column, padding 0 0 0 0, gap 0]
  Track 354×16
  .Building Blocks/Track stop 4×4 → .Building Blocks/Track stop
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `354` |
| root | height |  | `16` |
| Track | shape |  | `md.sys.shape.corner.large (16 2 2 16)` |
| Track | fill |  | `md.sys.color.secondary-container` |


<a id="building-blocks-inactive-track"></a>

## .Building Blocks/Inactive track

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-12367)

![.Building Blocks/Inactive track](renders/building-blocks-inactive-track.png)

[Dark, redrawn](renders/building-blocks-inactive-track.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Inactive track 354×16 [row, padding 0 0 0 0, gap auto]
  Track 354×16
  .Building Blocks/Track stop 4×4 → .Building Blocks/Track stop
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `354` |
| root | height |  | `16` |
| root | layout.gap |  | `auto` |
| Track | shape |  | `md.sys.shape.corner.large (2 16 16 2)` |
| Track | fill |  | `md.sys.color.secondary-container` |


<a id="building-blocks-stops"></a>

## .Building Blocks/Stops

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-12370)

![.Building Blocks/Stops](renders/building-blocks-stops.png)

[Dark, redrawn](renders/building-blocks-stops.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Stops 354×4 [row, padding 0 4 0 4, gap auto]
  Track stop 1 4×4 → .Building Blocks/Track stop
  Track stop 2 4×4 → .Building Blocks/Track stop
  Track stop 3 4×4 → .Building Blocks/Track stop
  Track stop 4 4×4 → .Building Blocks/Track stop
  Track stop 5 4×4 → .Building Blocks/Track stop
  Track stop 6 4×4 → .Building Blocks/Track stop
  Track stop 7 4×4 → .Building Blocks/Track stop
  Track stop 8 4×4 → .Building Blocks/Track stop
  Track stop 9 4×4 → .Building Blocks/Track stop
  Track stop 10 4×4 → .Building Blocks/Track stop
  Track stop 11 4×4 → .Building Blocks/Track stop
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `354` |
| root | height |  | `4` |
| root | layout.padding |  | `0 4 0 4` |
| root | layout.gap |  | `auto` |


<a id="building-blocks-active-track"></a>

## .Building Blocks/Active track

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-12382)

![.Building Blocks/Active track](renders/building-blocks-active-track.png)

[Dark, redrawn](renders/building-blocks-active-track.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Active track 354×16 [column, padding 0 0 0 0, gap 0]
  Track 354×16
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `354` |
| root | height |  | `16` |
| root | shape |  | `16 2 2 16` |
| Track | shape |  | `md.sys.shape.corner.large (16 2 2 16)` |
| Track | fill |  | `md.sys.color.primary` |


<a id="building-blocks-value-indicator"></a>

## .Building Blocks/Value indicator

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58008-12384)

![.Building Blocks/Value indicator](renders/building-blocks-value-indicator.png)

[Dark, redrawn](renders/building-blocks-value-indicator.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | 50 |  |

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Value indicator 48×44 [row, padding 12 16 12 16, gap 8]
  Label text 17×20 "50"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `44` |
| root | layout.padding |  | `12 16 12 16` |
| root | layout.gap |  | `8` |
| root | shape |  | `full (1000)` |
| root | fill |  | `md.sys.color.inverse-surface` |
| Label text | fill |  | `md.sys.color.inverse-on-surface` |
| Label text | typography |  | `md.sys.typescale.label-large` |


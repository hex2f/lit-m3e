# Utilities

Figma page: [Utilities](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55594-2484) · 7 components · 18 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Keyboard](#keyboard) | current | 12 | [spec](specs/keyboard.spec.json) | [tokens](tokens/keyboard.tokens.json) |
| [Scrim](#scrim) | current | 1 | [spec](specs/scrim.spec.json) | [tokens](tokens/scrim.tokens.json) |
| [Device frame](#device-frame) | current | 1 | [spec](specs/device-frame.spec.json) | [tokens](tokens/device-frame.tokens.json) |
| [Focus indicator](#focus-indicator) | current | 1 | [spec](specs/focus-indicator.spec.json) | [tokens](tokens/focus-indicator.tokens.json) |
| [Shared Building Blocks/Slot-component](#shared-building-blocks-slot-component) | current building block | 1 | [spec](specs/shared-building-blocks-slot-component.spec.json) | [tokens](tokens/shared-building-blocks-slot-component.tokens.json) |
| [Building Blocks/status-bar](#building-blocks-status-bar) | current building block | 1 | [spec](specs/building-blocks-status-bar.spec.json) | [tokens](tokens/building-blocks-status-bar.tokens.json) |
| [Building Blocks/navigation](#building-blocks-navigation) | current building block | 1 | [spec](specs/building-blocks-navigation.spec.json) | [tokens](tokens/building-blocks-navigation.tokens.json) |

<a id="keyboard"></a>

## Keyboard

Use this Keyboard Component in your prototypes and wireframes. (This component is for placement only and is not an accurate representation of Android’s Gboard)

🛠
Toggle between different Configurations (Base keyboard, Alphanumeric, Keypad, Numeric only ) and Styles (Portrait, Landscape, Floating)

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52515-32926)

![Keyboard](renders/keyboard.png)

[Dark, redrawn](renders/keyboard.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Configuration | variant | Base keyboard | Base keyboard, Alphanumeric, Keypad, Numeric only |
| Style | variant | Portrait | Portrait, Landscape, Floating |

### Anatomy

Default variant (Configuration=Base keyboard, Style=Portrait), sizes are width × height.

```text
Keyboard 412×338
  Bottom nav 412×36
    Building Blocks/navigation 412×24 → Building Blocks/navigation
    keyboard_20px 20×20
      icon 16×10
    collapse 20×20
      icon 11.18×6.77
  keyboard 396×220 [column, padding 0 0 0 0, gap 12]
    First row 396×46
      Q 34.2×46 [row, padding 0 22 0 22, gap auto]
        Q 12×28 [column, padding 0 0 4 0, gap 0]
          q 12×24 "q"
      W 34.2×46 [row, padding 0 22 0 22, gap auto]
        W 16×24 [column, padding 0 0 0 0, gap 0]
          w 16×24 "w"
      E 34.2×46 [row, padding 0 22 0 22, gap auto]
        E 12×24 [column, padding 0 0 0 0, gap 0]
          e 12×24 "e"
      R 34.2×46 [row, padding 0 22 0 22, gap auto]
        R 8×24 [column, padding 0 0 0 0, gap 0]
          r 8×24 "r"
      T 34.2×46 [row, padding 0 22 0 22, gap auto]
        T 7×24 [column, padding 0 0 0 0, gap 0]
          t 7×24 "t"
      Y 34.2×46 [row, padding 0 22 0 22, gap auto]
        Y 10×24 [column, padding 0 0 0 0, gap 0]
          y 10×24 "y"
      U 34.2×46 [row, padding 0 22 0 22, gap auto]
        U 12×24 [column, padding 0 0 0 0, gap 0]
          u 12×24 "u"
      I 34.2×46 [row, padding 0 22 0 22, gap auto]
        I 6×24 [column, padding 0 0 0 0, gap 0]
          i 6×24 "i"
      O 34.2×46 [row, padding 0 22 0 22, gap auto]
        O 12×24 [column, padding 0 0 0 0, gap 0]
          o 12×24 "o"
      P 34.2×46 [row, padding 0 22 0 22, gap auto]
        P 12×24 [column, padding 0 0 0 0, gap 0]
          p 12×24 "p"
    Second row 396×46
      A 34×46 [row, padding 0 22 0 22, gap auto]
        A 12×24 [column, padding 0 0 0 0, gap 0]
          a 12×24 "a"
      S 34×46 [row, padding 0 22 0 22, gap auto]
        S 11×24 [column, padding 0 0 0 0, gap 0]
          s 11×24 "s"
      D 34×46 [row, padding 0 22 0 22, gap auto]
        D 12×24 [column, padding 0 0 0 0, gap 0]
          d 12×24 "d"
      F 34×46 [row, padding 0 22 0 22, gap auto]
        F 8×24 [column, padding 0 0 0 0, gap 0]
          f 8×24 "f"
      G 34×46 [row, padding 0 22 0 22, gap auto]
        G 12×24 [column, padding 0 0 0 0, gap 0]
          g 12×24 "g"
      H 34×46 [row, padding 0 22 0 22, gap auto]
        H 12×24 [column, padding 0 0 0 0, gap 0]
          h 12×24 "h"
      J 34×46 [row, padding 0 22 0 22, gap auto]
        J 6×24 [column, padding 0 0 0 0, gap 0]
… 64 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Style | `412`: Portrait<br>`868`: Landscape<br>`342`: Floating |
| root | height | Style | `338`: Portrait<br>`260`: Landscape<br>`284`: Floating |
| root | fill |  | `md.sys.color.surface` |
| root | shape | Style | `none`: Portrait; Landscape<br>`24`: Floating |
| Bottom nav | width | Style | `412`: Portrait<br>`none`: Landscape<br>`342`: Floating |
| Bottom nav | height | Style | `36`: Portrait; Floating<br>`none`: Landscape |
| Bottom nav/Navigation | width | Style | `none`: Portrait; Landscape<br>`72`: Floating |
| Bottom nav/Navigation | height | Style | `none`: Portrait; Landscape<br>`4`: Floating |
| Bottom nav/Navigation | shape | Style | `none`: Portrait; Landscape<br>`2`: Floating |
| Bottom nav/Navigation | fill | Style | `none`: Portrait; Landscape<br>`md.sys.color.outline`: Floating |
| Bottom nav/Building Blocks-navigation | width | Style | `412`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/Building Blocks-navigation | height | Configuration × Style | `24`: Base keyboard \| Portrait<br>`28`: Alphanumeric \| Portrait; Keypad \| Portrait; Numeric only \| Portrait<br>`none`: 8 combinations |
| Bottom nav/keyboard_20px | width | Style | `20`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/keyboard_20px | height | Style | `20`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/keyboard_20px/icon | width | Style | `16`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/keyboard_20px/icon | height | Style | `10`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/keyboard_20px/icon | fill | Style | `md.sys.color.on-surface`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/collapse | width | Style | `20`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/collapse | height | Style | `20`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/collapse/icon | width | Style | `11.18`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/collapse/icon | height | Style | `6.77`: Portrait<br>`none`: Landscape; Floating |
| Bottom nav/collapse/icon | fill | Style | `md.sys.color.on-surface`: Portrait<br>`none`: Landscape; Floating |
| keyboard | width | Configuration × Style | `396`: Base keyboard \| Portrait; Alphanumeric \| Portrait; Numeric only \| Portrait<br>`304`: Keypad \| Portrait<br>`852`: Base keyboard \| Landscape; Alphanumeric \| Landscape; Numeric only \| Landscape<br>`598`: Keypad \| Landscape<br>`326`: Base keyboard \| Floating; Alphanumeric \| Floating; Numeric only \| Floating<br>`298`: Keypad \| Floating |
| keyboard | height | Style | `220`: Portrait<br>`160`: Landscape<br>`188`: Floating |
| keyboard | layout.padding | Configuration × Style | `0 0 0 0`: 7 combinations<br>`none`: Alphanumeric \| Portrait; Base keyboard \| Landscape; Alphanumeric \| Landscape; Numeric only \| Landscape; Alphanumeric \| Floating |
| keyboard | layout.gap | Configuration × Style | `12`: Base keyboard \| Portrait; Keypad \| Portrait; Numeric only \| Portrait<br>`none`: Alphanumeric \| Portrait; Base keyboard \| Landscape; Alphanumeric \| Landscape; Numeric only \| Landscape; Alphanumeric \| Floating<br>`8`: Keypad \| Landscape; Base keyboard \| Floating; Keypad \| Floating; Numeric only \| Floating |
| keyboard/Frame 2134280531 | width | Configuration × Style | `none`: 11 combinations<br>`220`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531 | height | Configuration × Style | `none`: 11 combinations<br>`139`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Digits container | width | Configuration × Style | `none`: 11 combinations<br>`220`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Digits container | height | Configuration × Style | `none`: 11 combinations<br>`139`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Digits container | shape | Configuration × Style | `none`: 11 combinations<br>`6`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Digits container | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.surface-container-low`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/1 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/1 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/4 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/4 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/7 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/7 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/2 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/2 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/5 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/5 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/8 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/8 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/3 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/3 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/6 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/6 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/9 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/9 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line | width | Configuration × Style | `none`: 11 combinations<br>`2`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line | height | Configuration × Style | `none`: 11 combinations<br>`139`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.surface-container-high`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line#2 | width | Configuration × Style | `none`: 11 combinations<br>`2`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line#2 | height | Configuration × Style | `none`: 11 combinations<br>`139`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line#2 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.surface-container-high`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line#3 | width | Configuration × Style | `none`: 11 combinations<br>`2`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line#3 | height | Configuration × Style | `none`: 11 combinations<br>`220`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line#3 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.surface-container-high`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line#4 | width | Configuration × Style | `none`: 11 combinations<br>`2`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line#4 | height | Configuration × Style | `none`: 11 combinations<br>`220`: Alphanumeric \| Floating |
| keyboard/Frame 2134280531/Divider line#4 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.surface-container-high`: Alphanumeric \| Floating |
| keyboard/Numerals | width | Configuration × Style | `none`: 11 combinations<br>`637`: Numeric only \| Landscape |
| keyboard/Numerals | height | Configuration × Style | `none`: 11 combinations<br>`160`: Numeric only \| Landscape |
| keyboard/Numerals/First row | width | Configuration × Style | `none`: 11 combinations<br>`637`: Numeric only \| Landscape |
| keyboard/Numerals/First row | height | Configuration × Style | `none`: 11 combinations<br>`34`: Numeric only \| Landscape |
| keyboard/Numerals/First row | layout.padding | Configuration × Style | `none`: 11 combinations<br>`0 0 0 0`: Numeric only \| Landscape |
| keyboard/Numerals/First row | layout.gap | Configuration × Style | `none`: 11 combinations<br>`8`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1 | width | Configuration × Style | `none`: 11 combinations<br>`207`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1 | height | Configuration × Style | `none`: 11 combinations<br>`34`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1 | layout.padding | Configuration × Style | `none`: 11 combinations<br>`0 0 0 0`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1 | layout.gap | Configuration × Style | `none`: 11 combinations<br>`0`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1 | shape | Configuration × Style | `none`: 11 combinations<br>`full (100)`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.surface-container-low`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1/Frame 2608247 | width | Configuration × Style | `none`: 11 combinations<br>`12`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1/Frame 2608247 | height | Configuration × Style | `none`: 11 combinations<br>`24`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1/Frame 2608247 | layout.padding | Configuration × Style | `none`: 11 combinations<br>`0 0 0 0`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1/Frame 2608247 | layout.gap | Configuration × Style | `none`: 11 combinations<br>`0`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1/Frame 2608247/1 | fill | Configuration × Style | `none`: 11 combinations<br>`md.sys.color.on-surface`: Numeric only \| Landscape |
| keyboard/Numerals/First row/1/Frame 2608247/1 | typography | Configuration × Style | `none`: 11 combinations<br>`mixed 21/24 tracking 0`: Numeric only \| Landscape |

1582 more rows in [tokens/keyboard.tokens.json](tokens/keyboard.tokens.json).


<a id="scrim"></a>

## Scrim

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55412-16960)

![Scrim](renders/scrim.png)

[Dark, redrawn](renders/scrim.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Scrim 100×100
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `100` |
| root | height |  | `100` |
| root | opacity |  | `0.32` |
| root | fill |  | `md.sys.color.scrim` |


<a id="device-frame"></a>

## Device frame

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=50770-11451)

![Device frame](renders/device-frame.png)

[Dark, redrawn](renders/device-frame.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Device frame 412×892
  Building Blocks/status-bar 412×52 → Building Blocks/status-bar [row, padding 10 24 10 24, gap auto]
  Building Blocks/navigation 412×24 → Building Blocks/navigation
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `892` |
| root | shape |  | `18` |
| root | fill |  | `md.sys.color.surface-container-lowest` |
| root | stroke |  | `md.sys.color.outline-variant` |
| root | stroke.width |  | `8` |
| Building Blocks-status-bar | layout.padding |  | `10 24 10 24` |
| Building Blocks-status-bar | layout.gap |  | `auto` |


<a id="focus-indicator"></a>

## Focus indicator

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58683-23015)

![Focus indicator](renders/focus-indicator.png)

[Dark, redrawn](renders/focus-indicator.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Focus indicator 100×100
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `100` |
| root | height |  | `100` |
| root | shape |  | `2` |
| root | stroke |  | `md.sys.color.secondary` |
| root | stroke.width |  | `3` |


<a id="shared-building-blocks-slot-component"></a>

## Shared Building Blocks/Slot-component

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=57314-35492)

![Shared Building Blocks/Slot-component](renders/shared-building-blocks-slot-component.png)

[Dark, redrawn](renders/shared-building-blocks-slot-component.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Shared Building Blocks/Slot-component 360×379 [column, padding 16 16 16 16, gap 0]
  Text 240×112 [column, padding 0 0 0 0, gap 4]
    Icon 40×40
      icon 33.33×26.67
    Slot 29×16 "slot"
    Replace this subcomponent in the variant properties with one you’ve built locally. 240×48 "Replace this subcomponent in the variant"
  Safety-zone 328×347 [column, padding 0 0 0 0, gap 4]
  Safety pattern 360×379 [column, padding 12 12 12 12, gap 4]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `379` |
| root | layout.padding |  | `16 16 16 16` |
| root | shape |  | `16` |
| root | fill |  | `md.sys.color.primary-container` |
| root | stroke |  | `md.sys.color.primary` |
| root | stroke.width |  | `2` |
| Text | layout.gap |  | `4` |
| Text/Icon | width |  | `40` |
| Text/Icon | height |  | `40` |
| Text/Icon/icon | width |  | `33.33` |
| Text/Icon/icon | height |  | `26.67` |
| Text/Icon/icon | fill |  | `md.sys.color.primary` |
| Text/Slot | fill |  | `md.sys.color.primary` |
| Text/Slot | typography |  | `Roboto Mono/Bold 12/16 tracking 0%` |
| Text/Replace this subcomponent in the variant properties with one you’ve built locally. | maxWidth |  | `240` |
| Text/Replace this subcomponent in the variant properties with one you’ve built locally. | fill |  | `md.sys.color.primary` |
| Text/Replace this subcomponent in the variant properties with one you’ve built locally. | typography |  | `Roboto Mono/Regular 11/16 tracking 0%` |
| Safety-zone | layout.gap |  | `4` |
| Safety-zone | shape |  | `8` |
| Safety-zone | fill |  | `md.sys.color.primary-container` |
| Safety-zone | stroke |  | `#ff00f5` |
| Safety-zone | stroke.width |  | `1` |
| Safety pattern | layout.padding |  | `12 12 12 12` |
| Safety pattern | layout.gap |  | `4` |
| Safety pattern | shape |  | `4` |
| Safety pattern | fill |  | `image(TILE) / 60%` |


<a id="building-blocks-status-bar"></a>

## Building Blocks/status-bar

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=50758-11369)

![Building Blocks/status-bar](renders/building-blocks-status-bar.png)

[Dark, redrawn](renders/building-blocks-status-bar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Camera Cutout | boolean | true |  |

### Anatomy

Default variant, sizes are width × height.

```text
Building Blocks/status-bar 412×52 [row, padding 10 24 10 24, gap auto]
  Time 29×20 "9:30"
  right icons 46×17
    Wifi 17×17
      Path 17×17
      Rectangle 17×17
      Path 17×17
      Path 17×14.17
    Signal 17×17
      Path 17×17
      Path 14.17×14.17
    Battery 8×15
      Base 8×15
      Charge 8×7
  Camera Cutout 24×24
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `52` |
| root | layout.padding |  | `10 24 10 24` |
| root | layout.gap |  | `auto` |
| Time | fill |  | `md.sys.color.on-surface` |
| Time | typography |  | `mixed 14/20 tracking 1%` |
| right icons | width |  | `46` |
| right icons | height |  | `17` |
| right icons/Wifi/Path#3 | opacity |  | `0.1` |
| right icons/Wifi/Path#3 | fill |  | `md.sys.color.on-surface` |
| right icons/Signal/Path#2 | fill |  | `md.sys.color.on-surface` |
| right icons/Battery/Base | opacity |  | `0.3` |
| right icons/Battery/Base | fill |  | `md.sys.color.on-surface` |
| right icons/Battery/Charge | fill |  | `md.sys.color.on-surface` |
| Camera Cutout | fill |  | `md.sys.color.on-surface` |


<a id="building-blocks-navigation"></a>

## Building Blocks/navigation

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=50783-11415)

![Building Blocks/navigation](renders/building-blocks-navigation.png)

[Dark, redrawn](renders/building-blocks-navigation.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Building Blocks/navigation 412×24
  handle 108×4
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `24` |
| handle | width |  | `108` |
| handle | height |  | `4` |
| handle | shape |  | `12` |
| handle | fill |  | `md.sys.color.on-surface` |


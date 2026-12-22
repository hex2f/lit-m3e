# Styles

Figma page: [Styles](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=49823-12141) · 4 components · 12 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [.Tonal palettes](#tonal-palettes) | current building block | 1 | [spec](specs/tonal-palettes.spec.json) | [tokens](tokens/tonal-palettes.tokens.json) |
| [.Schematic group](#schematic-group) | current building block | 1 | [spec](specs/schematic-group.spec.json) | [tokens](tokens/schematic-group.tokens.json) |
| [.Header](#header) | current building block | 1 | [spec](specs/header.spec.json) | [tokens](tokens/header.tokens.json) |
| [.Shape](#shape) | current building block | 9 | [spec](specs/shape.spec.json) | [tokens](tokens/shape.tokens.json) |

<a id="tonal-palettes"></a>

## .Tonal palettes

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55594-2481)

![.Tonal palettes](renders/tonal-palettes.png)

[Dark, redrawn](renders/tonal-palettes.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Tonal palettes 933×830
  Tonal Palettes 105×24 "Tonal Palettes"
  Primary 50×20 "Primary"
  primary0 61×108
  0 10×24 "0"
  primary10 61×108
  10 19×24 "10"
  primary20 61×108
  20 19×24 "20"
  primary30 61×108
  30 19×24 "30"
  primary40 61×108
  40 19×24 "40"
  primary50 61×108
  50 19×24 "50"
  primary60 61×108
  60 19×24 "60"
  primary70 61×108
  70 19×24 "70"
  primary80 61×108
  80 19×24 "80"
  primary90 61×108
  90 19×24 "90"
  primary95 61×108
  95 19×24 "95"
  primary99 61×108
  99 19×24 "99"
  primary100 61×108
  100 28×24 "100"
  Secondary 68×20 "Secondary"
  secondary0 61×108
  0 10×24 "0"
  secondary10 61×108
  10 19×24 "10"
  secondary20 61×108
  20 19×24 "20"
  secondary30 61×108
  30 19×24 "30"
  secondary40 61×108
  40 19×24 "40"
  secondary50 61×108
  50 19×24 "50"
  secondary60 61×108
  60 19×24 "60"
  secondary70 61×108
  70 19×24 "70"
  secondary80 61×108
  80 19×24 "80"
  secondary90 61×108
  90 19×24 "90"
  secondary95 61×108
  95 19×24 "95"
  secondary99 61×108
  99 19×24 "99"
  secondary100 61×108
  100 28×24 "100"
  Tertiary 50×20 "Tertiary"
  tertiary0 61×108
  0 10×24 "0"
  tertiary10 61×108
… 104 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| 0 | fill |  | `#ffffff` |
| 0 | typography |  | `mixed 16/24 tracking 0.1` |
| 10 | fill |  | `#ffffff` |
| 10 | typography |  | `mixed 16/24 tracking 0.1` |
| 20 | fill |  | `#ffffff` |
| 20 | typography |  | `mixed 16/24 tracking 0.1` |
| 30 | fill |  | `#ffffff` |
| 30 | typography |  | `mixed 16/24 tracking 0.1` |
| 40 | fill |  | `#ffffff` |
| 40 | typography |  | `mixed 16/24 tracking 0.1` |
| 50 | fill |  | `#ffffff` |
| 50 | typography |  | `mixed 16/24 tracking 0.1` |
| 60 | fill |  | `#000000` |
| 60 | typography |  | `mixed 16/24 tracking 0.1` |
| 70 | fill |  | `#000000` |
| 70 | typography |  | `mixed 16/24 tracking 0.1` |
| 80 | fill |  | `#000000` |
| 80 | typography |  | `mixed 16/24 tracking 0.1` |
| 90 | fill |  | `#000000` |
| 90 | typography |  | `mixed 16/24 tracking 0.1` |
| 95 | fill |  | `#000000` |
| 95 | typography |  | `mixed 16/24 tracking 0.1` |
| 99 | fill |  | `#000000` |
| 99 | typography |  | `mixed 16/24 tracking 0.1` |
| 100 | fill |  | `#000000` |
| 100 | typography |  | `mixed 16/24 tracking 0.1` |
| root | width |  | `933` |
| root | height |  | `830` |
| Tonal Palettes | fill |  | `md.sys.color.on-surface` |
| Tonal Palettes | typography |  | `md.sys.typescale.title-medium` |
| Primary | fill |  | `md.sys.color.on-surface` |
| Primary | typography |  | `md.sys.typescale.body-medium` |
| primary0 | fill |  | `#000000` |
| primary10 | fill |  | `#21005d` |
| primary20 | fill |  | `#381e72` |
| primary30 | fill |  | `#4f378b` |
| primary40 | fill |  | `#6750a4` |
| primary50 | fill |  | `#7f67be` |
| primary60 | fill |  | `#9a82db` |
| primary70 | fill |  | `#b69df8` |
| primary80 | fill |  | `#d0bcff` |
| primary90 | fill |  | `#eaddff` |
| primary95 | fill |  | `#f6edff` |
| primary99 | fill |  | `#fffbfe` |
| primary100 | fill |  | `#ffffff` |
| Secondary | fill |  | `md.sys.color.on-surface` |
| Secondary | typography |  | `md.sys.typescale.body-medium` |
| secondary0 | fill |  | `#000000` |
| 0#2 | fill |  | `#ffffff` |
| 0#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary10 | fill |  | `#1d192b` |
| 10#2 | fill |  | `#ffffff` |
| 10#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary20 | fill |  | `#332d41` |
| 20#2 | fill |  | `#ffffff` |
| 20#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary30 | fill |  | `#4a4458` |
| 30#2 | fill |  | `#ffffff` |
| 30#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary40 | fill |  | `#625b71` |
| 40#2 | fill |  | `#ffffff` |
| 40#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary50 | fill |  | `#7a7289` |
| 50#2 | fill |  | `#ffffff` |
| 50#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary60 | fill |  | `#958da5` |
| 60#2 | fill |  | `#000000` |
| 60#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary70 | fill |  | `#b0a7c0` |
| 70#2 | fill |  | `#000000` |
| 70#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary80 | fill |  | `#ccc2dc` |
| 80#2 | fill |  | `#000000` |
| 80#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary90 | fill |  | `#e8def8` |
| 90#2 | fill |  | `#000000` |
| 90#2 | typography |  | `mixed 16/24 tracking 0.1` |
| secondary95 | fill |  | `#f6edff` |
| 95#2 | fill |  | `#000000` |
| 95#2 | typography |  | `mixed 16/24 tracking 0.1` |

170 more rows in [tokens/tonal-palettes.tokens.json](tokens/tonal-palettes.tokens.json).


<a id="schematic-group"></a>

## .Schematic group

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55594-2482)

![.Schematic group](renders/schematic-group.png)

[Dark, redrawn](renders/schematic-group.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Schematic group 1696×532
  scheme 808×532 [column, padding 0 0 0 0, gap 16]
    top row 808×186
      Error 196×186 [column, padding 0 0 0 0, gap 4]
        swatch group 196×91 [column, padding 0 0 0 0, gap 0]
          .Swatch 196×51 [column, padding 10 12 12 12, gap auto]
            Role 172×16 "Error"
            Token 172×16 "E-40"
          .Swatch 196×40 [column, padding 10 12 12 12, gap auto]
            Role 172×16 "On Error"
            Token 172×16 "E-100"
        swatch group 196×91 [column, padding 0 0 0 0, gap 0]
          .Swatch 196×51 [column, padding 10 12 12 12, gap auto]
            Role 172×16 "Error Container"
            Token 172×16 "E-90"
          .Swatch 196×40 [column, padding 10 12 12 12, gap auto]
            Role 172×16 "On Error Container"
            Token 172×16 "E-30"
      Primary Secondary Tertiary 596×186
        Primary 196×186 [column, padding 0 0 0 0, gap 4]
          swatch group 196×91 [column, padding 0 0 0 0, gap 0]
            .Swatch 196×51 [column, padding 10 12 12 12, gap auto]
              Role 172×32 "Primary "
              Token 172×16 "P-40"
            .Swatch 196×40 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "On Primary"
              Token 172×16 "P-100"
          swatch group 196×91 [column, padding 0 0 0 0, gap 0]
            .Swatch 196×51 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "Primary Container"
              Token 172×16 "P-90"
            .Swatch 196×40 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "On Primary Container"
              Token 172×16 "P-30"
        Secondary 196×186 [column, padding 0 0 0 0, gap 4]
          swatch group 196×91 [column, padding 0 0 0 0, gap 0]
            .Swatch 196×51 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "Secondary"
              Token 172×16 "S-40"
            .Swatch 196×40 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "On Secondary"
              Token 172×16 "S-100"
          swatch group 196×91 [column, padding 0 0 0 0, gap 0]
            .Swatch 196×51 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "Secondary Container"
              Token 172×16 "S-90"
            .Swatch 196×40 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "On Secondary Container"
              Token 172×16 "S-30"
        Tertiary 196×186 [column, padding 0 0 0 0, gap 4]
          swatch group 196×91 [column, padding 0 0 0 0, gap 0]
            .Swatch 196×51 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "Tertiary"
              Token 172×16 "T-40"
            .Swatch 196×40 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "On Tertiary"
              Token 172×16 "T-100"
          swatch group 196×91 [column, padding 0 0 0 0, gap 0]
            .Swatch 196×51 [column, padding 10 12 12 12, gap auto]
              Role 172×16 "Tertiary Container"
… 273 more, see spec
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `1696` |
| root | height |  | `532` |
| scheme | layout.gap |  | `16` |
| scheme/top row/Error | layout.gap |  | `4` |
| scheme/top row/Error/swatch group/.Swatch | layout.padding |  | `10 12 12 12` |
| scheme/top row/Error/swatch group/.Swatch | layout.gap |  | `auto` |
| scheme/top row/Error/swatch group/.Swatch | fill |  | `md.sys.color.error` |
| scheme/top row/Error/swatch group/.Swatch/Role | fill |  | `md.sys.color.on-error` |
| scheme/top row/Error/swatch group/.Swatch/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Error/swatch group/.Swatch/Token | fill |  | `md.sys.color.on-error` |
| scheme/top row/Error/swatch group/.Swatch/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Error/swatch group/.Swatch#2 | layout.padding |  | `10 12 12 12` |
| scheme/top row/Error/swatch group/.Swatch#2 | layout.gap |  | `auto` |
| scheme/top row/Error/swatch group/.Swatch#2 | fill |  | `md.sys.color.on-error` |
| scheme/top row/Error/swatch group/.Swatch#2/Role | fill |  | `md.sys.color.error` |
| scheme/top row/Error/swatch group/.Swatch#2/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Error/swatch group/.Swatch#2/Token | fill |  | `md.sys.color.error` |
| scheme/top row/Error/swatch group/.Swatch#2/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Error/swatch group#2/.Swatch | layout.padding |  | `10 12 12 12` |
| scheme/top row/Error/swatch group#2/.Swatch | layout.gap |  | `auto` |
| scheme/top row/Error/swatch group#2/.Swatch | fill |  | `md.sys.color.error-container` |
| scheme/top row/Error/swatch group#2/.Swatch/Role | fill |  | `md.sys.color.on-error-container` |
| scheme/top row/Error/swatch group#2/.Swatch/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Error/swatch group#2/.Swatch/Token | fill |  | `md.sys.color.on-error-container` |
| scheme/top row/Error/swatch group#2/.Swatch/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Error/swatch group#2/.Swatch#2 | layout.padding |  | `10 12 12 12` |
| scheme/top row/Error/swatch group#2/.Swatch#2 | layout.gap |  | `auto` |
| scheme/top row/Error/swatch group#2/.Swatch#2 | fill |  | `md.sys.color.on-error-container` |
| scheme/top row/Error/swatch group#2/.Swatch#2/Role | fill |  | `md.sys.color.error-container` |
| scheme/top row/Error/swatch group#2/.Swatch#2/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Error/swatch group#2/.Swatch#2/Token | fill |  | `md.sys.color.error-container` |
| scheme/top row/Error/swatch group#2/.Swatch#2/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Primary | layout.gap |  | `4` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch | layout.padding |  | `10 12 12 12` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch | layout.gap |  | `auto` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch | fill |  | `md.sys.color.primary` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch/Role | fill |  | `md.sys.color.on-primary` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch/Token | fill |  | `md.sys.color.on-primary` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch#2 | layout.padding |  | `10 12 12 12` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch#2 | layout.gap |  | `auto` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch#2 | fill |  | `md.sys.color.on-primary` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch#2/Role | fill |  | `md.sys.color.primary` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch#2/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch#2/Token | fill |  | `md.sys.color.primary` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group/.Swatch#2/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch | layout.padding |  | `10 12 12 12` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch | layout.gap |  | `auto` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch | fill |  | `md.sys.color.primary-container` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch/Role | fill |  | `md.sys.color.on-primary-container` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch/Token | fill |  | `md.sys.color.on-primary-container` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch#2 | layout.padding |  | `10 12 12 12` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch#2 | layout.gap |  | `auto` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch#2 | fill |  | `md.sys.color.on-primary-container` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch#2/Role | fill |  | `md.sys.color.primary-container` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch#2/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch#2/Token | fill |  | `md.sys.color.primary-container` |
| scheme/top row/Primary Secondary Tertiary/Primary/swatch group#2/.Swatch#2/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Secondary | layout.gap |  | `4` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch | layout.padding |  | `10 12 12 12` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch | layout.gap |  | `auto` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch | fill |  | `md.sys.color.secondary` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch/Role | fill |  | `md.sys.color.on-secondary` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch/Token | fill |  | `md.sys.color.on-secondary` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch#2 | layout.padding |  | `10 12 12 12` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch#2 | layout.gap |  | `auto` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch#2 | fill |  | `md.sys.color.on-secondary` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch#2/Role | fill |  | `md.sys.color.secondary` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch#2/Role | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch#2/Token | fill |  | `md.sys.color.secondary` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group/.Swatch#2/Token | typography |  | `md.sys.typescale.label-small` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group#2/.Swatch | layout.padding |  | `10 12 12 12` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group#2/.Swatch | layout.gap |  | `auto` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group#2/.Swatch | fill |  | `md.sys.color.secondary-container` |
| scheme/top row/Primary Secondary Tertiary/Secondary/swatch group#2/.Swatch/Role | fill |  | `md.sys.color.on-secondary-container` |

572 more rows in [tokens/schematic-group.tokens.json](tokens/schematic-group.tokens.json).


<a id="header"></a>

## .Header

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52040-21485)

![.Header](renders/header.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/header.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Definition | text | Use typography to present your design and content as clearly and efficiently as possible. |  |
| Link | text | See design guideline |  |
| Component | text | Typography |  |

### Anatomy

Default variant, sizes are width × height.

```text
.Header 1055×411 [column, padding 52 52 0 52, gap 60] (hidden)
  Logo 951×40
    Logo 40×40
      Vector 40×40
      Vector 28×28
      Vector 27.86×27.86
  Title 951×198 [column, padding 0 0 0 0, gap 24]
    Component name 415×94 "Typography"
    Link 220×32 "See design guideline"
    Definition 951×24 "Use typography to present your design an"
  Horizontal/Full-width 951×1 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0]
  .Shape 685.67×694.74 → .Shape
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `1055` |
| root | height |  | `411` |
| root | layout.padding |  | `52 52 0 52` |
| root | layout.gap |  | `60` |
| root | shape |  | `md.sys.shape.corner.extra-large (28 28 0 0)` |
| root | fill |  | `figma.add-ons.section-background` |
| Logo/Logo/Vector | stroke |  | `md.sys.color.on-surface` |
| Logo/Logo/Vector | stroke.width |  | `1` |
| Logo/Logo/Vector#2 | stroke |  | `md.sys.color.on-surface` |
| Logo/Logo/Vector#2 | stroke.width |  | `1` |
| Logo/Logo/Vector#3 | stroke |  | `md.sys.color.on-surface` |
| Logo/Logo/Vector#3 | stroke.width |  | `1` |
| Title | layout.gap |  | `24` |
| Title/Component name | fill |  | `md.sys.color.on-surface` |
| Title/Component name | typography |  | `Roboto/Regular 80/auto tracking 0` |
| Title/Link | fill |  | `md.sys.color.primary` |
| Title/Link | typography |  | `Roboto/Regular 24/32 tracking 0` |
| Title/Definition | fill |  | `md.sys.color.on-surface` |
| Title/Definition | typography |  | `Roboto/Regular 18/24 tracking 0%` |
| .Shape | opacity |  | `0.3` |


<a id="shape"></a>

## .Shape

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55343-12390)

![.Shape](renders/shape.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/shape.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Shape | variant | 1 | 1, 2, 3, 4, 5, 6, 7, 8, 9 |

### Anatomy

Default variant (Shape=1), sizes are width × height.

```text
.Shape 685.67×694.74
  Vector 685.67×694.74
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Shape | 9 values, see tokens file |
| root | height | Shape | 9 values, see tokens file |
| Group 5 | width | Shape | `none`: 8 combinations<br>`773.46`: 8 |
| Group 5 | height | Shape | `none`: 8 combinations<br>`675.07`: 8 |
| Group 5/Vector | width | Shape | `none`: 8 combinations<br>`773.46`: 8 |
| Group 5/Vector | height | Shape | `none`: 8 combinations<br>`675.07`: 8 |
| Group 5/Vector | fill | Shape | `none`: 8 combinations<br>`md.sys.color.primary-container`: 8 |
| Group 5/Vector#2 | width | Shape | `none`: 8 combinations<br>`209.68`: 8 |
| Group 5/Vector#2 | height | Shape | `none`: 8 combinations<br>`231.33`: 8 |
| Group 5/Vector#2 | fill | Shape | `none`: 8 combinations<br>`md.sys.color.primary-container`: 8 |
| Vector | width | Shape | 9 values, see tokens file |
| Vector | height | Shape | 9 values, see tokens file |
| Vector | fill | Shape | `md.sys.color.primary-container`: 8 combinations<br>`none`: 8 |


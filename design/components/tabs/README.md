# Tabs

Figma page: [Tabs](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14258) · 6 components · 50 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Tabs](#tabs) | current | 10 | [spec](specs/tabs.spec.json) | [tokens](tokens/tabs.tokens.json) |
| [Primary tabs/Icon and label](#primary-tabs-icon-and-label) | current | 8 | [spec](specs/primary-tabs-icon-and-label.spec.json) | [tokens](tokens/primary-tabs-icon-and-label.tokens.json) |
| [Primary tabs/Icon only](#primary-tabs-icon-only) | current | 8 | [spec](specs/primary-tabs-icon-only.spec.json) | [tokens](tokens/primary-tabs-icon-only.tokens.json) |
| [Primary tabs/Label only](#primary-tabs-label-only) | current | 8 | [spec](specs/primary-tabs-label-only.spec.json) | [tokens](tokens/primary-tabs-label-only.tokens.json) |
| [Secondary tabs/Label only](#secondary-tabs-label-only) | current | 8 | [spec](specs/secondary-tabs-label-only.spec.json) | [tokens](tokens/secondary-tabs-label-only.tokens.json) |
| [Secondary tabs/Icon and label](#secondary-tabs-icon-and-label) | current | 8 | [spec](specs/secondary-tabs-icon-and-label.spec.json) | [tokens](tokens/secondary-tabs-icon-and-label.tokens.json) |

<a id="tabs"></a>

## Tabs

Tabs organize and allow navigation between groups of content that are related and at the same level of hierarchy.


🛠 Additional options
Tab - Select the state of tabs by selecting the individual tab and editing the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54563-40023) · [Guidelines](https://m3.material.io/components/tabs/overview)

![Tabs](renders/tabs.png)

[Dark, redrawn](renders/tabs.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Tab group | slot |  |  |
| Configuration | variant | Fixed | Fixed, Scrollable |
| Style | variant | Primary | Primary, Secondary |
| Layout | variant | Label only | Icon only, Label & icon, Label only |

### Anatomy

Default variant (Configuration=Fixed, Style=Primary, Layout=Label only), sizes are width × height.

```text
Tabs 360×48 [column, padding 0 0 0 0, gap 0]
  Tab group 360×47 [row, padding 0 0 0 0, gap 0]
    Tab 1 120×47 → Primary tabs/Label only [column, padding 0 0 0 0, gap 0]
    Tab 2 120×47 → Primary tabs/Label only [column, padding 0 0 0 0, gap 0]
    Tab 3 120×47 → Primary tabs/Label only [column, padding 0 0 0 0, gap 0]
    Tab 4 90×47 → Primary tabs/Label only [column, padding 0 0 0 0, gap 0] (hidden)
    Tab 5 72×47 → Primary tabs/Label only [column, padding 0 0 0 0, gap 0] (hidden)
  Divider 360×1 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height | Style × Layout | `48`: Secondary \| Label & icon; Secondary \| Label only; Primary \| Icon only; Primary \| Label only<br>`64`: Primary \| Label & icon |
| root | fill |  | `md.sys.color.surface` |
| Tab group | height | Style × Layout | `47`: Secondary \| Label & icon; Secondary \| Label only; Primary \| Icon only; Primary \| Label only<br>`63`: Primary \| Label & icon |
| Tab group | layout.padding | Configuration | `0 0 0 0`: Fixed<br>`0 0 0 52`: Scrollable |
| Tab group/Tab 1 | width | Configuration | `120`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 1 | height | Style × Layout | `47`: Secondary \| Label & icon; Secondary \| Label only; Primary \| Icon only; Primary \| Label only<br>`63`: Primary \| Label & icon |
| Tab group/Tab 1 | fill |  | `md.sys.color.surface` |
| Tab group/Tab 2 | width | Configuration | `120`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 2 | height | Style × Layout | `47`: Secondary \| Label & icon; Secondary \| Label only; Primary \| Icon only; Primary \| Label only<br>`63`: Primary \| Label & icon |
| Tab group/Tab 2 | fill |  | `md.sys.color.surface` |
| Tab group/Tab 3 | width | Configuration | `120`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 3 | height | Style × Layout | `47`: Secondary \| Label & icon; Secondary \| Label only; Primary \| Icon only; Primary \| Label only<br>`63`: Primary \| Label & icon |
| Tab group/Tab 3 | fill |  | `md.sys.color.surface` |
| Tab group/Tab 4 | width | Configuration × Style × Layout | `90`: 7 combinations<br>`72`: Fixed \| Secondary \| Label only; Fixed \| Primary \| Icon only; Fixed \| Primary \| Label & icon |
| Tab group/Tab 4 | height | Style × Layout | `47`: Secondary \| Label & icon; Secondary \| Label only; Primary \| Icon only; Primary \| Label only<br>`63`: Primary \| Label & icon |
| Tab group/Tab 4 | fill |  | `md.sys.color.surface` |
| Tab group/Tab 5 | width | Configuration | `72`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 5 | height | Style × Layout | `47`: Secondary \| Label & icon; Secondary \| Label only; Primary \| Icon only; Primary \| Label only<br>`63`: Primary \| Label & icon |
| Tab group/Tab 5 | fill |  | `md.sys.color.surface` |
| Tab group/Tab 6 | width | Configuration | `none`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 6 | height | Configuration × Style × Layout | `none`: Fixed \| Secondary \| Label & icon; Fixed \| Secondary \| Label only; Fixed \| Primary \| Icon only; Fixed \| Primary \| Label & icon; Fixed \| Primary \| Label only<br>`47`: Scrollable \| Secondary \| Label & icon; Scrollable \| Secondary \| Label only; Scrollable \| Primary \| Icon only; Scrollable \| Primary \| Label only<br>`63`: Scrollable \| Primary \| Label & icon |
| Tab group/Tab 6 | layout.padding | Configuration | `none`: Fixed<br>`0 0 0 0`: Scrollable |
| Tab group/Tab 6 | layout.gap | Configuration | `none`: Fixed<br>`0`: Scrollable |
| Tab group/Tab 6 | fill | Configuration | `none`: Fixed<br>`md.sys.color.surface`: Scrollable |
| Tab group/Tab 7 | width | Configuration | `none`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 7 | height | Configuration × Style × Layout | `none`: Fixed \| Secondary \| Label & icon; Fixed \| Secondary \| Label only; Fixed \| Primary \| Icon only; Fixed \| Primary \| Label & icon; Fixed \| Primary \| Label only<br>`47`: Scrollable \| Secondary \| Label & icon; Scrollable \| Secondary \| Label only; Scrollable \| Primary \| Icon only; Scrollable \| Primary \| Label only<br>`63`: Scrollable \| Primary \| Label & icon |
| Tab group/Tab 7 | layout.padding | Configuration | `none`: Fixed<br>`0 0 0 0`: Scrollable |
| Tab group/Tab 7 | layout.gap | Configuration | `none`: Fixed<br>`0`: Scrollable |
| Tab group/Tab 7 | fill | Configuration | `none`: Fixed<br>`md.sys.color.surface`: Scrollable |
| Tab group/Tab 8 | width | Configuration | `none`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 8 | height | Configuration × Style × Layout | `none`: Fixed \| Secondary \| Label & icon; Fixed \| Secondary \| Label only; Fixed \| Primary \| Icon only; Fixed \| Primary \| Label & icon; Fixed \| Primary \| Label only<br>`47`: Scrollable \| Secondary \| Label & icon; Scrollable \| Secondary \| Label only; Scrollable \| Primary \| Icon only; Scrollable \| Primary \| Label only<br>`63`: Scrollable \| Primary \| Label & icon |
| Tab group/Tab 8 | layout.padding | Configuration | `none`: Fixed<br>`0 0 0 0`: Scrollable |
| Tab group/Tab 8 | layout.gap | Configuration | `none`: Fixed<br>`0`: Scrollable |
| Tab group/Tab 8 | fill | Configuration | `none`: Fixed<br>`md.sys.color.surface`: Scrollable |
| Tab group/Tab 9 | width | Configuration | `none`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 9 | height | Configuration × Style × Layout | `none`: Fixed \| Secondary \| Label & icon; Fixed \| Secondary \| Label only; Fixed \| Primary \| Icon only; Fixed \| Primary \| Label & icon; Fixed \| Primary \| Label only<br>`47`: Scrollable \| Secondary \| Label & icon; Scrollable \| Secondary \| Label only; Scrollable \| Primary \| Icon only; Scrollable \| Primary \| Label only<br>`63`: Scrollable \| Primary \| Label & icon |
| Tab group/Tab 9 | layout.padding | Configuration | `none`: Fixed<br>`0 0 0 0`: Scrollable |
| Tab group/Tab 9 | layout.gap | Configuration | `none`: Fixed<br>`0`: Scrollable |
| Tab group/Tab 9 | fill | Configuration | `none`: Fixed<br>`md.sys.color.surface`: Scrollable |
| Tab group/Tab 10 | width | Configuration | `none`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 10 | height | Configuration × Style × Layout | `none`: Fixed \| Secondary \| Label & icon; Fixed \| Secondary \| Label only; Fixed \| Primary \| Icon only; Fixed \| Primary \| Label & icon; Fixed \| Primary \| Label only<br>`47`: Scrollable \| Secondary \| Label & icon; Scrollable \| Secondary \| Label only; Scrollable \| Primary \| Icon only; Scrollable \| Primary \| Label only<br>`63`: Scrollable \| Primary \| Label & icon |
| Tab group/Tab 10 | layout.padding | Configuration | `none`: Fixed<br>`0 0 0 0`: Scrollable |
| Tab group/Tab 10 | layout.gap | Configuration | `none`: Fixed<br>`0`: Scrollable |
| Tab group/Tab 10 | fill | Configuration | `none`: Fixed<br>`md.sys.color.surface`: Scrollable |
| Tab group/Tab 11 | width | Configuration | `none`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 11 | height | Configuration × Style × Layout | `none`: Fixed \| Secondary \| Label & icon; Fixed \| Secondary \| Label only; Fixed \| Primary \| Icon only; Fixed \| Primary \| Label & icon; Fixed \| Primary \| Label only<br>`47`: Scrollable \| Secondary \| Label & icon; Scrollable \| Secondary \| Label only; Scrollable \| Primary \| Icon only; Scrollable \| Primary \| Label only<br>`63`: Scrollable \| Primary \| Label & icon |
| Tab group/Tab 11 | layout.padding | Configuration | `none`: Fixed<br>`0 0 0 0`: Scrollable |
| Tab group/Tab 11 | layout.gap | Configuration | `none`: Fixed<br>`0`: Scrollable |
| Tab group/Tab 11 | fill | Configuration | `none`: Fixed<br>`md.sys.color.surface`: Scrollable |
| Tab group/Tab 12 | width | Configuration | `none`: Fixed<br>`90`: Scrollable |
| Tab group/Tab 12 | height | Configuration × Style × Layout | `none`: Fixed \| Secondary \| Label & icon; Fixed \| Secondary \| Label only; Fixed \| Primary \| Icon only; Fixed \| Primary \| Label & icon; Fixed \| Primary \| Label only<br>`47`: Scrollable \| Secondary \| Label & icon; Scrollable \| Secondary \| Label only; Scrollable \| Primary \| Icon only; Scrollable \| Primary \| Label only<br>`63`: Scrollable \| Primary \| Label & icon |
| Tab group/Tab 12 | layout.padding | Configuration | `none`: Fixed<br>`0 0 0 0`: Scrollable |
| Tab group/Tab 12 | layout.gap | Configuration | `none`: Fixed<br>`0`: Scrollable |
| Tab group/Tab 12 | fill | Configuration | `none`: Fixed<br>`md.sys.color.surface`: Scrollable |
| Divider | width |  | `360` |
| Divider | height |  | `1` |


<a id="primary-tabs-icon-and-label"></a>

## Primary tabs/Icon and label

Primary tabs label and icon building blocks

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54563-40142)

![Primary tabs/Icon and label](renders/primary-tabs-icon-and-label.png)

[Dark, redrawn](renders/primary-tabs-icon-and-label.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Label text | text | Tab |  |
| Show focus indicator | boolean | false |  |
| Show badge | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
Primary tabs/Icon and label 56×64 [column, padding 0 0 0 0, gap 0]
  State-layer 56×64 [row, padding 0 16 0 16, gap 0]
    Tab Contents 24×64 [column, padding 10 0 8 0, gap 2]
      Icon & badge 24×24
        icon 24×24 icon:stars
        Badges 6×6 → Badges [row, padding 2 2 2 2, gap 0] (hidden)
      Label 24×20 "Tab"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `56` |
| root | height |  | `64` |
| root | fill |  | `md.sys.color.surface` |
| State-layer | width |  | `56` |
| State-layer | height |  | `64` |
| State-layer | layout.padding |  | `0 16 0 16` |
| State-layer | fill | Selected × State | `md.sys.color.primary@8%`: True \| Pressed; True \| Hovered<br>`md.sys.color.primary@10%`: True \| Focused<br>`none`: True \| Enabled; False \| Enabled<br>`md.sys.color.on-surface@8%`: False \| Pressed; False \| Hovered<br>`md.sys.color.on-surface@10%`: False \| Focused |
| State-layer/Tab Contents | layout.padding |  | `10 0 8 0` |
| State-layer/Tab Contents | layout.gap |  | `2` |
| State-layer/Tab Contents/Icon & badge | width |  | `24` |
| State-layer/Tab Contents/Icon & badge | height |  | `24` |
| State-layer/Tab Contents/Icon & badge/icon | width |  | `24` |
| State-layer/Tab Contents/Icon & badge/icon | height |  | `24` |
| State-layer/Tab Contents/Icon & badge/icon | icon.color | Selected × State | `md.sys.color.primary`: True \| Pressed; True \| Focused; True \| Hovered; True \| Enabled<br>`md.sys.color.on-surface`: False \| Pressed; False \| Focused; False \| Hovered<br>`md.sys.color.on-surface-variant`: False \| Enabled |
| State-layer/Tab Contents/Icon & badge/Badges | layout.padding |  | `2 2 2 2` |
| State-layer/Tab Contents/Icon & badge/Badges | shape |  | `full (100)` |
| State-layer/Tab Contents/Icon & badge/Badges | fill |  | `md.sys.color.error` |
| State-layer/Tab Contents/Label | fill | Selected × State | `md.sys.color.primary`: True \| Pressed; True \| Focused; True \| Hovered; True \| Enabled<br>`md.sys.color.on-surface`: False \| Pressed; False \| Focused; False \| Hovered<br>`md.sys.color.on-surface-variant`: False \| Enabled |
| State-layer/Tab Contents/Label | typography |  | `md.sys.typescale.title-small` |
| State-layer/Tab Contents/Indicator | width | Selected | `24`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator | height | Selected | `6`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | width | Selected | `20`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | height | Selected | `3`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | shape | Selected | `100 100 0 0`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | fill | Selected | `md.sys.color.primary`: True<br>`none`: False |
| Focus indicator | width | State | `none`: Pressed; Hovered; Enabled<br>`50`: Focused |
| Focus indicator | height | Selected × State | `none`: True \| Pressed; True \| Hovered; True \| Enabled; False \| Pressed; False \| Hovered; False \| Enabled<br>`53`: True \| Focused<br>`58`: False \| Focused |
| Focus indicator | shape | State | `none`: Pressed; Hovered; Enabled<br>`12`: Focused |
| Focus indicator | stroke | State | `none`: Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Pressed; Hovered; Enabled<br>`3`: Focused |
| State-layer/Ripple | width | State | `56`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | height | State | `120`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | fill | Selected × State | `md.sys.color.primary@10%`: True \| Pressed<br>`none`: True \| Focused; True \| Hovered; True \| Enabled; False \| Focused; False \| Hovered; False \| Enabled<br>`md.sys.color.on-surface@10%`: False \| Pressed |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="primary-tabs-icon-only"></a>

## Primary tabs/Icon only

Primary tabs icon only building blocks

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54563-40209)

![Primary tabs/Icon only](renders/primary-tabs-icon-only.png)

[Dark, redrawn](renders/primary-tabs-icon-only.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Show focus indicator | boolean | false |  |
| Show badge | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
Primary tabs/Icon only 56×48 [row, padding 0 0 0 0, gap 0]
  State-layer 56×48 [column, padding 0 16 0 16, gap 0]
    Tab Contents 24×48 [row, padding 12 0 12 0, gap 0]
      Icon & badge 24×24
        Icon 24×24 icon:stars
        Badges 6×6 → Badges [row, padding 2 2 2 2, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `56` |
| root | height |  | `48` |
| root | fill |  | `md.sys.color.surface` |
| State-layer | width |  | `56` |
| State-layer | height |  | `48` |
| State-layer | layout.padding |  | `0 16 0 16` |
| State-layer | fill | Selected × State | `md.sys.color.primary@8%`: True \| Pressed; True \| Hovered<br>`md.sys.color.primary@10%`: True \| Focused<br>`none`: True \| Enabled; False \| Enabled<br>`md.sys.color.on-surface@8%`: False \| Pressed; False \| Hovered<br>`md.sys.color.on-surface@10%`: False \| Focused |
| State-layer/Ripple | width | State | `56`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | height | State | `120`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | fill | Selected × State | `md.sys.color.primary@10%`: True \| Pressed<br>`none`: True \| Focused; True \| Hovered; True \| Enabled; False \| Focused; False \| Hovered; False \| Enabled<br>`md.sys.color.on-surface@10%`: False \| Pressed |
| State-layer/Tab Contents | layout.padding |  | `12 0 12 0` |
| State-layer/Tab Contents/Icon & badge | width |  | `24` |
| State-layer/Tab Contents/Icon & badge | height |  | `24` |
| State-layer/Tab Contents/Icon & badge/Icon | width |  | `24` |
| State-layer/Tab Contents/Icon & badge/Icon | height |  | `24` |
| State-layer/Tab Contents/Icon & badge/Icon | icon.color | Selected × State | `md.sys.color.primary`: True \| Pressed; True \| Focused; True \| Hovered; True \| Enabled<br>`md.sys.color.on-surface`: False \| Pressed; False \| Focused; False \| Hovered<br>`md.sys.color.on-surface-variant`: False \| Enabled |
| State-layer/Tab Contents/Icon & badge/Badges | layout.padding |  | `2 2 2 2` |
| State-layer/Tab Contents/Icon & badge/Badges | shape |  | `full (100)` |
| State-layer/Tab Contents/Icon & badge/Badges | fill |  | `md.sys.color.error` |
| State-layer/Tab Contents/Indicator | width | Selected | `24`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator | height | Selected | `6`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | width | Selected | `20`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | height | Selected | `3`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | shape | Selected | `100 100 0 0`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | fill | Selected | `md.sys.color.primary`: True<br>`none`: False |
| Focus indicator | width | State | `none`: Pressed; Hovered; Enabled<br>`50`: Focused |
| Focus indicator | height | Selected × State | `none`: True \| Pressed; True \| Hovered; True \| Enabled; False \| Pressed; False \| Hovered; False \| Enabled<br>`37`: True \| Focused<br>`42`: False \| Focused |
| Focus indicator | shape | State | `none`: Pressed; Hovered; Enabled<br>`12`: Focused |
| Focus indicator | stroke | State | `none`: Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="primary-tabs-label-only"></a>

## Primary tabs/Label only

Primary tabs label only building blocks

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54563-40268)

![Primary tabs/Label only](renders/primary-tabs-label-only.png)

[Dark, redrawn](renders/primary-tabs-label-only.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | Tab |  |
| Show focus indicator | boolean | false |  |
| Show badge | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
Primary tabs/Label only 56×48 [column, padding 0 0 0 0, gap 0]
  State-layer 56×48 [column, padding 0 16 0 16, gap 0]
    Tab Contents 24×48 [row, padding 14 0 14 0, gap 4]
      Label 24×20 "Tab"
      Badges 6×6 → Badges [row, padding 2 2 2 2, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `56` |
| root | height |  | `48` |
| root | fill |  | `md.sys.color.surface` |
| State-layer | width |  | `56` |
| State-layer | height |  | `48` |
| State-layer | layout.padding |  | `0 16 0 16` |
| State-layer | fill | Selected × State | `md.sys.color.primary@8%`: True \| Pressed; True \| Hovered<br>`md.sys.color.primary@10%`: True \| Focused<br>`none`: True \| Enabled; False \| Enabled<br>`md.sys.color.on-surface@8%`: False \| Pressed; False \| Hovered<br>`md.sys.color.on-surface@10%`: False \| Focused |
| State-layer/Ripple | width | State | `56`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | height | State | `120`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | fill | Selected × State | `md.sys.color.primary@10%`: True \| Pressed<br>`none`: True \| Focused; True \| Hovered; True \| Enabled; False \| Focused; False \| Hovered; False \| Enabled<br>`md.sys.color.on-surface@10%`: False \| Pressed |
| State-layer/Tab Contents | layout.padding |  | `14 0 14 0` |
| State-layer/Tab Contents | layout.gap |  | `4` |
| State-layer/Tab Contents/Label | fill | Selected × State | `md.sys.color.primary`: True \| Pressed; True \| Focused; True \| Hovered; True \| Enabled<br>`md.sys.color.on-surface`: False \| Pressed; False \| Focused; False \| Hovered<br>`md.sys.color.on-surface-variant`: False \| Enabled |
| State-layer/Tab Contents/Label | typography |  | `md.sys.typescale.title-small` |
| State-layer/Tab Contents/Indicator | width | Selected | `24`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator | height | Selected | `14`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | width | Selected | `20`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | height | Selected | `3`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | shape | Selected | `100 100 0 0`: True<br>`none`: False |
| State-layer/Tab Contents/Indicator/Shape | fill | Selected | `md.sys.color.primary`: True<br>`none`: False |
| State-layer/Tab Contents/Badges | layout.padding |  | `2 2 2 2` |
| State-layer/Tab Contents/Badges | shape |  | `full (100)` |
| State-layer/Tab Contents/Badges | fill |  | `md.sys.color.error` |
| Focus indicator | width | State | `none`: Pressed; Hovered; Enabled<br>`50`: Focused |
| Focus indicator | height | Selected × State | `none`: True \| Pressed; True \| Hovered; True \| Enabled; False \| Pressed; False \| Hovered; False \| Enabled<br>`37`: True \| Focused<br>`42`: False \| Focused |
| Focus indicator | shape | State | `none`: Pressed; Hovered; Enabled<br>`12`: Focused |
| Focus indicator | stroke | State | `none`: Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="secondary-tabs-label-only"></a>

## Secondary tabs/Label only

Secondary tabs label only building blocks

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54563-40319)

![Secondary tabs/Label only](renders/secondary-tabs-label-only.png)

[Dark, redrawn](renders/secondary-tabs-label-only.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | Tab |  |
| Show focus indicator | boolean | false |  |
| Show badge | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
Secondary tabs/Label only 56×48 [column, padding 0 0 0 0, gap 0]
  State-layer 56×48 [column, padding 14 16 14 16, gap 0]
    Tab Contents 24×20 [row, padding 0 0 0 0, gap 4]
      Label 24×20 "Tab"
      Badges 6×6 → Badges [row, padding 2 2 2 2, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `56` |
| root | height |  | `48` |
| root | fill |  | `md.sys.color.surface` |
| State-layer | width |  | `56` |
| State-layer | height |  | `48` |
| State-layer | layout.padding |  | `14 16 14 16` |
| State-layer | fill | State | `md.sys.color.on-surface@8%`: Pressed; Hovered<br>`md.sys.color.on-surface@10%`: Focused<br>`none`: Enabled |
| State-layer/Ripple | width | State | `55.54`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | height | State | `120`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | fill | State | `md.sys.color.on-surface@10%`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Indicator | width | Selected | `56`: True<br>`none`: False |
| State-layer/Indicator | height | Selected | `2`: True<br>`none`: False |
| State-layer/Indicator | fill | Selected | `md.sys.color.primary`: True<br>`none`: False |
| Focus indicator | width | State | `none`: Pressed; Hovered; Enabled<br>`50`: Focused |
| Focus indicator | height | Selected × State | `none`: True \| Pressed; True \| Hovered; True \| Enabled; False \| Pressed; False \| Hovered; False \| Enabled<br>`38`: True \| Focused<br>`42`: False \| Focused |
| Focus indicator | shape | State | `none`: Pressed; Hovered; Enabled<br>`12`: Focused |
| Focus indicator | stroke | State | `none`: Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Pressed; Hovered; Enabled<br>`3`: Focused |
| State-layer/Tab Contents | layout.gap |  | `4` |
| State-layer/Tab Contents/Label | fill | Selected × State | `md.sys.color.on-surface`: 7 combinations<br>`md.sys.color.on-surface-variant`: False \| Enabled |
| State-layer/Tab Contents/Label | typography |  | `md.sys.typescale.title-small` |
| State-layer/Tab Contents/Badges | layout.padding |  | `2 2 2 2` |
| State-layer/Tab Contents/Badges | shape |  | `full (100)` |
| State-layer/Tab Contents/Badges | fill |  | `md.sys.color.error` |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="secondary-tabs-icon-and-label"></a>

## Secondary tabs/Icon and label

Secondary tabs label and icon building blocks

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54563-40366)

![Secondary tabs/Icon and label](renders/secondary-tabs-icon-and-label.png)

[Dark, redrawn](renders/secondary-tabs-icon-and-label.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Label text | text | Tab |  |
| Show focus indicator | boolean | false |  |
| Show badge | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
Secondary tabs/Icon and label 88×48 [column, padding 0 0 0 0, gap 0]
  State-layer 88×48 [column, padding 12 16 12 16, gap 0]
    Tab Contents 56×24 [row, padding 0 0 0 0, gap 4]
      Icon and label 56×24 [row, padding 0 0 0 0, gap 8]
        Icon 24×24 icon:stars
        Label 24×20 "Tab"
      Badges 6×6 → Badges [row, padding 2 2 2 2, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `88` |
| root | height |  | `48` |
| root | fill |  | `md.sys.color.surface` |
| State-layer | width |  | `88` |
| State-layer | height |  | `48` |
| State-layer | layout.padding |  | `12 16 12 16` |
| State-layer | fill | State | `md.sys.color.on-surface@8%`: Pressed; Hovered<br>`md.sys.color.on-surface@10%`: Focused<br>`none`: Enabled |
| State-layer/Ripple | width | State | `87.27`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | height | State | `120`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Ripple | fill | State | `md.sys.color.on-surface@10%`: Pressed<br>`none`: Focused; Hovered; Enabled |
| State-layer/Tab Contents | layout.gap |  | `4` |
| State-layer/Tab Contents/Icon and label | width |  | `56` |
| State-layer/Tab Contents/Icon and label | height |  | `24` |
| State-layer/Tab Contents/Icon and label | layout.gap |  | `8` |
| State-layer/Tab Contents/Icon and label/Icon | width |  | `24` |
| State-layer/Tab Contents/Icon and label/Icon | height |  | `24` |
| State-layer/Tab Contents/Icon and label/Icon | icon.color | Selected × State | `md.sys.color.on-surface`: 7 combinations<br>`md.sys.color.on-surface-variant`: False \| Enabled |
| State-layer/Tab Contents/Icon and label/Label | fill | Selected × State | `md.sys.color.on-surface`: 7 combinations<br>`md.sys.color.on-surface-variant`: False \| Enabled |
| State-layer/Tab Contents/Icon and label/Label | typography |  | `md.sys.typescale.title-small` |
| State-layer/Tab Contents/Badges | layout.padding |  | `2 2 2 2` |
| State-layer/Tab Contents/Badges | shape |  | `full (100)` |
| State-layer/Tab Contents/Badges | fill |  | `md.sys.color.error` |
| State-layer/Indicator | width | Selected | `88`: True<br>`none`: False |
| State-layer/Indicator | height | Selected | `2`: True<br>`none`: False |
| State-layer/Indicator | fill | Selected | `md.sys.color.primary`: True<br>`none`: False |
| Focus indicator | width | State | `none`: Pressed; Hovered; Enabled<br>`82`: Focused |
| Focus indicator | height | Selected × State | `none`: True \| Pressed; True \| Hovered; True \| Enabled; False \| Pressed; False \| Hovered; False \| Enabled<br>`38`: True \| Focused<br>`42`: False \| Focused |
| Focus indicator | shape | State | `none`: Pressed; Hovered; Enabled<br>`12`: Focused |
| Focus indicator | stroke | State | `none`: Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

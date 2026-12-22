# Toolbars

Figma page: [Toolbars](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58295-22726) · 17 components · 139 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Toolbar](#toolbar) | current | 6 | [spec](specs/toolbar.spec.json) | [tokens](tokens/toolbar.tokens.json) |
| [XR/XR Toolbar](#xr-xr-toolbar) | current | 8 | [spec](specs/xr-xr-toolbar.spec.json) | [tokens](tokens/xr-xr-toolbar.tokens.json) |
| [Building Blocks/Standard/Icon button](#building-blocks-standard-icon-button) | current building block | 5 | [spec](specs/building-blocks-standard-icon-button.spec.json) | [tokens](tokens/building-blocks-standard-icon-button.tokens.json) |
| [Building Blocks/Standard/Icon button toggleable](#building-blocks-standard-icon-button-toggleable) | current building block | 10 | [spec](specs/building-blocks-standard-icon-button-toggleable.spec.json) | [tokens](tokens/building-blocks-standard-icon-button-toggleable.tokens.json) |
| [Building Blocks/Standard/Button toggleable](#building-blocks-standard-button-toggleable) | current building block | 10 | [spec](specs/building-blocks-standard-button-toggleable.spec.json) | [tokens](tokens/building-blocks-standard-button-toggleable.tokens.json) |
| [Building Blocks/Vibrant/Icon button](#building-blocks-vibrant-icon-button) | current building block | 5 | [spec](specs/building-blocks-vibrant-icon-button.spec.json) | [tokens](tokens/building-blocks-vibrant-icon-button.tokens.json) |
| [Building Blocks/Vibrant/Icon button toggleable](#building-blocks-vibrant-icon-button-toggleable) | current building block | 10 | [spec](specs/building-blocks-vibrant-icon-button-toggleable.spec.json) | [tokens](tokens/building-blocks-vibrant-icon-button-toggleable.tokens.json) |
| [Building Blocks/Vibrant/Button toggleable](#building-blocks-vibrant-button-toggleable) | current building block | 10 | [spec](specs/building-blocks-vibrant-button-toggleable.spec.json) | [tokens](tokens/building-blocks-vibrant-button-toggleable.tokens.json) |
| [XR/Building Blocks/Surface high/Icon button](#xr-building-blocks-surface-high-icon-button) | current building block | 5 | [spec](specs/xr-building-blocks-surface-high-icon-button.spec.json) | [tokens](tokens/xr-building-blocks-surface-high-icon-button.tokens.json) |
| [XR/Building Blocks/Surface high/Icon button toggleable](#xr-building-blocks-surface-high-icon-button-toggleable) | current building block | 10 | [spec](specs/xr-building-blocks-surface-high-icon-button-toggleable.spec.json) | [tokens](tokens/xr-building-blocks-surface-high-icon-button-toggleable.tokens.json) |
| [XR/Building Blocks/Surface high/Button toggleable](#xr-building-blocks-surface-high-button-toggleable) | current building block | 10 | [spec](specs/xr-building-blocks-surface-high-button-toggleable.spec.json) | [tokens](tokens/xr-building-blocks-surface-high-button-toggleable.tokens.json) |
| [XR/Building Blocks/Tertiary container/Icon button](#xr-building-blocks-tertiary-container-icon-button) | current building block | 5 | [spec](specs/xr-building-blocks-tertiary-container-icon-button.spec.json) | [tokens](tokens/xr-building-blocks-tertiary-container-icon-button.tokens.json) |
| [XR/Building Blocks/Tertiary container/Icon button toggleable](#xr-building-blocks-tertiary-container-icon-button-toggleable) | current building block | 10 | [spec](specs/xr-building-blocks-tertiary-container-icon-button-toggleable.spec.json) | [tokens](tokens/xr-building-blocks-tertiary-container-icon-button-toggleable.tokens.json) |
| [XR/Building Blocks/Tertiary container/Button toggleable](#xr-building-blocks-tertiary-container-button-toggleable) | current building block | 10 | [spec](specs/xr-building-blocks-tertiary-container-button-toggleable.spec.json) | [tokens](tokens/xr-building-blocks-tertiary-container-button-toggleable.tokens.json) |
| [XR/Building Blocks/Surface/Icon button](#xr-building-blocks-surface-icon-button) | current building block | 5 | [spec](specs/xr-building-blocks-surface-icon-button.spec.json) | [tokens](tokens/xr-building-blocks-surface-icon-button.tokens.json) |
| [XR/Building Blocks/Surface/Icon button toggleable](#xr-building-blocks-surface-icon-button-toggleable) | current building block | 10 | [spec](specs/xr-building-blocks-surface-icon-button-toggleable.spec.json) | [tokens](tokens/xr-building-blocks-surface-icon-button-toggleable.tokens.json) |
| [XR/Building Blocks/Surface/Button toggleable](#xr-building-blocks-surface-button-toggleable) | current building block | 10 | [spec](specs/xr-building-blocks-surface-button-toggleable.spec.json) | [tokens](tokens/xr-building-blocks-surface-button-toggleable.tokens.json) |

<a id="toolbar"></a>

## Toolbar

Use a toolbar to provide actions related to the current page. Toolbars can contain many actions and can scale to show more actions in larger windows.


Two types: docked (formerly bottom app bar) and floating
Use the vibrant color style for greater emphasis
Can display a wide variety of control types, like buttons, icon buttons, and text fields
Can be paired with FABs to emphasize certain actions
Don’t show at the same time as a navigation bar

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58467-8206) · [Guidelines](http://m3.material.io/components/toolbars/overview)

![Toolbar](renders/toolbar.png)

[Dark, redrawn](renders/toolbar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Content (standard) | slot |  |  |
| Content (vibrant) | slot |  |  |
| Configuration | variant | Floating | Floating, Docked |
| Orientation | variant | Horizontal | Horizontal, Vertical |
| Color | variant | Standard | Vibrant, Standard |

### Anatomy

Default variant (Configuration=Floating, Orientation=Horizontal, Color=Standard), sizes are width × height.

```text
Toolbar 168×64 [row, padding 12 8 12 8, gap 4]
  Content (standard) 152×48 [row, padding 0 0 0 0, gap 4]
    Slot 01 48×48 → Building Blocks/Standard/Icon button [row, padding 0 0 0 0, gap 0]
    Slot 02 48×48 → Building Blocks/Standard/Icon button [row, padding 0 0 0 0, gap 0]
    Slot 03 48×48 → Building Blocks/Standard/Icon button [row, padding 0 0 0 0, gap 0]
    Slot 04 48×48 → Building Blocks/Standard/Icon button [row, padding 0 0 0 0, gap 0] (hidden)
    Slot 05 48×48 → Building Blocks/Standard/Icon button [row, padding 0 0 0 0, gap 0] (hidden)
    Slot 06 48×48 → Building Blocks/Standard/Icon button [row, padding 0 0 0 0, gap 0] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Configuration × Orientation | `168`: Floating \| Horizontal<br>`412`: Docked \| Horizontal<br>`64`: Floating \| Vertical |
| root | height | Orientation | `64`: Horizontal<br>`168`: Vertical |
| root | layout.padding | Configuration × Orientation | `12 8 12 8`: Floating \| Horizontal<br>`12 16 12 16`: Docked \| Horizontal<br>`8 12 8 12`: Floating \| Vertical |
| root | layout.gap | Configuration | `4`: Floating<br>`auto`: Docked |
| root | shape | Configuration | `32`: Floating<br>`none`: Docked |
| root | fill | Color | `md.sys.color.surface-container`: Standard<br>`md.sys.color.primary-container`: Vibrant |
| root | elevation | Configuration | `md.sys.elevation.level3`: Floating<br>`none`: Docked |
| Content (vibrant) | width | Configuration × Orientation × Color | `none`: Floating \| Horizontal \| Standard; Docked \| Horizontal \| Standard; Floating \| Vertical \| Standard<br>`152`: Floating \| Horizontal \| Vibrant<br>`380`: Docked \| Horizontal \| Vibrant<br>`48`: Floating \| Vertical \| Vibrant |
| Content (vibrant) | height | Orientation × Color | `none`: Horizontal \| Standard; Vertical \| Standard<br>`48`: Horizontal \| Vibrant<br>`152`: Vertical \| Vibrant |
| Content (vibrant) | layout.padding | Color | `none`: Standard<br>`0 0 0 0`: Vibrant |
| Content (vibrant) | layout.gap | Configuration × Color | `none`: Floating \| Standard; Docked \| Standard<br>`4`: Floating \| Vibrant<br>`118`: Docked \| Vibrant |
| Content (vibrant)/Slot 01 | width | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 01 | height | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 01 | layout.padding | Color | `none`: Standard<br>`0 0 0 0`: Vibrant |
| Content (vibrant)/Slot 01 | layout.gap | Color | `none`: Standard<br>`0`: Vibrant |
| Content (vibrant)/Slot 02 | width | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 02 | height | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 02 | layout.padding | Color | `none`: Standard<br>`0 0 0 0`: Vibrant |
| Content (vibrant)/Slot 02 | layout.gap | Color | `none`: Standard<br>`0`: Vibrant |
| Content (vibrant)/Slot 03 | width | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 03 | height | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 03 | layout.padding | Color | `none`: Standard<br>`0 0 0 0`: Vibrant |
| Content (vibrant)/Slot 03 | layout.gap | Color | `none`: Standard<br>`0`: Vibrant |
| Content (vibrant)/Slot 04 | width | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 04 | height | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 04 | layout.padding | Color | `none`: Standard<br>`0 0 0 0`: Vibrant |
| Content (vibrant)/Slot 04 | layout.gap | Color | `none`: Standard<br>`0`: Vibrant |
| Content (vibrant)/Slot 05 | width | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 05 | height | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 05 | layout.padding | Color | `none`: Standard<br>`0 0 0 0`: Vibrant |
| Content (vibrant)/Slot 05 | layout.gap | Color | `none`: Standard<br>`0`: Vibrant |
| Content (vibrant)/Slot 06 | width | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 06 | height | Color | `none`: Standard<br>`48`: Vibrant |
| Content (vibrant)/Slot 06 | layout.padding | Color | `none`: Standard<br>`0 0 0 0`: Vibrant |
| Content (vibrant)/Slot 06 | layout.gap | Color | `none`: Standard<br>`0`: Vibrant |
| Content (standard) | width | Configuration × Orientation × Color | `152`: Floating \| Horizontal \| Standard<br>`356`: Docked \| Horizontal \| Standard<br>`none`: Floating \| Horizontal \| Vibrant; Docked \| Horizontal \| Vibrant; Floating \| Vertical \| Vibrant<br>`48`: Floating \| Vertical \| Standard |
| Content (standard) | height | Orientation × Color | `48`: Horizontal \| Standard<br>`none`: Horizontal \| Vibrant; Vertical \| Vibrant<br>`152`: Vertical \| Standard |
| Content (standard) | layout.padding | Color | `0 0 0 0`: Standard<br>`none`: Vibrant |
| Content (standard) | layout.gap | Configuration × Color | `4`: Floating \| Standard<br>`106`: Docked \| Standard<br>`none`: Floating \| Vibrant; Docked \| Vibrant |
| Content (standard)/Slot 01 | width | Color | `48`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 01 | height | Color | `48`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 01 | layout.padding | Color | `0 0 0 0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 01 | layout.gap | Color | `0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 02 | width | Color | `48`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 02 | height | Color | `48`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 02 | layout.padding | Color | `0 0 0 0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 02 | layout.gap | Color | `0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 03 | width | Color | `48`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 03 | height | Color | `48`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 03 | layout.padding | Color | `0 0 0 0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 03 | layout.gap | Color | `0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 04 | width | Configuration × Color | `48`: Floating \| Standard<br>`60`: Docked \| Standard<br>`none`: Floating \| Vibrant; Docked \| Vibrant |
| Content (standard)/Slot 04 | height | Configuration × Color | `48`: Floating \| Standard<br>`60`: Docked \| Standard<br>`none`: Floating \| Vibrant; Docked \| Vibrant |
| Content (standard)/Slot 04 | layout.padding | Color | `0 0 0 0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 04 | layout.gap | Color | `0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 05 | width | Configuration × Color | `48`: Floating \| Standard<br>`60`: Docked \| Standard<br>`none`: Floating \| Vibrant; Docked \| Vibrant |
| Content (standard)/Slot 05 | height | Configuration × Color | `48`: Floating \| Standard<br>`60`: Docked \| Standard<br>`none`: Floating \| Vibrant; Docked \| Vibrant |
| Content (standard)/Slot 05 | layout.padding | Color | `0 0 0 0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 05 | layout.gap | Color | `0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 06 | width | Configuration × Color | `48`: Floating \| Standard<br>`60`: Docked \| Standard<br>`none`: Floating \| Vibrant; Docked \| Vibrant |
| Content (standard)/Slot 06 | height | Configuration × Color | `48`: Floating \| Standard<br>`60`: Docked \| Standard<br>`none`: Floating \| Vibrant; Docked \| Vibrant |
| Content (standard)/Slot 06 | layout.padding | Color | `0 0 0 0`: Standard<br>`none`: Vibrant |
| Content (standard)/Slot 06 | layout.gap | Color | `0`: Standard<br>`none`: Vibrant |


<a id="xr-xr-toolbar"></a>

## XR/XR Toolbar

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-1688)

![XR/XR Toolbar](renders/xr-xr-toolbar.png)

[Dark, redrawn](renders/xr-xr-toolbar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show spatial FAB | boolean | true |  |
| Content | slot |  |  |
| Elevation | variant | Surface container | Surface container, Surface container high, Surface container highest, Tertiary container |
| Orientation | variant | Horizontal | Horizontal, Vertical |

### Anatomy

Default variant (Elevation=Surface container, Orientation=Horizontal), sizes are width × height.

```text
XR/XR Toolbar 292×72 [row, padding 0 0 0 0, gap 8]
  Toolbar 228×72 [row, padding 12 12 12 12, gap 4]
    Content 204×48 [row, padding 0 0 0 0, gap 4]
      Slot 01 48×48 → XR/Building Blocks/Surface/Icon button toggleable [row, padding 0 0 0 0, gap 0]
      Slot 02 48×48 → XR/Building Blocks/Surface/Icon button toggleable [row, padding 0 0 0 0, gap 0]
      Slot 03 48×48 → XR/Building Blocks/Surface/Icon button toggleable [row, padding 0 0 0 0, gap 0]
      Slot 04 48×48 → XR/Building Blocks/Surface/Icon button toggleable [row, padding 0 0 0 0, gap 0]
      Slot 05 48×48 → XR/Building Blocks/Surface/Icon button toggleable [row, padding 0 0 0 0, gap 0] (hidden)
      Slot 06 48×48 → XR/Building Blocks/Surface/Icon button toggleable [row, padding 0 0 0 0, gap 0] (hidden)
  FAB 56×56 → FAB [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Orientation | `292`: Horizontal<br>`72`: Vertical |
| root | height | Orientation | `72`: Horizontal<br>`292`: Vertical |
| root | layout.gap |  | `8` |
| Toolbar | width | Orientation | `228`: Horizontal<br>`72`: Vertical |
| Toolbar | height | Orientation | `72`: Horizontal<br>`228`: Vertical |
| Toolbar | layout.padding |  | `12 12 12 12` |
| Toolbar | layout.gap |  | `4` |
| Toolbar | shape |  | `72` |
| Toolbar | fill | Elevation | `md.sys.color.surface-container`: Surface container<br>`md.sys.color.surface-container-highest`: Surface container high; Surface container highest<br>`md.sys.color.tertiary-container`: Tertiary container |
| Toolbar/Content | width | Orientation | `204`: Horizontal<br>`48`: Vertical |
| Toolbar/Content | height | Orientation | `48`: Horizontal<br>`204`: Vertical |
| Toolbar/Content | layout.gap |  | `4` |
| FAB | shape |  | `md.sys.shape.corner.large (16)` |
| FAB | fill | Elevation | `md.sys.color.tertiary-container`: Surface container<br>`md.sys.color.tertiary-fixed-dim`: Surface container high; Surface container highest<br>`md.sys.color.primary`: Tertiary container |


<a id="building-blocks-standard-icon-button"></a>

## Building Blocks/Standard/Icon button

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58694-34208)

![Building Blocks/Standard/Icon button](renders/building-blocks-standard-icon-button.png)

[Dark, redrawn](renders/building-blocks-standard-icon-button.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
Building Blocks/Standard/Icon button 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content/State-layer | width |  | `40` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | State | `none`: Enabled; Disabled<br>`md.sys.color.on-surface-variant@8%`: Hovered; Pressed<br>`md.sys.color.on-surface-variant@10%`: Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | State | `none`: Enabled; Hovered; Focused; Disabled<br>`md.sys.color.on-surface-variant@10%`: Pressed |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | icon.color | State | `md.sys.color.on-surface-variant`: Enabled; Hovered; Focused; Pressed<br>`md.sys.color.on-surface`: Disabled |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`42`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`42`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-standard-icon-button-toggleable"></a>

## Building Blocks/Standard/Icon button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58027-76098)

![Building Blocks/Standard/Icon button toggleable](renders/building-blocks-standard-icon-button-toggleable.png)

[Dark, redrawn](renders/building-blocks-standard-icon-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
Building Blocks/Standard/Icon button toggleable 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars_filled
      Icon 24×24 icon:stars
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content | fill | Selected × State | `none`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.secondary-container`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed |
| Content/State-layer | width |  | `40` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-surface-variant@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-surface-variant@10%`: False \| Focused<br>`md.sys.color.on-secondary-container@8%`: True \| Hovered; True \| Pressed<br>`md.sys.color.on-secondary-container@10%`: True \| Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | opacity | Selected × State | `0`: 9 combinations<br>`none`: True \| Enabled |
| Content/State-layer/Icon | icon.color | Selected × State | `none`: 9 combinations<br>`md.sys.color.on-secondary-container`: True \| Enabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-surface-variant@10%`: False \| Pressed<br>`md.sys.color.on-secondary-container@10%`: True \| Pressed |
| Content/State-layer/Icon#2 | width |  | `24` |
| Content/State-layer/Icon#2 | height |  | `24` |
| Content/State-layer/Icon#2 | icon.color | Selected × State | `md.sys.color.on-surface-variant`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`none`: True \| Enabled<br>`md.sys.color.on-secondary-container`: True \| Hovered; True \| Focused; True \| Pressed |
| Content/State-layer/Icon#2 | opacity | Selected × State | `none`: 9 combinations<br>`0`: True \| Enabled |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`42`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`42`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-standard-button-toggleable"></a>

## Building Blocks/Standard/Button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58027-76103)

![Building Blocks/Standard/Button toggleable](renders/building-blocks-standard-button-toggleable.png)

[Dark, redrawn](renders/building-blocks-standard-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show icon | boolean | true |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Icon | instance_swap | stars |  |
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
Building Blocks/Standard/Button toggleable 95×48 [row, padding 0 0 0 0, gap 0]
  Content 95×40 [row, padding 0 0 0 0, gap 0]
    State-layer 95×40 [row, padding 10 16 10 16, gap 8]
      Icon 20×20 icon:stars_filled
      Icon 20×20 icon:stars
      Label 35×20 "Label"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `95` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content | fill | Selected × State | `md.sys.color.surface-container`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.secondary-container`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content | elevation | State | `none`: Enabled; Focused; Pressed; Disabled<br>`md.sys.elevation.level1`: Hovered |
| Content/State-layer | width |  | `95` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 16 10 16` |
| Content/State-layer | layout.gap |  | `8` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-surface-variant@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-surface-variant@10%`: False \| Focused<br>`md.sys.color.on-secondary-container@10%`: True \| Focused<br>`md.sys.color.on-secondary-container@8%`: True \| Pressed; True \| Hovered |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Icon | width |  | `20` |
| Content/State-layer/Icon | height |  | `20` |
| Content/State-layer/Icon | opacity | Selected × State | `0`: False \| Enabled<br>`none`: 9 combinations |
| Content/State-layer/Icon | icon.color | Selected × State | `none`: False \| Enabled<br>`md.sys.color.on-surface-variant`: False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-secondary-container`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`84`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`28`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-surface-variant@10%`: False \| Pressed<br>`md.sys.color.on-secondary-container@10%`: True \| Pressed |
| Content/State-layer/Icon#2 | width |  | `20` |
| Content/State-layer/Icon#2 | height |  | `20` |
| Content/State-layer/Icon#2 | icon.color | Selected × State | `md.sys.color.on-surface-variant`: False \| Enabled<br>`none`: 9 combinations |
| Content/State-layer/Icon#2 | opacity | Selected × State | `none`: False \| Enabled<br>`0`: 9 combinations |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`99`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |
| Content/State-layer/Label | fill | Selected × State | `md.sys.color.on-surface-variant`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-secondary-container`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content/State-layer/Label | typography |  | `md.sys.typescale.label-large` |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-vibrant-icon-button"></a>

## Building Blocks/Vibrant/Icon button

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58694-35488)

![Building Blocks/Vibrant/Icon button](renders/building-blocks-vibrant-icon-button.png)

[Dark, redrawn](renders/building-blocks-vibrant-icon-button.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
Building Blocks/Vibrant/Icon button 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content/State-layer | width |  | `40` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | State | `none`: Enabled; Disabled<br>`md.sys.color.on-primary-container@8%`: Hovered; Pressed<br>`md.sys.color.on-primary-container@10%`: Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | State | `none`: Enabled; Hovered; Focused; Disabled<br>`md.sys.color.on-primary-container@10%`: Pressed |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | icon.color | State | `md.sys.color.on-primary-container`: Enabled; Hovered; Focused; Pressed<br>`md.sys.color.on-surface`: Disabled |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-vibrant-icon-button-toggleable"></a>

## Building Blocks/Vibrant/Icon button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58027-76201)

![Building Blocks/Vibrant/Icon button toggleable](renders/building-blocks-vibrant-icon-button-toggleable.png)

[Dark, redrawn](renders/building-blocks-vibrant-icon-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
Building Blocks/Vibrant/Icon button toggleable 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars
      Icon 24×24 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| root | shape | Selected | `none`: False<br>`full (100)`: True |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content | fill | Selected × State | `none`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.surface-container`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed |
| Content/State-layer | width |  | `40` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-secondary-container@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-secondary-container@10%`: False \| Focused<br>`md.sys.color.on-surface@8%`: True \| Hovered; True \| Pressed<br>`md.sys.color.on-surface@10%`: True \| Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | icon.color | Selected × State | `md.sys.color.on-primary-container`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed; True \| Disabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-primary-container@10%`: False \| Pressed<br>`md.sys.color.on-surface@10%`: True \| Pressed |
| Content/State-layer/Icon#2 | width |  | `24` |
| Content/State-layer/Icon#2 | height |  | `24` |
| Content/State-layer/Icon#2 | opacity |  | `0` |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-vibrant-button-toggleable"></a>

## Building Blocks/Vibrant/Button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58027-76206)

![Building Blocks/Vibrant/Button toggleable](renders/building-blocks-vibrant-button-toggleable.png)

[Dark, redrawn](renders/building-blocks-vibrant-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | Label |  |
| Show icon | boolean | true |  |
| Icon | instance_swap | stars |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
Building Blocks/Vibrant/Button toggleable 95×48 [row, padding 0 0 0 0, gap 0]
  Content 95×40 [row, padding 0 0 0 0, gap 0]
    State-layer 95×40 [row, padding 10 16 10 16, gap 8]
      Icon 20×20 icon:stars
      Label 35×20 "Label"
      Icon 20×20 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `95` |
| root | height |  | `48` |
| root | shape | Selected | `none`: False<br>`full (100)`: True |
| Content | shape | State | `full (100)`: Enabled; Hovered; Disabled; Focused<br>`8`: Pressed |
| Content | fill | Selected × State | `md.sys.color.primary-container`: False \| Enabled; False \| Hovered; False \| Pressed; False \| Focused<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.surface-container`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed |
| Content | elevation | State | `none`: Enabled; Pressed; Disabled; Focused<br>`md.sys.elevation.level1`: Hovered |
| Content/State-layer | width |  | `95` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 16 10 16` |
| Content/State-layer | layout.gap |  | `8` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-primary-container@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-primary-container@10%`: False \| Focused<br>`md.sys.color.on-surface@8%`: True \| Hovered; True \| Pressed<br>`md.sys.color.on-surface@10%`: True \| Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Pressed; Focused<br>`0.38`: Disabled |
| Content/State-layer/Icon | width |  | `20` |
| Content/State-layer/Icon | height |  | `20` |
| Content/State-layer/Icon | icon.color | Selected × State | `md.sys.color.on-primary-container`: False \| Enabled; False \| Hovered; False \| Pressed; False \| Focused<br>`md.sys.color.on-surface`: False \| Disabled; True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed; True \| Disabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Disabled; Focused<br>`84`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Disabled; Focused<br>`28`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-primary-container@10%`: False \| Pressed<br>`md.sys.color.on-surface@10%`: True \| Pressed |
| Content/State-layer/Label | fill | Selected × State | `md.sys.color.on-primary-container`: False \| Enabled; False \| Hovered; False \| Pressed; False \| Focused<br>`md.sys.color.on-surface`: False \| Disabled; True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed; True \| Disabled |
| Content/State-layer/Label | typography |  | `md.sys.typescale.label-large` |
| Content/State-layer/Icon#2 | width |  | `20` |
| Content/State-layer/Icon#2 | height |  | `20` |
| Content/State-layer/Icon#2 | opacity |  | `0` |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`99`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="xr-building-blocks-surface-high-icon-button"></a>

## XR/Building Blocks/Surface high/Icon button

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-1763)

![XR/Building Blocks/Surface high/Icon button](renders/xr-building-blocks-surface-high-icon-button.png)

[Dark, redrawn](renders/xr-building-blocks-surface-high-icon-button.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
XR/Building Blocks/Surface high/Icon button 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content/State-layer | width |  | `40` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | State | `none`: Enabled; Disabled<br>`md.sys.color.on-surface-variant@8%`: Hovered; Pressed<br>`md.sys.color.on-surface-variant@10%`: Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | State | `none`: Enabled; Hovered; Focused; Disabled<br>`md.sys.color.on-surface-variant@10%`: Pressed |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | icon.color | State | `md.sys.color.on-surface-variant`: Enabled; Hovered; Focused; Pressed<br>`md.sys.color.on-surface`: Disabled |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="xr-building-blocks-surface-high-icon-button-toggleable"></a>

## XR/Building Blocks/Surface high/Icon button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-1786)

![XR/Building Blocks/Surface high/Icon button toggleable](renders/xr-building-blocks-surface-high-icon-button-toggleable.png)

[Dark, redrawn](renders/xr-building-blocks-surface-high-icon-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Show focus indicator | boolean | false |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
XR/Building Blocks/Surface high/Icon button toggleable 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars
      Icon 24×24 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content | fill | Selected × State | `none`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.secondary-fixed-dim`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed |
| Content/State-layer | width | Selected × State | `40`: 9 combinations<br>`44`: False \| Disabled |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-surface-variant@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-surface-variant@10%`: False \| Focused<br>`md.sys.color.on-secondary-fixed@8%`: True \| Hovered; True \| Pressed<br>`md.sys.color.on-secondary-fixed@10%`: True \| Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-surface-variant@10%`: False \| Pressed<br>`md.sys.color.on-secondary-fixed@10%`: True \| Pressed |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | icon.color | Selected × State | `md.sys.color.on-surface-variant`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-secondary-fixed`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed |
| Content/State-layer/Icon#2 | width |  | `24` |
| Content/State-layer/Icon#2 | height |  | `24` |
| Content/State-layer/Icon#2 | opacity |  | `0` |
| Content/State-layer/Icon#2 | icon.color | Selected | `md.sys.color.on-secondary-fixed`: False<br>`md.sys.color.on-surface-variant`: True |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="xr-building-blocks-surface-high-button-toggleable"></a>

## XR/Building Blocks/Surface high/Button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-1831)

![XR/Building Blocks/Surface high/Button toggleable](renders/xr-building-blocks-surface-high-button-toggleable.png)

[Dark, redrawn](renders/xr-building-blocks-surface-high-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show icon | boolean | true |  |
| Icon | instance_swap | stars |  |
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
XR/Building Blocks/Surface high/Button toggleable 95×48 [row, padding 0 0 0 0, gap 0]
  Content 95×40 [row, padding 0 0 0 0, gap 0]
    State-layer 95×40 [row, padding 10 16 10 16, gap 8]
      Icon 20×20 icon:stars
      Label 35×20 "Label"
      Icon 20×20 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `95` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content | fill | Selected × State | `none`: False \| Enabled<br>`md.sys.color.surface-container`: False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.secondary-fixed-dim`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content | elevation | State | `none`: Enabled; Focused; Pressed; Disabled<br>`md.sys.elevation.level1`: Hovered |
| Content/State-layer | width |  | `95` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 16 10 16` |
| Content/State-layer | layout.gap |  | `8` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-surface-variant@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-surface-variant@10%`: False \| Focused<br>`md.sys.color.on-secondary-fixed@10%`: True \| Focused<br>`md.sys.color.on-secondary-fixed@8%`: True \| Pressed; True \| Hovered |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Icon | width |  | `20` |
| Content/State-layer/Icon | height |  | `20` |
| Content/State-layer/Icon | icon.color | Selected × State | `md.sys.color.on-surface-variant`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-secondary-fixed`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`84`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`28`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-surface-variant@10%`: False \| Pressed<br>`md.sys.color.on-secondary-fixed@10%`: True \| Pressed |
| Content/State-layer/Label | fill | Selected × State | `md.sys.color.on-surface-variant`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-secondary-fixed`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content/State-layer/Label | typography |  | `md.sys.typescale.label-large` |
| Content/State-layer/Icon#2 | width |  | `20` |
| Content/State-layer/Icon#2 | height |  | `20` |
| Content/State-layer/Icon#2 | opacity |  | `0` |
| Content/State-layer/Icon#2 | icon.color | Selected | `md.sys.color.on-secondary-fixed`: False<br>`md.sys.color.on-surface-variant`: True |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`99`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="xr-building-blocks-tertiary-container-icon-button"></a>

## XR/Building Blocks/Tertiary container/Icon button

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-1887)

![XR/Building Blocks/Tertiary container/Icon button](renders/xr-building-blocks-tertiary-container-icon-button.png)

[Dark, redrawn](renders/xr-building-blocks-tertiary-container-icon-button.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
XR/Building Blocks/Tertiary container/Icon button 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content/State-layer | width |  | `40` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | State | `none`: Enabled; Disabled<br>`md.sys.color.on-tertiary-container@8%`: Hovered; Pressed<br>`md.sys.color.on-tertiary-container@10%`: Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | State | `none`: Enabled; Hovered; Focused; Disabled<br>`md.sys.color.on-tertiary-container@10%`: Pressed |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | icon.color | State | `md.sys.color.on-tertiary-container`: Enabled; Hovered; Focused; Pressed<br>`md.sys.color.on-surface`: Disabled |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="xr-building-blocks-tertiary-container-icon-button-toggleable"></a>

## XR/Building Blocks/Tertiary container/Icon button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-1910)

![XR/Building Blocks/Tertiary container/Icon button toggleable](renders/xr-building-blocks-tertiary-container-icon-button-toggleable.png)

[Dark, redrawn](renders/xr-building-blocks-tertiary-container-icon-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Show focus indicator | boolean | false |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
XR/Building Blocks/Tertiary container/Icon button toggleable 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars
      Icon 24×24 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content | fill | Selected × State | `none`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.tertiary-fixed-dim`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed |
| Content/State-layer | width |  | `40` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-tertiary-container@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-tertiary-container@10%`: False \| Focused<br>`md.sys.color.on-tertiary-fixed@8%`: True \| Hovered; True \| Pressed<br>`md.sys.color.on-tertiary-fixed@10%`: True \| Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-tertiary-container@10%`: False \| Pressed<br>`md.sys.color.on-tertiary-fixed@10%`: True \| Pressed |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | icon.color | Selected × State | `md.sys.color.on-tertiary-container`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-tertiary-fixed`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed |
| Content/State-layer/Icon#2 | width |  | `24` |
| Content/State-layer/Icon#2 | height |  | `24` |
| Content/State-layer/Icon#2 | opacity |  | `0` |
| Content/State-layer/Icon#2 | icon.color | Selected | `md.sys.color.on-tertiary-fixed`: False<br>`md.sys.color.on-tertiary-container`: True |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |


<a id="xr-building-blocks-tertiary-container-button-toggleable"></a>

## XR/Building Blocks/Tertiary container/Button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-1955)

![XR/Building Blocks/Tertiary container/Button toggleable](renders/xr-building-blocks-tertiary-container-button-toggleable.png)

[Dark, redrawn](renders/xr-building-blocks-tertiary-container-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show icon | boolean | true |  |
| Icon | instance_swap | stars |  |
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
XR/Building Blocks/Tertiary container/Button toggleable 95×48 [row, padding 0 0 0 0, gap 0]
  Content 95×40 [row, padding 0 0 0 0, gap 0]
    State-layer 95×40 [row, padding 10 16 10 16, gap 8]
      Icon 20×20 icon:stars
      Label 35×20 "Label"
      Icon 20×20 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `95` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content | fill | Selected × State | `none`: False \| Enabled<br>`md.sys.color.surface-container`: False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.tertiary-fixed-dim`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content | elevation | State | `none`: Enabled; Focused; Pressed; Disabled<br>`md.sys.elevation.level1`: Hovered |
| Content/State-layer | width |  | `95` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 16 10 16` |
| Content/State-layer | layout.gap |  | `8` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-tertiary-container@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-tertiary-container@10%`: False \| Focused<br>`md.sys.color.on-tertiary-fixed@10%`: True \| Focused<br>`md.sys.color.on-tertiary-fixed@8%`: True \| Pressed; True \| Hovered |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Icon | width |  | `20` |
| Content/State-layer/Icon | height |  | `20` |
| Content/State-layer/Icon | icon.color | Selected × State | `md.sys.color.on-tertiary-container`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-tertiary-fixed`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`84`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`28`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-tertiary-container@10%`: False \| Pressed<br>`md.sys.color.on-tertiary-fixed@10%`: True \| Pressed |
| Content/State-layer/Label | fill | Selected × State | `md.sys.color.on-tertiary-container`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-tertiary-fixed`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content/State-layer/Label | typography |  | `md.sys.typescale.label-large` |
| Content/State-layer/Icon#2 | width |  | `20` |
| Content/State-layer/Icon#2 | height |  | `20` |
| Content/State-layer/Icon#2 | opacity |  | `0` |
| Content/State-layer/Icon#2 | icon.color | Selected | `md.sys.color.on-tertiary-fixed`: False<br>`md.sys.color.on-tertiary-container`: True |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`99`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |


<a id="xr-building-blocks-surface-icon-button"></a>

## XR/Building Blocks/Surface/Icon button

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-2013)

![XR/Building Blocks/Surface/Icon button](renders/xr-building-blocks-surface-icon-button.png)

[Dark, redrawn](renders/xr-building-blocks-surface-icon-button.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show Focus indicator | boolean | false |  |
| Icon | instance_swap | stars_filled |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
XR/Building Blocks/Surface/Icon button 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content/State-layer | width |  | `40` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | State | `none`: Enabled; Disabled<br>`md.sys.color.on-surface-variant@8%`: Hovered; Pressed<br>`md.sys.color.on-surface-variant@10%`: Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | State | `none`: Enabled; Hovered; Focused; Disabled<br>`md.sys.color.on-surface-variant@10%`: Pressed |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | icon.color | State | `md.sys.color.on-surface-variant`: Enabled; Hovered; Focused; Pressed<br>`md.sys.color.on-surface`: Disabled |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="xr-building-blocks-surface-icon-button-toggleable"></a>

## XR/Building Blocks/Surface/Icon button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-2036)

![XR/Building Blocks/Surface/Icon button toggleable](renders/xr-building-blocks-surface-icon-button-toggleable.png)

[Dark, redrawn](renders/xr-building-blocks-surface-icon-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Show focus indicator | boolean | false |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
XR/Building Blocks/Surface/Icon button toggleable 48×48 [row, padding 0 0 0 0, gap 0]
  Content 40×40 [column, padding 0 0 0 0, gap 0]
    State-layer 40×40 [row, padding 10 10 10 10, gap 0]
      Icon 24×24 icon:stars_filled
      Icon 24×24 icon:stars
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content | fill | Selected × State | `none`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.secondary-container`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed |
| Content/State-layer | width |  | `40` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 10 10 10` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-surface-variant@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-surface-variant@10%`: False \| Focused<br>`md.sys.color.on-secondary-container@8%`: True \| Hovered; True \| Pressed<br>`md.sys.color.on-secondary-container@10%`: True \| Focused |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Icon | width |  | `24` |
| Content/State-layer/Icon | height |  | `24` |
| Content/State-layer/Icon | opacity |  | `0` |
| Content/State-layer/Icon | icon.color | Selected | `md.sys.color.on-secondary-container`: False<br>`md.sys.color.on-surface-variant`: True |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`34`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`22`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-surface-variant@10%`: False \| Pressed<br>`md.sys.color.on-secondary-container@10%`: True \| Pressed |
| Content/State-layer/Icon#2 | width |  | `24` |
| Content/State-layer/Icon#2 | height |  | `24` |
| Content/State-layer/Icon#2 | icon.color | Selected × State | `md.sys.color.on-surface-variant`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-secondary-container`: True \| Enabled; True \| Hovered; True \| Focused; True \| Pressed |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="xr-building-blocks-surface-button-toggleable"></a>

## XR/Building Blocks/Surface/Button toggleable

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58823-2081)

![XR/Building Blocks/Surface/Button toggleable](renders/xr-building-blocks-surface-button-toggleable.png)

[Dark, redrawn](renders/xr-building-blocks-surface-button-toggleable.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show icon | boolean | true |  |
| Icon | instance_swap | stars |  |
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=False, State=Enabled), sizes are width × height.

```text
XR/Building Blocks/Surface/Button toggleable 95×48 [row, padding 0 0 0 0, gap 0]
  Content 95×40 [row, padding 0 0 0 0, gap 0]
    State-layer 95×40 [row, padding 10 16 10 16, gap 8]
      Icon 20×20 icon:stars
      Label 35×20 "Label"
      Icon 20×20 icon:stars_filled
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `95` |
| root | height |  | `48` |
| Content | shape | State | `full (100)`: Enabled; Hovered; Focused; Disabled<br>`8`: Pressed |
| Content | fill | Selected × State | `none`: False \| Enabled<br>`md.sys.color.surface-container`: False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface@10%`: False \| Disabled; True \| Disabled<br>`md.sys.color.secondary-container`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content | elevation | State | `none`: Enabled; Focused; Pressed; Disabled<br>`md.sys.elevation.level1`: Hovered |
| Content/State-layer | width |  | `95` |
| Content/State-layer | height |  | `40` |
| Content/State-layer | layout.padding |  | `10 16 10 16` |
| Content/State-layer | layout.gap |  | `8` |
| Content/State-layer | fill | Selected × State | `none`: False \| Enabled; False \| Disabled; True \| Enabled; True \| Disabled<br>`md.sys.color.on-surface-variant@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-surface-variant@10%`: False \| Focused<br>`md.sys.color.on-secondary-container@10%`: True \| Focused<br>`md.sys.color.on-secondary-container@8%`: True \| Pressed; True \| Hovered |
| Content/State-layer | opacity | State | `none`: Enabled; Hovered; Focused; Pressed<br>`0.38`: Disabled |
| Content/State-layer/Icon | width |  | `20` |
| Content/State-layer/Icon | height |  | `20` |
| Content/State-layer/Icon | icon.color | Selected × State | `md.sys.color.on-surface-variant`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-secondary-container`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused; Disabled<br>`84`: Pressed |
| Content/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused; Disabled<br>`28`: Pressed |
| Content/State-layer/Ripple | fill | Selected × State | `none`: 8 combinations<br>`md.sys.color.on-surface-variant@10%`: False \| Pressed<br>`md.sys.color.on-secondary-container@10%`: True \| Pressed |
| Content/State-layer/Label | fill | Selected × State | `md.sys.color.on-surface-variant`: False \| Enabled; False \| Hovered; False \| Focused; False \| Pressed<br>`md.sys.color.on-surface`: False \| Disabled; True \| Disabled<br>`md.sys.color.on-secondary-container`: True \| Enabled; True \| Focused; True \| Pressed; True \| Hovered |
| Content/State-layer/Label | typography |  | `md.sys.typescale.label-large` |
| Content/State-layer/Icon#2 | width |  | `20` |
| Content/State-layer/Icon#2 | height |  | `20` |
| Content/State-layer/Icon#2 | opacity |  | `0` |
| Content/State-layer/Icon#2 | icon.color | Selected | `md.sys.color.on-secondary-container`: False<br>`md.sys.color.on-surface-variant`: True |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`99`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed; Disabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

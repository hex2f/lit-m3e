# Snackbar

Figma page: [Snackbar](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14256) · 3 components · 18 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Snackbar](#snackbar) | current | 10 | [spec](specs/snackbar.spec.json) | [tokens](tokens/snackbar.tokens.json) |
| [.Building Blocks/Snackbar-action](#building-blocks-snackbar-action) | current building block | 4 | [spec](specs/building-blocks-snackbar-action.spec.json) | [tokens](tokens/building-blocks-snackbar-action.tokens.json) |
| [.Building Blocks/Snackbar-close-affordance](#building-blocks-snackbar-close-affordance) | current building block | 4 | [spec](specs/building-blocks-snackbar-close-affordance.spec.json) | [tokens](tokens/building-blocks-snackbar-close-affordance.tokens.json) |

<a id="snackbar"></a>

## Snackbar

Snackbars inform users of a process that an app has performed or will perform. They appear temporarily, towards the bottom of the screen. They shouldn’t interrupt the user experience, and they don’t require user input to disappear.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53977-33575) · [Guidelines](http:// https://m3.material.io/components/snackbar/overview)

![Snackbar](renders/snackbar.png)

Light image redrawn from the spec, because Figma exported this one empty. [Dark, redrawn](renders/snackbar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Supporting text | text | Snackbar supporting text |  |
| Configuration | variant | Text only | Text only, Text & action, Text & longer action |
|  | variant | One line | One line, Two lines |
| Show close affordance | variant | False | False, True |

### Anatomy

Default variant (Configuration=Text only, # of lines=One line, Show close affordance=False), sizes are width × height.

```text
Snackbar 344×48 [row, padding 14 16 14 16, gap 4]
  Supporting text 312×20 "Snackbar supporting text"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `344` |
| root | height | Configuration × # of lines | `112`: Text & longer action \| Two lines<br>`68`: Text & action \| Two lines; Text only \| Two lines<br>`48`: Text & action \| One line; Text only \| One line |
| root | layout.padding | Configuration × # of lines × Show close affordance | `0 0 0 0`: Text & longer action \| Two lines \| True; Text & longer action \| Two lines \| False<br>`10 0 10 16`: Text & action \| Two lines \| True; Text only \| Two lines \| True<br>`14 8 14 16`: Text & action \| Two lines \| False<br>`14 16 14 16`: Text only \| Two lines \| False; Text only \| One line \| False<br>`0 0 0 16`: Text & action \| One line \| True; Text only \| One line \| True<br>`4 8 4 16`: Text & action \| One line \| False |
| root | layout.gap | Configuration × # of lines × Show close affordance | `10`: Text & longer action \| Two lines \| True; Text only \| Two lines \| False<br>`14`: Text & longer action \| Two lines \| False<br>`4`: Text & action \| Two lines \| True; Text & action \| Two lines \| False; Text & action \| One line \| True; Text & action \| One line \| False; Text only \| One line \| False<br>`0`: Text only \| Two lines \| True; Text only \| One line \| True |
| root | shape |  | `4` |
| root | fill |  | `md.sys.color.inverse-surface` |
| root | elevation |  | `md.sys.elevation.level3` |
| Label | fill | # of lines × Show close affordance | `none`: Two lines \| True; Two lines \| False; One line \| False<br>`md.sys.color.inverse-on-surface`: One line \| True |
| Label | typography | # of lines × Show close affordance | `none`: Two lines \| True; Two lines \| False; One line \| False<br>`md.sys.typescale.body-medium`: One line \| True |
| Supporting text | fill | Configuration × # of lines × Show close affordance | `none`: Text & longer action \| Two lines \| True; Text & longer action \| Two lines \| False; Text & action \| One line \| True; Text only \| One line \| True<br>`md.sys.color.inverse-on-surface`: Text & action \| Two lines \| True; Text & action \| Two lines \| False; Text only \| Two lines \| True; Text only \| Two lines \| False; Text & action \| One line \| False; Text only \| One line \| False |
| Supporting text | typography | Configuration × # of lines × Show close affordance | `none`: Text & longer action \| Two lines \| True; Text & longer action \| Two lines \| False; Text & action \| One line \| True; Text only \| One line \| True<br>`md.sys.typescale.body-medium`: Text & action \| Two lines \| True; Text & action \| Two lines \| False; Text only \| Two lines \| True; Text only \| Two lines \| False; Text & action \| One line \| False; Text only \| One line \| False |
| Close affordance | width | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & longer action \| False; Text & action \| True; Text & action \| False; Text only \| False<br>`48`: Text only \| True |
| Close affordance | height | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & longer action \| False; Text & action \| True; Text & action \| False; Text only \| False<br>`48`: Text only \| True |
| Close affordance | layout.padding | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & longer action \| False; Text & action \| True; Text & action \| False; Text only \| False<br>`0 0 0 0`: Text only \| True |
| Close affordance | layout.gap | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & longer action \| False; Text & action \| True; Text & action \| False; Text only \| False<br>`10`: Text only \| True |
| Inverse-button | width | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & longer action \| False; Text & action \| True; Text only \| True; Text only \| False<br>`66`: Text & action \| False |
| Inverse-button | height | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & longer action \| False; Text & action \| True; Text only \| True; Text only \| False<br>`40`: Text & action \| False |
| Inverse-button | layout.padding | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & longer action \| False; Text & action \| True; Text only \| True; Text only \| False<br>`0 0 0 0`: Text & action \| False |
| Inverse-button | layout.gap | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & longer action \| False; Text & action \| True; Text only \| True; Text only \| False<br>`8`: Text & action \| False |
| Inverse-button | shape | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & longer action \| False; Text & action \| True; Text only \| True; Text only \| False<br>`full (100)`: Text & action \| False |
| content | width | Configuration | `344`: Text & longer action<br>`none`: Text & action; Text only |
| content | height | Configuration | `54`: Text & longer action<br>`none`: Text & action; Text only |
| content | layout.padding | Configuration | `14 16 0 16`: Text & longer action<br>`none`: Text & action; Text only |
| content | layout.gap | Configuration | `10`: Text & longer action<br>`none`: Text & action; Text only |
| content/Supporting text | fill | Configuration | `md.sys.color.inverse-on-surface`: Text & longer action<br>`none`: Text & action; Text only |
| content/Supporting text | typography | Configuration | `md.sys.typescale.body-medium`: Text & longer action<br>`none`: Text & action; Text only |
| action | width | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & action \| True; Text & action \| False; Text only \| True; Text only \| False<br>`344`: Text & longer action \| False |
| action | height | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & action \| True; Text & action \| False; Text only \| True; Text only \| False<br>`44`: Text & longer action \| False |
| action | layout.padding | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & action \| True; Text & action \| False; Text only \| True; Text only \| False<br>`0 8 4 8`: Text & longer action \| False |
| action | layout.gap | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & action \| True; Text & action \| False; Text only \| True; Text only \| False<br>`10`: Text & longer action \| False |
| action/Inverse-button | width | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & action \| True; Text & action \| False; Text only \| True; Text only \| False<br>`113`: Text & longer action \| False |
| action/Inverse-button | height | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & action \| True; Text & action \| False; Text only \| True; Text only \| False<br>`40`: Text & longer action \| False |
| action/Inverse-button | layout.padding | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & action \| True; Text & action \| False; Text only \| True; Text only \| False<br>`0 0 0 0`: Text & longer action \| False |
| action/Inverse-button | layout.gap | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & action \| True; Text & action \| False; Text only \| True; Text only \| False<br>`8`: Text & longer action \| False |
| action/Inverse-button | shape | Configuration × Show close affordance | `none`: Text & longer action \| True; Text & action \| True; Text & action \| False; Text only \| True; Text only \| False<br>`full (100)`: Text & longer action \| False |
| action & close affordance | width | Configuration × Show close affordance | `344`: Text & longer action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False<br>`114`: Text & action \| True |
| action & close affordance | height | Configuration × Show close affordance | `48`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |
| action & close affordance | layout.padding | Configuration × Show close affordance | `0 0 0 8`: Text & longer action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False<br>`0 0 0 0`: Text & action \| True |
| action & close affordance | layout.gap | Configuration × Show close affordance | `0`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |
| action & close affordance/Inverse-button | width | Configuration × Show close affordance | `113`: Text & longer action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False<br>`66`: Text & action \| True |
| action & close affordance/Inverse-button | height | Configuration × Show close affordance | `40`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |
| action & close affordance/Inverse-button | layout.padding | Configuration × Show close affordance | `0 0 0 0`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |
| action & close affordance/Inverse-button | layout.gap | Configuration × Show close affordance | `8`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |
| action & close affordance/Inverse-button | shape | Configuration × Show close affordance | `full (100)`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |
| action & close affordance/Close affordance | width | Configuration × Show close affordance | `48`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |
| action & close affordance/Close affordance | height | Configuration × Show close affordance | `48`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |
| action & close affordance/Close affordance | layout.padding | Configuration × Show close affordance | `0 0 0 0`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |
| action & close affordance/Close affordance | layout.gap | Configuration × Show close affordance | `10`: Text & longer action \| True; Text & action \| True<br>`none`: Text & longer action \| False; Text & action \| False; Text only \| True; Text only \| False |


<a id="building-blocks-snackbar-action"></a>

## .Building Blocks/Snackbar-action

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53977-33615)

![.Building Blocks/Snackbar-action](renders/building-blocks-snackbar-action.png)

[Dark, redrawn](renders/building-blocks-snackbar-action.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
.Building Blocks/Snackbar-action 59×40 [column, padding 0 0 0 0, gap 8]
  state-layer 59×40 [row, padding 10 12 10 12, gap 8]
    label-text 35×20 "Label"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `59` |
| root | height |  | `40` |
| root | layout.gap |  | `8` |
| root | shape |  | `full (100)` |
| state-layer | width |  | `59` |
| state-layer | height |  | `40` |
| state-layer | layout.padding |  | `10 12 10 12` |
| state-layer | layout.gap |  | `8` |
| state-layer | fill | State | `none`: Enabled<br>`md.sys.color.inverse-primary@8%`: Hovered<br>`md.sys.color.inverse-primary@10%`: Focused; Pressed |
| state-layer | shape | State | `none`: Enabled; Hovered; Pressed<br>`full (100)`: Focused |
| state-layer/label-text | fill |  | `md.sys.color.inverse-primary` |
| state-layer/label-text | typography |  | `md.sys.typescale.label-large` |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed<br>`63`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-snackbar-close-affordance"></a>

## .Building Blocks/Snackbar-close-affordance

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53977-33628)

![.Building Blocks/Snackbar-close-affordance](renders/building-blocks-snackbar-close-affordance.png)

[Dark, redrawn](renders/building-blocks-snackbar-close-affordance.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |

### Anatomy

Default variant (State=Enabled), sizes are width × height.

```text
.Building Blocks/Snackbar-close-affordance 48×48 [column, padding 0 0 0 0, gap 10]
  Container 40×40 [row, padding 0 0 0 0, gap 10]
    state-layer 40×40 [row, padding 8 8 8 8, gap 10]
      Icon 24×24 icon:close
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| root | layout.gap |  | `10` |
| Container | width |  | `40` |
| Container | height |  | `40` |
| Container | layout.gap |  | `10` |
| Container | shape |  | `full (100)` |
| Container | fill | State | `none`: Enabled<br>`md.sys.color.inverse-on-surface@8%`: Hovered<br>`md.sys.color.inverse-on-surface@10%`: Focused; Pressed |
| Container/state-layer | width |  | `40` |
| Container/state-layer | height |  | `40` |
| Container/state-layer | layout.padding |  | `8 8 8 8` |
| Container/state-layer | layout.gap |  | `10` |
| Container/state-layer/Icon | width |  | `24` |
| Container/state-layer/Icon | height |  | `24` |
| Container/state-layer/Icon | icon.color |  | `md.sys.color.inverse-on-surface` |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed<br>`44`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

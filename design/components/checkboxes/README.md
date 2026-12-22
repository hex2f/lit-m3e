# Checkboxes

Figma page: [Checkboxes](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14173) · 1 components · 30 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Checkboxes](#checkboxes) | current | 30 | [spec](specs/checkboxes.spec.json) | [tokens](tokens/checkboxes.tokens.json) |

<a id="checkboxes"></a>

## Checkboxes

Checkboxes are a selection control which allow users to select one or more options from a set; present a list containing sub-selections; and turn an item on or off in a desktop environment

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51859-5628) · [Guidelines](https://m3.material.io/components/checkbox/overview)

![Checkboxes](renders/checkboxes.png)

[Dark, redrawn](renders/checkboxes.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show focus indicator | boolean | false |  |
| Type | variant | Selected | Selected, Unselected, Indeterminate, Error unselected, Error indeterminate, Error selected |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Type=Selected, State=Enabled), sizes are width × height.

```text
Checkboxes 48×48 [column, padding 4 4 4 4, gap 0]
  state-layer 40×40 [row, padding 11 11 11 11, gap 0]
    container 18×18
    check_small 24×24 icon:check_small
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| root | layout.padding |  | `4 4 4 4` |
| root | opacity | State | `0.38`: Disabled<br>`none`: Pressed; Focused; Hovered; Enabled |
| root | shape | State | `none`: Disabled; Focused; Hovered; Enabled<br>`full (100)`: Pressed |
| state-layer | width |  | `40` |
| state-layer | height |  | `40` |
| state-layer | layout.padding |  | `11 11 11 11` |
| state-layer | shape |  | `full (100)` |
| state-layer | fill | Type × State | `none`: 12 combinations<br>`md.sys.color.error@10%`: Error unselected \| Pressed; Error unselected \| Focused; Error indeterminate \| Pressed; Error indeterminate \| Focused; Error selected \| Pressed; Error selected \| Focused<br>`md.sys.color.error@8%`: Error unselected \| Hovered; Error indeterminate \| Hovered; Error selected \| Hovered<br>`md.sys.color.on-surface@10%`: Unselected \| Pressed; Unselected \| Focused<br>`md.sys.color.on-surface@8%`: Unselected \| Hovered<br>`md.sys.color.primary@10%`: Indeterminate \| Pressed; Indeterminate \| Focused; Selected \| Pressed; Selected \| Focused<br>`md.sys.color.primary@8%`: Indeterminate \| Hovered; Selected \| Hovered |
| state-layer/container | width |  | `18` |
| state-layer/container | height |  | `18` |
| state-layer/container | shape |  | `2` |
| state-layer/container | stroke | Type × State | `md.sys.color.on-surface`: Error unselected \| Disabled; Unselected \| Disabled; Unselected \| Pressed; Unselected \| Focused; Unselected \| Hovered<br>`md.sys.color.error`: Error unselected \| Pressed; Error unselected \| Focused; Error unselected \| Hovered; Error unselected \| Enabled<br>`none`: 20 combinations<br>`md.sys.color.on-surface-variant`: Unselected \| Enabled |
| state-layer/container | stroke.width | Type | `2`: Error unselected; Unselected<br>`none`: Error indeterminate; Error selected; Indeterminate; Selected |
| state-layer/container | fill | Type × State | `none`: 10 combinations<br>`md.sys.color.on-surface`: Error indeterminate \| Disabled; Error selected \| Disabled; Indeterminate \| Disabled; Selected \| Disabled<br>`md.sys.color.error`: 8 combinations<br>`md.sys.color.primary`: 8 combinations |
| state-layer/check_small | width | Type | `none`: Error unselected; Error indeterminate; Unselected; Indeterminate<br>`24`: Error selected; Selected |
| state-layer/check_small | height | Type | `none`: Error unselected; Error indeterminate; Unselected; Indeterminate<br>`24`: Error selected; Selected |
| state-layer/check_small | icon.color | Type × State | `none`: 20 combinations<br>`md.sys.color.surface`: Error selected \| Disabled; Selected \| Disabled<br>`md.sys.color.on-error`: Error selected \| Pressed; Error selected \| Focused; Error selected \| Hovered<br>`md.sys.color.on-primary`: Error selected \| Enabled; Selected \| Pressed; Selected \| Focused; Selected \| Hovered; Selected \| Enabled |
| state-layer/check_indeterminate_small | width | Type | `none`: Error unselected; Error selected; Unselected; Selected<br>`24`: Error indeterminate; Indeterminate |
| state-layer/check_indeterminate_small | height | Type | `none`: Error unselected; Error selected; Unselected; Selected<br>`24`: Error indeterminate; Indeterminate |
| state-layer/check_indeterminate_small | icon.color | Type × State | `none`: 20 combinations<br>`md.sys.color.on-primary`: Error indeterminate \| Disabled; Indeterminate \| Disabled; Indeterminate \| Pressed; Indeterminate \| Focused; Indeterminate \| Hovered; Indeterminate \| Enabled<br>`md.sys.color.on-error`: Error indeterminate \| Pressed; Error indeterminate \| Focused; Error indeterminate \| Hovered; Error indeterminate \| Enabled |
| Focus indicator | width | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`3`: Focused |
| state-layer/Ripple | width | State | `none`: Disabled; Focused; Hovered; Enabled<br>`50`: Pressed |
| state-layer/Ripple | height | State | `none`: Disabled; Focused; Hovered; Enabled<br>`35`: Pressed |
| state-layer/Ripple | opacity | State | `none`: Disabled; Focused; Hovered; Enabled<br>`0.2`: Pressed |
| state-layer/Ripple | fill | Type × State | `none`: 24 combinations<br>`md.sys.color.error`: Error unselected \| Pressed; Error indeterminate \| Pressed; Error selected \| Pressed<br>`md.sys.color.primary`: Unselected \| Pressed<br>`md.sys.color.on-surface`: Indeterminate \| Pressed; Selected \| Pressed |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

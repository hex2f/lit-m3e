# Radio button

Figma page: [Radio button](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14253) · 1 components · 10 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Radio buttons](#radio-buttons) | current | 10 | [spec](specs/radio-buttons.spec.json) | [tokens](tokens/radio-buttons.tokens.json) |

<a id="radio-buttons"></a>

## Radio buttons

Radio buttons are the recommended way to allow users to make a single selection from a list of options.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51739-4608) · [Guidelines](https://m3.material.io/components/radio-button/overview)

![Radio buttons](renders/radio-buttons.png)

[Dark, redrawn](renders/radio-buttons.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show focus indicator | boolean | false |  |
| Selected | variant | True | True, False |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed, Disabled |

### Anatomy

Default variant (Selected=True, State=Enabled), sizes are width × height.

```text
Radio buttons 48×48 [row, padding 0 0 0 0, gap 0]
  container 40×40 [row, padding 0 0 0 0, gap 0]
    state-layer 40×40 [row, padding 8 8 8 8, gap 0]
      icon 24×24 icon:radio_button_checked
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| container | width |  | `40` |
| container | height |  | `40` |
| container | shape |  | `full (100)` |
| container/state-layer | width |  | `40` |
| container/state-layer | height |  | `40` |
| container/state-layer | layout.padding |  | `8 8 8 8` |
| container/state-layer | fill | Selected × State | `none`: False \| Disabled; False \| Enabled; True \| Disabled; True \| Enabled<br>`md.sys.color.primary@10%`: False \| Pressed; True \| Focused<br>`md.sys.color.on-surface@10%`: False \| Focused; True \| Pressed<br>`md.sys.color.on-surface@8%`: False \| Hovered<br>`md.sys.color.primary@8%`: True \| Hovered |
| container/state-layer/icon | width |  | `24` |
| container/state-layer/icon | height |  | `24` |
| container/state-layer/icon | opacity | State | `0.38`: Disabled<br>`none`: Pressed; Focused; Hovered; Enabled |
| container/state-layer/icon | icon.color | Selected × State | `md.sys.color.on-surface`: False \| Disabled; False \| Pressed; False \| Focused; False \| Hovered; True \| Disabled<br>`md.sys.color.on-surface-variant`: False \| Enabled<br>`md.sys.color.primary`: True \| Pressed; True \| Focused; True \| Hovered; True \| Enabled |
| Focus indicator | width | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`44`: Focused |
| Focus indicator | height | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`44`: Focused |
| Focus indicator | shape | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Disabled; Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| mouse up | Selected: False → True, State: Pressed → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Hovered → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse up | Selected: True → False, State: Pressed → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

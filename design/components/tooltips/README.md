# Tooltips

Figma page: [Tooltips](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14261) · 2 components · 3 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Plain Tooltip](#plain-tooltip) | current | 2 | [spec](specs/plain-tooltip.spec.json) | [tokens](tokens/plain-tooltip.tokens.json) |
| [Rich Tooltip](#rich-tooltip) | current | 1 | [spec](specs/rich-tooltip.spec.json) | [tokens](tokens/rich-tooltip.tokens.json) |

<a id="plain-tooltip"></a>

## Plain Tooltip

Plain tooltips briefly describe a UI element. They're best used for labelling UI elements with no text, like icon-only buttons and fields.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-33881) · [Guidelines](https://m3.material.io/components/tooltips/overview)

![Plain Tooltip](renders/plain-tooltip.png)

[Dark, redrawn](renders/plain-tooltip.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Supporting text | text | Supporting text |  |
| Type | variant | Single line | Single line, Multi line |

### Anatomy

Default variant (Type=Single line), sizes are width × height.

```text
Plain Tooltip 104×24 [column, padding 4 8 4 8, gap 10]
  Supporting text 88×16 "Supporting text"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type | `104`: Single line<br>`200`: Multi line |
| root | height |  | `24` |
| root | layout.padding |  | `4 8 4 8` |
| root | layout.gap |  | `10` |
| root | minHeight |  | `24` |
| root | shape |  | `4` |
| root | fill |  | `md.sys.color.inverse-surface` |
| Supporting text | fill |  | `md.sys.color.inverse-on-surface` |
| Supporting text | typography |  | `md.sys.typescale.body-small` |


<a id="rich-tooltip"></a>

## Rich Tooltip

Rich tooltips provide additional context about a UI element. They can optionally contain a subhead, buttons, and hyperlinks.


Rich tooltips are best used for longer text like definitions or explanations.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=54061-33872) · [Guidelines](https://m3.material.io/components/tooltips/overview)

![Rich Tooltip](renders/rich-tooltip.png)

[Dark, redrawn](renders/rich-tooltip.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Supporting text | text | Supporting line text lorem ipsum dolor sit amet, consectetur |  |
| Subhead text | text | Title |  |
| Show actions | boolean | true |  |
| Show secondary button | boolean | true |  |
| Show subhead | boolean | true |  |

### Anatomy

Default variant, sizes are width × height.

```text
Rich Tooltip 312×136 [column, padding 0 0 8 0, gap 8]
  Content 312×80 [column, padding 12 16 4 16, gap 4]
    Subhead 280×20 "Title"
    Supporting text 280×40 "Supporting line text lorem ipsum dolor s"
  Actions 312×40 [row, padding 0 4 0 4, gap 8]
    Primary button 74×40 → Button - text [row, padding 0 0 0 0, gap 0]
    Secondary button 74×40 → Button - text [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `312` |
| root | height |  | `136` |
| root | layout.padding |  | `0 0 8 0` |
| root | layout.gap |  | `8` |
| root | shape |  | `12` |
| root | fill |  | `md.sys.color.surface-container` |
| root | elevation |  | `md.sys.elevation.level2` |
| Content | layout.padding |  | `12 16 4 16` |
| Content | layout.gap |  | `4` |
| Content/Subhead | fill |  | `md.sys.color.on-surface-variant` |
| Content/Subhead | typography |  | `md.sys.typescale.title-small` |
| Content/Supporting text | fill |  | `md.sys.color.on-surface-variant` |
| Content/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| Actions | layout.padding |  | `0 4 0 4` |
| Actions | layout.gap |  | `8` |


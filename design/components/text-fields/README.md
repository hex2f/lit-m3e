# Text fields

Figma page: [Text fields](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14259) · 2 components · 150 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Text field](#text-field-2) | current | 30 | [spec](specs/text-field-2.spec.json) | [tokens](tokens/text-field-2.tokens.json) |
| [Text field](#text-field) | baseline (superseded) | 120 | [spec](specs/text-field.spec.json) | [tokens](tokens/text-field.tokens.json) |

<a id="text-field-2"></a>

## Text field

Use a text field when someone needs to enter text into a UI, such as filling in contact or payment information.

🛠 Additional options
Support text - you can toggle supporting text between hide and show.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59576-11076) · [Guidelines](https://carbon.googleplex.com/google-material-3/pages/text-fields/overview?utm_source=web-dk&utm_medium=figma)

![Text field](renders/text-field-2.png)

[Dark, redrawn](renders/text-field-2.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Label text | text | Label |  |
| Placeholder text | text | Placeholder |  |
| Input text | text | Input |  |
| Show supporting text | boolean | true |  |
| Supporting text | text | Supporting text |  |
| Show trailing icon | boolean | true |  |
| Show leading icon | boolean | true |  |
| Leading icon | instance_swap | search |  |
| Character count text | text | 5/20 |  |
| Show character count | boolean | true |  |
| Trailing icon | instance_swap | cancel |  |
| Style | variant | Filled | Filled, Outlined |
| State | variant | Enabled | Enabled, Hovered, Error, Disabled, Focused |
| Configuration | variant | Input text | Input text, Label text, Placeholder text |

### Anatomy

Default variant (Style=Filled, State=Enabled, Configuration=Input text), sizes are width × height.

```text
Text field 210×70 [column, padding 0 0 0 0, gap 2]
  Container 210×56 [row, padding 0 16 0 16, gap 16]
    Shape 210×56
    Leading icon 24×24 icon:search
    Body 98×40 [column, padding 0 0 0 0, gap 0]
      Label text 29×16 "Label"
      Configuration 98×24 [row, padding 0 0 0 0, gap 0]
        Input text 39×24 "Input"
    Trailing icon wrapper 24×24
      Trailing icon target 48×48
        Icon 24×24 icon:cancel
  Supporting text container 210×12 [row, padding 0 16 0 16, gap 16]
    Supporting text 137×12 "Supporting text"
    Character count text 25×12 "5/20"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `210` |
| root | height |  | `70` |
| root | layout.gap |  | `2` |
| Container | width |  | `210` |
| Container | height |  | `56` |
| Container | layout.padding |  | `0 16 0 16` |
| Container | layout.gap |  | `16` |
| Container/Shape | shape |  | `md.sys.shape.corner.medium (12)` |
| Container/Shape | fill | Style × State | `md.sys.color.surface-container`: Filled \| Enabled; Filled \| Hovered; Filled \| Focused<br>`md.sys.color.error-container`: Filled \| Error<br>`md.sys.color.on-surface`: Filled \| Disabled<br>`none`: Outlined \| Enabled; Outlined \| Error; Outlined \| Disabled; Outlined \| Focused<br>`md.sys.color.on-surface@8%`: Outlined \| Hovered |
| Container/Shape | opacity | State | `none`: Enabled; Hovered; Error; Focused<br>`0.04`: Disabled |
| Container/Shape | stroke | Style × State | `none`: Filled \| Enabled; Filled \| Hovered; Filled \| Error; Filled \| Disabled; Filled \| Focused<br>`md.sys.color.outline-variant`: Outlined \| Enabled; Outlined \| Hovered; Outlined \| Focused<br>`md.sys.color.error`: Outlined \| Error<br>`md.sys.color.on-surface`: Outlined \| Disabled |
| Container/Shape | stroke.width | Style | `none`: Filled<br>`1`: Outlined |
| Container/Shape/State | width | Style × State | `none`: 9 combinations<br>`210`: Filled \| Hovered |
| Container/Shape/State | height | Style × State | `none`: 9 combinations<br>`56`: Filled \| Hovered |
| Container/Shape/State | shape | Style × State | `none`: 9 combinations<br>`md.sys.shape.corner.medium (12)`: Filled \| Hovered |
| Container/Shape/State | fill | Style × State | `none`: 9 combinations<br>`md.sys.color.on-surface@8%`: Filled \| Hovered |
| Container/Leading icon | width |  | `24` |
| Container/Leading icon | height |  | `24` |
| Container/Leading icon | icon.color | State | `md.sys.color.on-surface-variant`: Enabled; Hovered; Error; Focused<br>`md.sys.color.on-surface`: Disabled |
| Container/Leading icon | opacity | State | `none`: Enabled; Hovered; Error; Focused<br>`0.38`: Disabled |
| Container/Body | height | State × Configuration | `40`: 11 combinations<br>`24`: Enabled \| Label text; Hovered \| Label text; Error \| Label text; Disabled \| Label text |
| Container/Body | opacity | State | `none`: Enabled; Hovered; Error; Focused<br>`0.38`: Disabled |
| Container/Body/Label text | fill | State | `md.sys.color.on-surface-variant`: Enabled; Hovered; Focused<br>`md.sys.color.error`: Error<br>`md.sys.color.on-surface`: Disabled |
| Container/Body/Label text | typography | State × Configuration | `md.sys.typescale.label-small`: 11 combinations<br>`md.sys.typescale.body-large`: Enabled \| Label text; Hovered \| Label text; Error \| Label text; Disabled \| Label text |
| Container/Body/Configuration | width | State × Configuration | `98`: 11 combinations<br>`none`: Enabled \| Label text; Hovered \| Label text; Error \| Label text; Disabled \| Label text |
| Container/Body/Configuration | height | State × Configuration | `24`: 11 combinations<br>`none`: Enabled \| Label text; Hovered \| Label text; Error \| Label text; Disabled \| Label text |
| Container/Body/Configuration | layout.padding | State × Configuration | `0 0 0 0`: 11 combinations<br>`none`: Enabled \| Label text; Hovered \| Label text; Error \| Label text; Disabled \| Label text |
| Container/Body/Configuration | layout.gap | State × Configuration | `0`: 11 combinations<br>`none`: Enabled \| Label text; Hovered \| Label text; Error \| Label text; Disabled \| Label text |
| Container/Body/Configuration/Placeholder text | fill | State × Configuration | `none`: 10 combinations<br>`md.sys.color.on-surface-variant`: Enabled \| Placeholder text; Hovered \| Placeholder text; Error \| Placeholder text; Focused \| Placeholder text<br>`md.sys.color.on-surface`: Disabled \| Placeholder text |
| Container/Body/Configuration/Placeholder text | typography | Configuration | `none`: Input text; Label text<br>`md.sys.typescale.body-large`: Placeholder text |
| Container/Body/Configuration/Input text | fill | Configuration | `md.sys.color.on-surface`: Input text<br>`none`: Label text; Placeholder text |
| Container/Body/Configuration/Input text | typography | Configuration | `md.sys.typescale.body-large`: Input text<br>`none`: Label text; Placeholder text |
| Container/Body/Configuration/Caret | width | State | `none`: Enabled; Hovered; Error; Disabled<br>`1`: Focused |
| Container/Body/Configuration/Caret | height | State | `none`: Enabled; Hovered; Error; Disabled<br>`20`: Focused |
| Container/Body/Configuration/Caret | fill | State | `none`: Enabled; Hovered; Error; Disabled<br>`md.sys.color.primary`: Focused |
| Container/Trailing icon wrapper | width |  | `24` |
| Container/Trailing icon wrapper | height |  | `24` |
| Container/Trailing icon wrapper | opacity | State | `none`: Enabled; Hovered; Error; Focused<br>`0.38`: Disabled |
| Container/Trailing icon wrapper/Trailing icon target | width |  | `48` |
| Container/Trailing icon wrapper/Trailing icon target | height |  | `48` |
| Container/Trailing icon wrapper/Trailing icon target | layout.padding | Style × State | `none`: Filled \| Enabled; Filled \| Hovered; Filled \| Error; Filled \| Disabled; Outlined \| Error; Filled \| Focused<br>`0 0 0 0`: Outlined \| Enabled; Outlined \| Hovered; Outlined \| Disabled; Outlined \| Focused |
| Container/Trailing icon wrapper/Trailing icon target | layout.gap | Style × State | `none`: Filled \| Enabled; Filled \| Hovered; Filled \| Error; Filled \| Disabled; Outlined \| Error; Filled \| Focused<br>`0`: Outlined \| Enabled; Outlined \| Hovered; Outlined \| Disabled; Outlined \| Focused |
| Container/Trailing icon wrapper/Trailing icon target/Icon | width |  | `24` |
| Container/Trailing icon wrapper/Trailing icon target/Icon | height |  | `24` |
| Container/Trailing icon wrapper/Trailing icon target/Icon | icon.color | State | `md.sys.color.on-surface-variant`: Enabled; Hovered; Focused<br>`md.sys.color.error`: Error<br>`md.sys.color.on-surface`: Disabled |
| Supporting text container | width |  | `210` |
| Supporting text container | height |  | `12` |
| Supporting text container | layout.padding |  | `0 16 0 16` |
| Supporting text container | layout.gap |  | `16` |
| Supporting text container | opacity | State | `none`: Enabled; Hovered; Error; Focused<br>`0.38`: Disabled |
| Supporting text container/Error text | fill | State | `none`: Enabled; Hovered; Disabled; Focused<br>`md.sys.color.error`: Error |
| Supporting text container/Error text | typography | State | `none`: Enabled; Hovered; Disabled; Focused<br>`md.sys.typescale.label-small`: Error |
| Supporting text container/Supporting text | fill | State | `md.sys.color.on-surface-variant`: Enabled; Hovered; Focused<br>`none`: Error<br>`md.sys.color.on-surface`: Disabled |
| Supporting text container/Supporting text | typography | State | `md.sys.typescale.label-small`: Enabled; Hovered; Disabled; Focused<br>`none`: Error |
| Supporting text container/Character count text | fill | State | `md.sys.color.on-surface-variant`: Enabled; Hovered; Focused<br>`md.sys.color.error`: Error<br>`md.sys.color.on-surface`: Disabled |
| Supporting text container/Character count text | typography |  | `md.sys.typescale.label-small` |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="text-field"></a>

## Text field

Use a text field when someone needs to enter text into a UI, such as filling in contact or payment information.

🛠 Additional options
Support text - you can toggle supporting text between hide and show.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52798-24373) · [Guidelines](https://m3.material.io/components/text-fields/overview)

![Text field](renders/text-field.png)

[Dark, redrawn](renders/text-field.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show supporting text | boolean | true |  |
| Label text | text | Label |  |
| Placeholder text | text | Placeholder |  |
| Input text | text | Input |  |
| Supporting text | text | Supporting text |  |
| Style | variant | Filled | Filled, Outlined |
| State | variant | Enabled | Enabled, Hovered, Focused, Error, Disabled |
| Configuration | variant | Input text | Input text, Label text, Placeholder text |
| Leading icon | variant | False | False, True |
| Trailing icon | variant | True | True, False |

### Anatomy

Default variant (Style=Filled, State=Enabled, Configuration=Input text, Leading icon=False, Trailing icon=True), sizes are width × height.

```text
Text field 210×56 [column, padding 0 0 0 0, gap 0]
  Text field 210×56 [column, padding 0 0 0 0, gap 10]
    State-layer 210×56 [row, padding 4 0 4 16, gap 4]
      Content 142×48 [column, padding 4 0 4 0, gap 0]
        Label text container 31×16 [row, padding 0 0 0 0, gap 0]
          Label text 31×16 "Label"
        Input text container 142×24 [row, padding 0 0 0 0, gap 0]
          Input text 142×24 "Input"
      Trailing icon 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
  Active indicator 210×0
  Supporting text 210×20 [row, padding 4 16 0 16, gap 10]
    supporting-text 178×16 "Supporting text"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `210` |
| root | height |  | `56` |
| root | shape |  | `4 4 0 0` |
| root | stroke | Style × State × Configuration × Leading icon × Trailing icon | `none`: 109 combinations<br>`md.sys.color.on-surface`: 11 combinations |
| root | stroke.width | Style × State × Configuration × Leading icon × Trailing icon | `none`: 109 combinations<br>`0`: 11 combinations |
| Text field | layout.gap |  | `10` |
| Text field | shape | Style × State | `4 4 0 0`: Outlined \| Disabled; Filled \| Disabled; Filled \| Error; Filled \| Hovered; Filled \| Focused; Filled \| Enabled<br>`4`: Outlined \| Error; Outlined \| Hovered; Outlined \| Focused; Outlined \| Enabled |
| Text field | stroke | Style × State | `none`: Outlined \| Disabled; Filled \| Disabled; Filled \| Error; Filled \| Hovered; Filled \| Focused; Filled \| Enabled<br>`md.sys.color.error`: Outlined \| Error<br>`md.sys.color.on-surface`: Outlined \| Hovered<br>`md.sys.color.primary`: Outlined \| Focused<br>`md.sys.color.outline`: Outlined \| Enabled |
| Text field | stroke.width | Style × State × Configuration | `none`: 18 combinations<br>`1`: 8 combinations<br>`3`: Outlined \| Focused \| Placeholder text; Outlined \| Focused \| Label text; Outlined \| Error \| Input text; Outlined \| Focused \| Input text |
| Text field | opacity | Style × State | `none`: 9 combinations<br>`0.38`: Filled \| Disabled |
| Text field | fill | Style × State | `none`: Outlined \| Disabled; Outlined \| Error; Outlined \| Hovered; Outlined \| Focused; Outlined \| Enabled; Filled \| Disabled<br>`md.sys.color.surface-container-highest`: Filled \| Error; Filled \| Hovered; Filled \| Focused; Filled \| Enabled |
| Text field/State-layer | width |  | `210` |
| Text field/State-layer | height |  | `56` |
| Text field/State-layer | layout.padding | Style × State × Leading icon × Trailing icon | `4 16 4 0`: 8 combinations<br>`4 0 4 0`: 12 combinations<br>`4 0 4 16`: 17 combinations<br>`4 16 4 16`: Filled \| Hovered \| False \| False; Filled \| Focused \| False \| False; Filled \| Enabled \| False \| False |
| Text field/State-layer | layout.gap |  | `4` |
| Text field/State-layer | shape | Style × State | `4`: Outlined \| Disabled<br>`4 4 0 0`: 9 combinations |
| Text field/State-layer | stroke | Style × State | `md.sys.color.on-surface@10%`: Outlined \| Disabled<br>`none`: 9 combinations |
| Text field/State-layer | stroke.width | Style × State | `1`: Outlined \| Disabled<br>`none`: 9 combinations |
| Text field/State-layer | fill | Style × State | `none`: 9 combinations<br>`md.sys.color.on-surface@8%`: Filled \| Hovered |
| Text field/State-layer/Leading icon | width | Leading icon | `48`: True<br>`none`: False |
| Text field/State-layer/Leading icon | height | Leading icon | `48`: True<br>`none`: False |
| Text field/State-layer/Leading icon | layout.padding | Leading icon | `0 0 0 0`: True<br>`none`: False |
| Text field/State-layer/Leading icon | layout.gap | Leading icon | `0`: True<br>`none`: False |
| Text field/State-layer/Leading icon | opacity | Style × State × Leading icon | `0.38`: Outlined \| Disabled \| True<br>`none`: 19 combinations |
| Text field/State-layer/Content | width | Style × State × Leading icon × Trailing icon | `142`: 20 combinations<br>`106`: 12 combinations<br>`194`: Outlined \| Disabled \| False \| False; Outlined \| Hovered \| False \| False; Outlined \| Focused \| False \| False; Outlined \| Enabled \| False \| False; Filled \| Disabled \| False \| False<br>`178`: Filled \| Hovered \| False \| False; Filled \| Focused \| False \| False; Filled \| Enabled \| False \| False |
| Text field/State-layer/Content | layout.padding |  | `4 0 4 0` |
| Text field/State-layer/Content/Input text container | width | Style × State × Configuration × Leading icon × Trailing icon | `none`: 72 combinations<br>`0`: 8 combinations<br>`142`: 20 combinations<br>`106`: 12 combinations<br>`194`: Outlined \| Disabled \| Input text \| False \| False; Outlined \| Hovered \| Input text \| False \| False; Outlined \| Focused \| Input text \| False \| False; Outlined \| Enabled \| Input text \| False \| False; Filled \| Disabled \| Input text \| False \| False<br>`178`: Filled \| Hovered \| Input text \| False \| False; Filled \| Focused \| Input text \| False \| False; Filled \| Enabled \| Input text \| False \| False |
| Text field/State-layer/Content/Input text container | height | Style × State × Configuration | `none`: 18 combinations<br>`16`: Outlined \| Focused \| Label text<br>`24`: 11 combinations |
| Text field/State-layer/Content/Input text container | layout.padding | State × Configuration | `none`: 9 combinations<br>`0 0 0 0`: Focused \| Label text; Disabled \| Input text; Error \| Input text; Hovered \| Input text; Focused \| Input text; Enabled \| Input text |
| Text field/State-layer/Content/Input text container | layout.gap | State × Configuration | `none`: 9 combinations<br>`0`: Focused \| Label text; Disabled \| Input text; Error \| Input text; Hovered \| Input text; Focused \| Input text; Enabled \| Input text |
| Text field/State-layer/Content/Input text container/Input text | fill | State × Configuration | `none`: 9 combinations<br>`md.sys.color.on-surface`: Focused \| Label text; Disabled \| Input text; Error \| Input text; Hovered \| Input text; Focused \| Input text; Enabled \| Input text |
| Text field/State-layer/Content/Input text container/Input text | typography | State × Configuration | `none`: 9 combinations<br>`md.sys.typescale.body-large`: Focused \| Label text; Disabled \| Input text; Error \| Input text; Hovered \| Input text; Focused \| Input text; Enabled \| Input text |
| Text field/State-layer/Content/Input text container/Input text | opacity | Style × State × Configuration | `none`: 29 combinations<br>`0.38`: Outlined \| Disabled \| Input text |
| Text field/State-layer/Content/Input text container/Caret | width | State × Configuration | `none`: 12 combinations<br>`0`: Focused \| Label text; Error \| Input text; Focused \| Input text |
| Text field/State-layer/Content/Input text container/Caret | height | State × Configuration | `none`: 12 combinations<br>`16`: Focused \| Label text; Error \| Input text; Focused \| Input text |
| Text field/State-layer/Content/Input text container/Caret | stroke | State × Configuration | `none`: 12 combinations<br>`md.sys.color.primary`: Focused \| Label text; Focused \| Input text<br>`md.sys.color.error`: Error \| Input text |
| Text field/State-layer/Content/Input text container/Caret | stroke.width | State × Configuration | `none`: 12 combinations<br>`1`: Focused \| Label text; Error \| Input text; Focused \| Input text |
| Text field/State-layer/Content/Placeholder text container | width | Style × State × Configuration × Leading icon × Trailing icon | `142`: 20 combinations<br>`106`: 12 combinations<br>`none`: 80 combinations<br>`194`: Outlined \| Disabled \| Placeholder text \| False \| False; Outlined \| Hovered \| Placeholder text \| False \| False; Outlined \| Focused \| Placeholder text \| False \| False; Outlined \| Enabled \| Placeholder text \| False \| False; Filled \| Disabled \| Placeholder text \| False \| False<br>`178`: Filled \| Hovered \| Placeholder text \| False \| False; Filled \| Focused \| Placeholder text \| False \| False; Filled \| Enabled \| Placeholder text \| False \| False |
| Text field/State-layer/Content/Placeholder text container | height | Configuration | `24`: Placeholder text<br>`none`: Label text; Input text |
| Text field/State-layer/Content/Placeholder text container | layout.padding | Configuration | `0 0 0 0`: Placeholder text<br>`none`: Label text; Input text |
| Text field/State-layer/Content/Placeholder text container | layout.gap | State × Configuration | `10`: Disabled \| Placeholder text; Error \| Placeholder text; Hovered \| Placeholder text; Enabled \| Placeholder text<br>`0`: Focused \| Placeholder text<br>`none`: 10 combinations |
| Text field/State-layer/Content/Placeholder text container/Caret | width | State × Configuration | `none`: 14 combinations<br>`0`: Focused \| Placeholder text |
| Text field/State-layer/Content/Placeholder text container/Caret | height | State × Configuration | `none`: 14 combinations<br>`16`: Focused \| Placeholder text |
| Text field/State-layer/Content/Placeholder text container/Caret | stroke | State × Configuration | `none`: 14 combinations<br>`md.sys.color.primary`: Focused \| Placeholder text |
| Text field/State-layer/Content/Placeholder text container/Caret | stroke.width | State × Configuration | `none`: 14 combinations<br>`1`: Focused \| Placeholder text |
| Text field/State-layer/Content/Placeholder text container/Placeholder text | opacity | Style × State × Configuration | `0.38`: Outlined \| Disabled \| Placeholder text<br>`none`: 29 combinations |
| Text field/State-layer/Content/Placeholder text container/Placeholder text | fill | Style × State × Configuration × Leading icon × Trailing icon | `md.sys.color.on-surface`: 9 combinations<br>`md.sys.color.on-surface-variant`: 31 combinations<br>`none`: 80 combinations |
| Text field/State-layer/Content/Placeholder text container/Placeholder text | typography | Configuration | `md.sys.typescale.body-large`: Placeholder text<br>`none`: Label text; Input text |
| Active indicator | width | Style | `none`: Outlined<br>`210`: Filled |
| Active indicator | height | Style | `none`: Outlined<br>`0`: Filled |
| Active indicator | opacity | Style × State | `none`: 9 combinations<br>`0.38`: Filled \| Disabled |
| Active indicator | stroke | Style × State × Configuration × Leading icon × Trailing icon | `none`: 60 combinations<br>`md.sys.color.on-surface`: 25 combinations<br>`md.sys.color.error`: 12 combinations<br>`md.sys.color.primary`: 12 combinations<br>`md.sys.color.on-surface-variant`: 11 combinations |
| Active indicator | stroke.width | Style × State × Configuration | `none`: 15 combinations<br>`1`: 11 combinations<br>`3`: Filled \| Focused \| Placeholder text; Filled \| Focused \| Label text; Filled \| Error \| Input text; Filled \| Focused \| Input text |
| Text field/State-layer/Content/Label text container | width | Style × State × Configuration × Leading icon × Trailing icon | `39`: 44 combinations<br>`142`: 8 combinations<br>`106`: Outlined \| Error \| Label text \| True \| False; Outlined \| Disabled \| Label text \| True \| True; Outlined \| Error \| Label text \| True \| True; Outlined \| Hovered \| Label text \| True \| True; Outlined \| Enabled \| Label text \| True \| True<br>`194`: Outlined \| Disabled \| Label text \| False \| False; Outlined \| Hovered \| Label text \| False \| False; Outlined \| Enabled \| Label text \| False \| False<br>`31`: 44 combinations<br>`41`: 16 combinations |
| Text field/State-layer/Content/Label text container | height | State × Configuration | `16`: 11 combinations<br>`24`: Disabled \| Label text; Error \| Label text; Hovered \| Label text; Enabled \| Label text |
| Text field/State-layer/Content/Label text container | layout.padding | Style × State × Configuration | `0 4 0 4`: 11 combinations<br>`0 0 0 0`: 19 combinations |
| Text field/State-layer/Content/Label text container | fill | Style × State × Configuration | `md.sys.color.surface`: 11 combinations<br>`none`: 19 combinations |
| Text field/State-layer/Content/Label text container/Label text | opacity | Style × State | `0.38`: Outlined \| Disabled<br>`none`: 9 combinations |
| Text field/State-layer/Content/Label text container/Label text | fill | Style × State | `md.sys.color.on-surface`: Outlined \| Disabled; Outlined \| Hovered; Filled \| Disabled<br>`md.sys.color.error`: Outlined \| Error; Filled \| Error<br>`md.sys.color.primary`: Outlined \| Focused; Filled \| Focused<br>`md.sys.color.on-surface-variant`: Outlined \| Enabled; Filled \| Hovered; Filled \| Enabled |
| Text field/State-layer/Content/Label text container/Label text | typography | State × Configuration | `md.sys.typescale.body-small`: 11 combinations<br>`md.sys.typescale.body-large`: Disabled \| Label text; Error \| Label text; Hovered \| Label text; Enabled \| Label text |
| Text field/State-layer/Trailing icon | width | State × Trailing icon | `none`: Disabled \| False; Error \| False; Hovered \| False; Focused \| False; Enabled \| False; Error \| True<br>`48`: Disabled \| True; Hovered \| True; Focused \| True; Enabled \| True |
| Text field/State-layer/Trailing icon | height | State × Trailing icon | `none`: Disabled \| False; Error \| False; Hovered \| False; Focused \| False; Enabled \| False; Error \| True<br>`48`: Disabled \| True; Hovered \| True; Focused \| True; Enabled \| True |
| Text field/State-layer/Trailing icon | layout.padding | State × Trailing icon | `none`: Disabled \| False; Error \| False; Hovered \| False; Focused \| False; Enabled \| False; Error \| True<br>`0 0 0 0`: Disabled \| True; Hovered \| True; Focused \| True; Enabled \| True |
| Text field/State-layer/Trailing icon | layout.gap | State × Trailing icon | `none`: Disabled \| False; Error \| False; Hovered \| False; Focused \| False; Enabled \| False; Error \| True<br>`0`: Disabled \| True; Hovered \| True; Focused \| True; Enabled \| True |
| Text field/State-layer/Trailing icon | opacity | Style × State × Trailing icon | `none`: 19 combinations<br>`0.38`: Outlined \| Disabled \| True |
| Text field/State-layer/trailing-icon-error | width | State | `none`: Disabled; Hovered; Focused; Enabled<br>`48`: Error |
| Text field/State-layer/trailing-icon-error | height | State | `none`: Disabled; Hovered; Focused; Enabled<br>`48`: Error |
| Text field/State-layer/trailing-icon-error | layout.padding | State | `none`: Disabled; Hovered; Focused; Enabled<br>`0 0 0 0`: Error |
| Text field/State-layer/trailing-icon-error | layout.gap | State | `none`: Disabled; Hovered; Focused; Enabled<br>`0`: Error |
| disabled-state-color | width | State | `210`: Disabled<br>`none`: Error; Hovered; Focused; Enabled |
| disabled-state-color | height | State | `56`: Disabled<br>`none`: Error; Hovered; Focused; Enabled |
| disabled-state-color | opacity | State | `0.04`: Disabled<br>`none`: Error; Hovered; Focused; Enabled |
| disabled-state-color | shape | Style × State | `4`: Outlined \| Disabled<br>`none`: 8 combinations<br>`4 4 0 0`: Filled \| Disabled |
| disabled-state-color | stroke | Style × State | `md.sys.color.on-surface`: Outlined \| Disabled<br>`none`: 9 combinations |
| disabled-state-color | stroke.width | Style × State | `1`: Outlined \| Disabled<br>`none`: 9 combinations |
| disabled-state-color | fill | Style × State | `none`: 9 combinations<br>`md.sys.color.on-surface`: Filled \| Disabled |
| Supporting text | layout.padding |  | `4 16 0 16` |
| Supporting text | layout.gap |  | `10` |
| Supporting text | opacity | State | `0.38`: Disabled<br>`none`: Error; Hovered; Focused; Enabled |
| Supporting text/supporting-text | fill | State | `md.sys.color.on-surface`: Disabled<br>`md.sys.color.error`: Error<br>`md.sys.color.on-surface-variant`: Hovered; Focused; Enabled |

1 more rows in [tokens/text-field.tokens.json](tokens/text-field.tokens.json).

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on click | State: Hovered → Focused | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |

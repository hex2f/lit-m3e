# Scroll fields

Figma page: [Scroll fields](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59454-21756) · 1 components · 12 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Scroll field](#scroll-field) | current | 12 | [spec](specs/scroll-field.spec.json) | [tokens](tokens/scroll-field.tokens.json) |

<a id="scroll-field"></a>

## Scroll field

Scroll fields select different units of measurement


Scroll fields have two different modes of input: scroll and input
Three recommended sizes: small (1-2 digits), medium (3 digits), and large (4 digits)
Can be finite or an infinitely looping list
Scroll fields can be combined to select different measurements and include multiple values

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=59454-21759) · [Guidelines](https://m3.material.io/components/scroll-fields/overview)

![Scroll field](renders/scroll-field.png)

[Dark, redrawn](renders/scroll-field.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| 2-digit | text | 07 |  |
| Show Cursor | boolean | true |  |
| 3-digit | text | 107 |  |
| 4+ digit | text | 1007 |  |
| Capacity | variant | 2-digit | 2-digit, 3-digit, 4-digit |
| Text input | variant | No | No, Yes |
| Behavior | variant | Adaptive | Adaptive, Full Width |

### Anatomy

Default variant (Capacity=2-digit, Text input=No, Behavior=Adaptive), sizes are width × height.

```text
Scroll field 100×120 [row, padding 0 8 0 8, gap 10]
  Content column 65×248 [column, padding 0 0 0 0, gap -6]
    05 51×52 "05"
    06 51×52 "06"
    07 65×64 "07"
    08 51×52 "08"
    09 51×52 "09"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Capacity | `100`: 2-digit<br>`144`: 3-digit<br>`186`: 4-digit |
| root | height |  | `120` |
| root | layout.padding | Capacity × Text input | `0 8 0 8`: 2-digit \| No; 2-digit \| Yes<br>`0 16 0 16`: 3-digit \| No; 3-digit \| Yes; 4-digit \| Yes<br>`0 24 0 24`: 4-digit \| No |
| root | layout.gap | Text input | `10`: No<br>`0`: Yes |
| root | minWidth | Capacity | `100`: 2-digit<br>`144`: 3-digit<br>`186`: 4-digit |
| root | minHeight |  | `120` |
| root | shape |  | `16` |
| root | fill |  | `md.sys.color.surface-container-lowest` |
| root | stroke | Text input | `none`: No<br>`md.sys.color.primary`: Yes |
| root | stroke.width | Text input | `none`: No<br>`2`: Yes |
| Content column | width | Capacity × Text input | `65`: 2-digit \| No<br>`97`: 3-digit \| No<br>`129`: 4-digit \| No<br>`67`: 2-digit \| Yes<br>`99`: 3-digit \| Yes<br>`131`: 4-digit \| Yes |
| Content column | height | Text input | `248`: No<br>`64`: Yes |
| Content column | layout.gap | Text input | `-6`: No<br>`0`: Yes |
| Content column/1005 | fill | Capacity × Text input | `none`: 2-digit \| No; 3-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.outline`: 4-digit \| No |
| Content column/1005 | typography | Capacity × Text input | `none`: 2-digit \| No; 3-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.typescale.display-medium`: 4-digit \| No |
| Content column/1006 | fill | Capacity × Text input | `none`: 2-digit \| No; 3-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.outline`: 4-digit \| No |
| Content column/1006 | typography | Capacity × Text input | `none`: 2-digit \| No; 3-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.typescale.display-medium`: 4-digit \| No |
| Content column/1007 | fill | Capacity × Text input | `none`: 2-digit \| No; 3-digit \| No; 2-digit \| Yes; 3-digit \| Yes<br>`md.sys.color.on-surface`: 4-digit \| No<br>`md.sys.color.primary`: 4-digit \| Yes |
| Content column/1007 | typography | Capacity | `none`: 2-digit; 3-digit<br>`md.sys.typescale.display-large-emphasized`: 4-digit |
| Content column/1008 | fill | Capacity × Text input | `none`: 2-digit \| No; 3-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.outline`: 4-digit \| No |
| Content column/1008 | typography | Capacity × Text input | `none`: 2-digit \| No; 3-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.typescale.display-medium`: 4-digit \| No |
| Content column/1009 | fill | Capacity × Text input | `none`: 2-digit \| No; 3-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.outline`: 4-digit \| No |
| Content column/1009 | typography | Capacity × Text input | `none`: 2-digit \| No; 3-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.typescale.display-medium`: 4-digit \| No |
| Content column/105 | fill | Capacity × Text input | `none`: 2-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.outline`: 3-digit \| No |
| Content column/105 | typography | Capacity × Text input | `none`: 2-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.typescale.display-medium`: 3-digit \| No |
| Content column/106 | fill | Capacity × Text input | `none`: 2-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.outline`: 3-digit \| No |
| Content column/106 | typography | Capacity × Text input | `none`: 2-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.typescale.display-medium`: 3-digit \| No |
| Content column/107 | fill | Capacity × Text input | `none`: 2-digit \| No; 4-digit \| No; 2-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.on-surface`: 3-digit \| No<br>`md.sys.color.primary`: 3-digit \| Yes |
| Content column/107 | typography | Capacity | `none`: 2-digit; 4-digit<br>`md.sys.typescale.display-large-emphasized`: 3-digit |
| Content column/108 | fill | Capacity × Text input | `none`: 2-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.outline`: 3-digit \| No |
| Content column/108 | typography | Capacity × Text input | `none`: 2-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.typescale.display-medium`: 3-digit \| No |
| Content column/109 | fill | Capacity × Text input | `none`: 2-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.outline`: 3-digit \| No |
| Content column/109 | typography | Capacity × Text input | `none`: 2-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.typescale.display-medium`: 3-digit \| No |
| Content column/05 | fill | Capacity × Text input | `md.sys.color.outline`: 2-digit \| No<br>`none`: 3-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes |
| Content column/05 | typography | Capacity × Text input | `md.sys.typescale.display-medium`: 2-digit \| No<br>`none`: 3-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes |
| Content column/06 | fill | Capacity × Text input | `md.sys.color.outline`: 2-digit \| No<br>`none`: 3-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes |
| Content column/06 | typography | Capacity × Text input | `md.sys.typescale.display-medium`: 2-digit \| No<br>`none`: 3-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes |
| Content column/07 | fill | Capacity × Text input | `md.sys.color.on-surface`: 2-digit \| No<br>`none`: 3-digit \| No; 4-digit \| No; 3-digit \| Yes; 4-digit \| Yes<br>`md.sys.color.primary`: 2-digit \| Yes |
| Content column/07 | typography | Capacity | `md.sys.typescale.display-large-emphasized`: 2-digit<br>`none`: 3-digit; 4-digit |
| Content column/Cursor | width | Text input | `none`: No<br>`2`: Yes |
| Content column/Cursor | height | Text input | `none`: No<br>`48`: Yes |
| Content column/Cursor | fill | Text input | `none`: No<br>`md.sys.color.primary`: Yes |
| Content column/08 | fill | Capacity × Text input | `md.sys.color.outline`: 2-digit \| No<br>`none`: 3-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes |
| Content column/08 | typography | Capacity × Text input | `md.sys.typescale.display-medium`: 2-digit \| No<br>`none`: 3-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes |
| Content column/09 | fill | Capacity × Text input | `md.sys.color.outline`: 2-digit \| No<br>`none`: 3-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes |
| Content column/09 | typography | Capacity × Text input | `md.sys.typescale.display-medium`: 2-digit \| No<br>`none`: 3-digit \| No; 4-digit \| No; 2-digit \| Yes; 3-digit \| Yes; 4-digit \| Yes |


# Badges

Figma page: [Badges](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14167) · 1 components · 2 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Badges](#badges) | current | 2 | [spec](specs/badges.spec.json) | [tokens](tokens/badges.tokens.json) |

<a id="badges"></a>

## Badges

Badges are used to indicate a notification, item count, or other information relating to a navigation destination. They are placed on the ending edge of icons, typically within other components.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51592-4768) · [Guidelines](https://m3.material.io/components/badges/overview)

![Badges](renders/badges.png)

[Dark, redrawn](renders/badges.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Badge label | text | 3 |  |
| Size | variant | Large | Large, Small |

### Anatomy

Default variant (Size=Large), sizes are width × height.

```text
Badges 16×16 [row, padding 0 4 0 4, gap 0]
  Badge label 8×16 "3"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Size | `16`: Large<br>`6`: Small |
| root | height | Size | `16`: Large<br>`6`: Small |
| root | layout.padding | Size | `0 4 0 4`: Large<br>`2 2 2 2`: Small |
| root | minWidth | Size | `16`: Large<br>`none`: Small |
| root | maxWidth | Size | `34`: Large<br>`none`: Small |
| root | shape |  | `full (100)` |
| root | fill |  | `md.sys.color.error` |
| Spacer | width | Size | `none`: Large<br>`2`: Small |
| Spacer | height | Size | `none`: Large<br>`2`: Small |
| Badge label | fill | Size | `md.sys.color.on-error`: Large<br>`none`: Small |
| Badge label | typography | Size | `md.sys.typescale.label-small`: Large<br>`none`: Small |


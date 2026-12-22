# Dividers

Figma page: [Dividers](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14177) · 7 components · 7 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Vertical/Middle-inset](#vertical-middle-inset) | current | 1 | [spec](specs/vertical-middle-inset.spec.json) | [tokens](tokens/vertical-middle-inset.tokens.json) |
| [Vertical/Inset](#vertical-inset) | current | 1 | [spec](specs/vertical-inset.spec.json) | [tokens](tokens/vertical-inset.tokens.json) |
| [Vertical/Full-width](#vertical-full-width) | current | 1 | [spec](specs/vertical-full-width.spec.json) | [tokens](tokens/vertical-full-width.tokens.json) |
| [Horizontal/Divider with subhead](#horizontal-divider-with-subhead) | current | 1 | [spec](specs/horizontal-divider-with-subhead.spec.json) | [tokens](tokens/horizontal-divider-with-subhead.tokens.json) |
| [Horizontal/Middle-inset](#horizontal-middle-inset) | current | 1 | [spec](specs/horizontal-middle-inset.spec.json) | [tokens](tokens/horizontal-middle-inset.tokens.json) |
| [Horizontal/Inset](#horizontal-inset) | current | 1 | [spec](specs/horizontal-inset.spec.json) | [tokens](tokens/horizontal-inset.tokens.json) |
| [Horizontal/Full-width](#horizontal-full-width) | current | 1 | [spec](specs/horizontal-full-width.spec.json) | [tokens](tokens/horizontal-full-width.tokens.json) |

<a id="vertical-middle-inset"></a>

## Vertical/Middle-inset

Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent/child relationships.

Use middle-inset dividers to separate related content within a section.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51816-5866) · [Guidelines](https://m3.material.io/components/divider/overview)

![Vertical/Middle-inset](renders/vertical-middle-inset.png)

[Dark, redrawn](renders/vertical-middle-inset.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Vertical/Middle-inset 1×120 [column, padding 16 0 16 0, gap 0]
  Divider 88×0
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `1` |
| root | height |  | `120` |
| root | layout.padding |  | `16 0 16 0` |
| Divider | width |  | `88` |
| Divider | height |  | `0` |
| Divider | stroke |  | `md.sys.color.outline-variant` |
| Divider | stroke.width |  | `1` |


<a id="vertical-inset"></a>

## Vertical/Inset

Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent/child relationships.

Use inset dividers to separate related content within a section.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51816-5864) · [Guidelines](https://m3.material.io/components/divider/overview)

![Vertical/Inset](renders/vertical-inset.png)

[Dark, redrawn](renders/vertical-inset.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Vertical/Inset 1×120 [column, padding 16 0 0 0, gap 0]
  Divider 104×0
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `1` |
| root | height |  | `120` |
| root | layout.padding |  | `16 0 0 0` |
| Divider | width |  | `104` |
| Divider | height |  | `0` |
| Divider | stroke |  | `md.sys.color.outline-variant` |
| Divider | stroke.width |  | `1` |


<a id="vertical-full-width"></a>

## Vertical/Full-width

Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent/child relationships.

Use full width dividers to separate larger sections of unrelated content. They can be used directly on a surface or inside other components like cards or lists.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51816-5862) · [Guidelines](https://m3.material.io/components/divider/overview)

![Vertical/Full-width](renders/vertical-full-width.png)

[Dark, redrawn](renders/vertical-full-width.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Vertical/Full-width 1×120 [column, padding 0 0 0 0, gap 0]
  Divider 120×0
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `1` |
| root | height |  | `120` |
| Divider | width |  | `120` |
| Divider | height |  | `0` |
| Divider | stroke |  | `md.sys.color.outline-variant` |
| Divider | stroke.width |  | `1` |


<a id="horizontal-divider-with-subhead"></a>

## Horizontal/Divider with subhead

Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent/child relationships.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51816-5872) · [Guidelines](https://m3.material.io/components/divider/overview)

![Horizontal/Divider with subhead](renders/horizontal-divider-with-subhead.png)

[Dark, redrawn](renders/horizontal-divider-with-subhead.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Horizontal/Divider with subhead 320×25 [column, padding 0 16 0 16, gap 4]
  Divider 288×0
  Subheader 288×20 "Subheader"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `320` |
| root | height |  | `25` |
| root | layout.padding |  | `0 16 0 16` |
| root | layout.gap |  | `4` |
| Divider | width |  | `288` |
| Divider | height |  | `0` |
| Divider | stroke |  | `md.sys.color.outline-variant` |
| Divider | stroke.width |  | `1` |
| Subheader | fill |  | `md.sys.color.on-surface-variant` |
| Subheader | typography |  | `md.sys.typescale.title-small` |


<a id="horizontal-middle-inset"></a>

## Horizontal/Middle-inset

Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent/child relationships.

Use middle-inset dividers to separate related content within a section.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51816-5870) · [Guidelines](https://m3.material.io/components/divider/overview)

![Horizontal/Middle-inset](renders/horizontal-middle-inset.png)

[Dark, redrawn](renders/horizontal-middle-inset.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Horizontal/Middle-inset 320×1 [column, padding 0 16 0 16, gap 0]
  Divider 288×0
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `320` |
| root | height |  | `1` |
| root | layout.padding |  | `0 16 0 16` |
| Divider | width |  | `288` |
| Divider | height |  | `0` |
| Divider | stroke |  | `md.sys.color.outline-variant` |
| Divider | stroke.width |  | `1` |


<a id="horizontal-inset"></a>

## Horizontal/Inset

Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent/child relationships.

Use inset dividers to separate related content within a section.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51816-5868) · [Guidelines](https://m3.material.io/components/divider/overview)

![Horizontal/Inset](renders/horizontal-inset.png)

[Dark, redrawn](renders/horizontal-inset.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Horizontal/Inset 320×1 [column, padding 0 0 0 16, gap 0]
  Divider 304×0
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `320` |
| root | height |  | `1` |
| root | layout.padding |  | `0 0 0 16` |
| Divider | width |  | `304` |
| Divider | height |  | `0` |
| Divider | stroke |  | `md.sys.color.outline-variant` |
| Divider | stroke.width |  | `1` |


<a id="horizontal-full-width"></a>

## Horizontal/Full-width

Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent/child relationships.

Use full width dividers to separate larger sections of unrelated content. They can be used directly on a surface or inside other components like cards or lists.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51816-5860) · [Guidelines](https://m3.material.io/components/divider/overview)

![Horizontal/Full-width](renders/horizontal-full-width.png)

[Dark, redrawn](renders/horizontal-full-width.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
Horizontal/Full-width 320×1 [column, padding 0 0 0 0, gap 0]
  Divider 320×0
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `320` |
| root | height |  | `1` |
| Divider | width |  | `320` |
| Divider | height |  | `0` |
| Divider | stroke |  | `md.sys.color.outline-variant` |
| Divider | stroke.width |  | `1` |


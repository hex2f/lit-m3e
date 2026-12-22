# Shape

Figma page: [Shape](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58548-7093) · 1 components · 35 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Shape Set](#shape-set) | current | 35 | [spec](specs/shape-set.spec.json) | [tokens](tokens/shape-set.tokens.json) |

<a id="shape-set"></a>

## Shape Set

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58548-7248)

![Shape Set](renders/shape-set.png)

[Dark, redrawn](renders/shape-set.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Shape | variant | Circle | 4-leaf clover, 4-sided cookie, 6-sided cookie, 7-sided cookie, 8-leaf clover, 9-sided cookie, 12-sided cookie, Arch, Arrow, Boom, Bun, Burst, Circle, Diamond, Fan, Flower, Gem, Ghost-ish, Heart, Hexagon, Oval, Pentagon, Pill, Pixel Circle, Pixel triangle, Puffy, Puffy diamond, Semicircle, Slanted, Soft boom, Soft burst, Square, Sunny, Triangle, Very sunny |

### Anatomy

Default variant (Shape=Circle), sizes are width × height.

```text
Shape Set 380×380
  shape 320×320
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `380` |
| root | height |  | `380` |
| shape | width | Shape | 16 values, see tokens file |
| shape | height | Shape | 18 values, see tokens file |
| shape | fill |  | `md.sys.color.primary` |


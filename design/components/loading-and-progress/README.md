# Loading & progress

Figma page: [Loading & progress](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14252) · 13 components · 92 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Linear-determinate progress indicator](#linear-determinate-progress-indicator) | current | 24 | [spec](specs/linear-determinate-progress-indicator.spec.json) | [tokens](tokens/linear-determinate-progress-indicator.tokens.json) |
| [Linear-indeterminate progress indicator](#linear-indeterminate-progress-indicator) | current | 12 | [spec](specs/linear-indeterminate-progress-indicator.spec.json) | [tokens](tokens/linear-indeterminate-progress-indicator.tokens.json) |
| [Circular-determinate progress indicator](#circular-determinate-progress-indicator) | current | 24 | [spec](specs/circular-determinate-progress-indicator.spec.json) | [tokens](tokens/circular-determinate-progress-indicator.tokens.json) |
| [Circular-indeterminate progress indicator](#circular-indeterminate-progress-indicator) | current | 8 | [spec](specs/circular-indeterminate-progress-indicator.spec.json) | [tokens](tokens/circular-indeterminate-progress-indicator.tokens.json) |
| [Loading indicator](#loading-indicator) | current | 14 | [spec](specs/loading-indicator.spec.json) | [tokens](tokens/loading-indicator.tokens.json) |
| [.Building Blocks/Progress indicator/Width 4/Segment - wave](#building-blocks-progress-indicator-width-4-segment-wave) | current building block | 2 | [spec](specs/building-blocks-progress-indicator-width-4-segment-wave.spec.json) | [tokens](tokens/building-blocks-progress-indicator-width-4-segment-wave.tokens.json) |
| [.Building Blocks/Progress indicator/Width 8/Segment - wave](#building-blocks-progress-indicator-width-8-segment-wave) | current building block | 2 | [spec](specs/building-blocks-progress-indicator-width-8-segment-wave.spec.json) | [tokens](tokens/building-blocks-progress-indicator-width-8-segment-wave.tokens.json) |
| [.Building Blocks/Progress indicator/Width 8/Stop](#building-blocks-progress-indicator-width-8-stop) | current building block | 1 | [spec](specs/building-blocks-progress-indicator-width-8-stop.spec.json) | [tokens](tokens/building-blocks-progress-indicator-width-8-stop.tokens.json) |
| [.Building Blocks/Progress indicator/Width 4/Stop](#building-blocks-progress-indicator-width-4-stop) | current building block | 1 | [spec](specs/building-blocks-progress-indicator-width-4-stop.spec.json) | [tokens](tokens/building-blocks-progress-indicator-width-4-stop.tokens.json) |
| [.Building Blocks/Progress indicator/Width 8/ Segment - flat](#building-blocks-progress-indicator-width-8-segment-flat) | current building block | 1 | [spec](specs/building-blocks-progress-indicator-width-8-segment-flat.spec.json) | [tokens](tokens/building-blocks-progress-indicator-width-8-segment-flat.tokens.json) |
| [.Building Blocks/Progress indicator/Width 4/Segment - flat](#building-blocks-progress-indicator-width-4-segment-flat) | current building block | 1 | [spec](specs/building-blocks-progress-indicator-width-4-segment-flat.spec.json) | [tokens](tokens/building-blocks-progress-indicator-width-4-segment-flat.tokens.json) |
| [.Building Blocks/Progress indicator/Width 4/Track](#building-blocks-progress-indicator-width-4-track) | current building block | 1 | [spec](specs/building-blocks-progress-indicator-width-4-track.spec.json) | [tokens](tokens/building-blocks-progress-indicator-width-4-track.tokens.json) |
| [.Building Blocks/Progress indicator/Width 8/Track](#building-blocks-progress-indicator-width-8-track) | current building block | 1 | [spec](specs/building-blocks-progress-indicator-width-8-track.spec.json) | [tokens](tokens/building-blocks-progress-indicator-width-8-track.tokens.json) |

<a id="linear-determinate-progress-indicator"></a>

## Linear-determinate progress indicator

Determinate indicators display how long a process will take. They should be used when the process completion rate can be detected.


Use the same configuration for all instances of a process (like loading)
They capture attention through motion
Option to apply a wave to the active track for use case which would benefit from increased expressiveness

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-7997) · [Guidelines](https://m3.material.io/components/progress-indicators/overview)

![Linear-determinate progress indicator](renders/linear-determinate-progress-indicator.png)

[Dark, redrawn](renders/linear-determinate-progress-indicator.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Type | variant | Flat | Flat, Wave |
| Thickness | variant | 4 dp | 4 dp, 8 dp |
| Progress | variant | 0 | 0, 10, 20, 50, 80, 100 |

### Anatomy

Default variant (Type=Flat, Thickness=4 dp, Progress=0), sizes are width × height.

```text
Linear-determinate progress indicator 404×12 [row, padding 0 0 0 0, gap 6]
  track-and-stop 404×12
    Track 404×12 → .Building Blocks/Progress indicator/Width 4/Track
    Stop 6×8 → .Building Blocks/Progress indicator/Width 4/Stop
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `404` |
| root | height | Type × Thickness × Progress | `12`: 19 combinations<br>`14`: Wave \| 8 dp \| 10; Wave \| 8 dp \| 20; Wave \| 8 dp \| 50; Wave \| 8 dp \| 80; Wave \| 8 dp \| 100 |
| root | layout.padding | Type × Thickness × Progress | `0 0 0 0`: Flat \| 4 dp \| 0; Flat \| 8 dp \| 0; Wave \| 4 dp \| 0; Wave \| 8 dp \| 0; Wave \| 8 dp \| 100<br>`0 0 0 2`: 9 combinations<br>`0 2 0 2`: Flat \| 4 dp \| 100<br>`0 0 0 4`: 8 combinations<br>`0 4 0 4`: Flat \| 8 dp \| 100 |
| root | layout.gap | Thickness × Progress | `6`: 8 combinations<br>`8`: 8 dp \| 10; 8 dp \| 20; 8 dp \| 50; 8 dp \| 80 |
| Active indicator | width | Type × Thickness × Progress | `none`: 14 combinations<br>`400`: Flat \| 4 dp \| 100<br>`396`: Flat \| 8 dp \| 100<br>`80`: Wave \| 4 dp \| 20; Wave \| 8 dp \| 20<br>`200`: Wave \| 4 dp \| 50; Wave \| 8 dp \| 50<br>`320`: Wave \| 4 dp \| 80; Wave \| 8 dp \| 80<br>`402`: Wave \| 4 dp \| 100<br>`404`: Wave \| 8 dp \| 100 |
| Active indicator | height | Type × Progress | `none`: 7 combinations<br>`12`: Flat \| 100; Wave \| 20; Wave \| 50; Wave \| 80; Wave \| 100 |
| Active indicator | layout.padding | Type × Thickness × Progress | `none`: 14 combinations<br>`0 0 0 0`: 9 combinations<br>`0 4 0 4`: Wave \| 8 dp \| 100 |
| Active indicator | layout.gap | Type × Progress | `none`: 7 combinations<br>`0`: Flat \| 100; Wave \| 20; Wave \| 50; Wave \| 80; Wave \| 100 |
| Active indicator/Segment - wave - start | width | Type × Thickness × Progress | `none`: 21 combinations<br>`40`: Wave \| 4 dp \| 20; Wave \| 4 dp \| 50; Wave \| 4 dp \| 80 |
| Active indicator/Segment - wave - start | height | Type × Thickness × Progress | `none`: 21 combinations<br>`12`: Wave \| 4 dp \| 20; Wave \| 4 dp \| 50; Wave \| 4 dp \| 80 |
| Active indicator/Segment - wave | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#2 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#2 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#3 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#3 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#4 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#4 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#5 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#5 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#6 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#6 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#7 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#7 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#8 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#8 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#9 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#9 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#10 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#10 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#11 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#11 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#12 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#12 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#13 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#13 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#14 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#14 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#15 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#15 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#16 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#16 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#17 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#17 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#18 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#18 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#19 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#19 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#20 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#20 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#21 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#21 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#22 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#22 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#23 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#23 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#24 | width | Type × Progress | `none`: 9 combinations<br>`40`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#24 | height | Type × Progress | `none`: 9 combinations<br>`12`: Wave \| 20; Wave \| 50; Wave \| 80 |
| Active indicator/Segment - wave#25 | width | Type × Thickness × Progress | `none`: 21 combinations<br>`40`: Wave \| 8 dp \| 20; Wave \| 8 dp \| 50; Wave \| 8 dp \| 80 |
| Active indicator/Segment - wave#25 | height | Type × Thickness × Progress | `none`: 21 combinations<br>`12`: Wave \| 8 dp \| 20; Wave \| 8 dp \| 50; Wave \| 8 dp \| 80 |
| Active indicator/Segment | width | Type × Thickness × Progress | `none`: 20 combinations<br>`400`: Flat \| 4 dp \| 100<br>`396`: Flat \| 8 dp \| 100; Wave \| 8 dp \| 100<br>`402`: Wave \| 4 dp \| 100 |
| Active indicator/Segment | height | Progress | `none`: 0; 10; 20; 50; 80<br>`12`: 100 |
| Container | width | Type × Thickness × Progress | `none`: 13 combinations<br>`402`: Flat \| 4 dp \| 10; Flat \| 4 dp \| 20; Flat \| 4 dp \| 50; Flat \| 4 dp \| 80; Wave \| 4 dp \| 10<br>`400`: Flat \| 8 dp \| 10; Flat \| 8 dp \| 20; Flat \| 8 dp \| 50; Flat \| 8 dp \| 80; Wave \| 8 dp \| 10<br>`404`: Wave \| 8 dp \| 0 |
| Container | height | Type × Thickness × Progress | `none`: 13 combinations<br>`12`: 11 combinations |
| Container/Track and stop | width | Type × Thickness × Progress | `none`: 22 combinations<br>`404`: Wave \| 8 dp \| 0<br>`360.4`: Wave \| 8 dp \| 10 |
| Container/Track and stop | height | Type × Thickness × Progress | `none`: 22 combinations<br>`12`: Wave \| 8 dp \| 0; Wave \| 8 dp \| 10 |
| Container/Track and stop | layout.padding | Type × Thickness × Progress | `none`: 23 combinations<br>`0 0 0 8`: Wave \| 8 dp \| 10 |
| Container/Track and stop | layout.gap | Type × Thickness × Progress | `none`: 23 combinations<br>`8`: Wave \| 8 dp \| 10 |
| Container/Track and stop/Track | width | Type × Thickness × Progress | `none`: 22 combinations<br>`404`: Wave \| 8 dp \| 0<br>`352.4`: Wave \| 8 dp \| 10 |
| Container/Track and stop/Track | height | Type × Thickness × Progress | `none`: 22 combinations<br>`12`: Wave \| 8 dp \| 0; Wave \| 8 dp \| 10 |
| Container/Track and stop/Stop | width | Type × Thickness × Progress | `none`: 22 combinations<br>`8`: Wave \| 8 dp \| 0; Wave \| 8 dp \| 10 |
| Container/Track and stop/Stop | height | Type × Thickness × Progress | `none`: 22 combinations<br>`8`: Wave \| 8 dp \| 0; Wave \| 8 dp \| 10 |
| Container/Active indicator | width | Type × Thickness × Progress | 9 values, see tokens file |
| Container/Active indicator | height | Type × Progress | `none`: 7 combinations<br>`12`: Flat \| 10; Flat \| 20; Flat \| 50; Flat \| 80; Wave \| 10 |
| Container/Active indicator | layout.padding | Type × Progress | `none`: 7 combinations<br>`0 0 0 0`: Flat \| 10; Flat \| 20; Flat \| 50; Flat \| 80; Wave \| 10 |
| Container/Active indicator | layout.gap | Type × Progress | `none`: 7 combinations<br>`0`: Flat \| 10; Flat \| 20; Flat \| 50; Flat \| 80; Wave \| 10 |
| Container/Active indicator/Segment - start | width | Type × Thickness × Progress | `none`: 15 combinations<br>`39.61`: Flat \| 4 dp \| 10<br>`40`: Flat \| 4 dp \| 20; Flat \| 4 dp \| 50; Flat \| 4 dp \| 80; Flat \| 8 dp \| 20; Flat \| 8 dp \| 50; Flat \| 8 dp \| 80<br>`39.6`: Flat \| 8 dp \| 10<br>`39.51`: Wave \| 4 dp \| 10 |
| Container/Active indicator/Segment - start | height | Type × Thickness × Progress | `none`: 15 combinations<br>`12`: 9 combinations |
| Container/Active indicator/Segment | width | Type × Thickness × Progress | `none`: 17 combinations<br>`39.21`: Flat \| 4 dp \| 20; Flat \| 8 dp \| 20<br>`158.03`: Flat \| 4 dp \| 50<br>`276.85`: Flat \| 4 dp \| 80<br>`158.02`: Flat \| 8 dp \| 50<br>`276.83`: Flat \| 8 dp \| 80<br>`39.6`: Wave \| 8 dp \| 10 |
| Container/Active indicator/Segment | height | Type × Thickness × Progress | `none`: 17 combinations<br>`12`: 7 combinations |

14 more rows in [tokens/linear-determinate-progress-indicator.tokens.json](tokens/linear-determinate-progress-indicator.tokens.json).


<a id="linear-indeterminate-progress-indicator"></a>

## Linear-indeterminate progress indicator

Indeterminate indicators express an unspecified amount of wait time. They should be used when progress isn’t detectable, or if it’s not necessary to indicate how long an activity will take.


Use the same configuration for all instances of a process (like loading)
They capture attention through motion
Option to apply a wave to the active track for use case which would benefit from increased expressiveness

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-8284) · [Guidelines](https://m3.material.io/components/progress-indicators/overview)

![Linear-indeterminate progress indicator](renders/linear-indeterminate-progress-indicator.png)

[Dark, redrawn](renders/linear-indeterminate-progress-indicator.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Type | variant | Flat | Flat, Wave |
| Thickness | variant | 4 dp | 4 dp, 8 dp |
| Step | variant | 0 | 0, 1, 2 |

### Anatomy

Default variant (Type=Flat, Thickness=4 dp, Step=0), sizes are width × height.

```text
Linear-indeterminate progress indicator 404×12 [row, padding 0 0 0 0, gap 6]
  track 404×12
    Track 404×12 → .Building Blocks/Progress indicator/Width 4/Track
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `404` |
| root | height | Type × Thickness × Step | `12`: 10 combinations<br>`14`: Wave \| 8 dp \| 1; Wave \| 8 dp \| 2 |
| root | layout.gap | Type × Thickness × Step | `6`: 8 combinations<br>`0`: Flat \| 8 dp \| 1<br>`8`: Flat \| 8 dp \| 2; Wave \| 8 dp \| 1; Wave \| 8 dp \| 2 |
| Container | width | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`404`: Flat \| 1; Flat \| 2 |
| Container | height | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`12`: Flat \| 1; Flat \| 2 |
| Container/track | width | Type × Thickness × Step | `none`: 8 combinations<br>`46.23`: Flat \| 4 dp \| 1<br>`86.43`: Flat \| 4 dp \| 2<br>`48`: Flat \| 8 dp \| 1<br>`88`: Flat \| 8 dp \| 2 |
| Container/track | height | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`12`: Flat \| 1; Flat \| 2 |
| Container/track | layout.padding | Type × Thickness × Step | `none`: 8 combinations<br>`0 6 0 0`: Flat \| 4 dp \| 1; Flat \| 4 dp \| 2<br>`0 8 0 0`: Flat \| 8 dp \| 1; Flat \| 8 dp \| 2 |
| Container/track | layout.gap | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`8`: Flat \| 1; Flat \| 2 |
| Container/track/Track | width | Type × Thickness × Step | `none`: 8 combinations<br>`40.23`: Flat \| 4 dp \| 1<br>`80.43`: Flat \| 4 dp \| 2<br>`40`: Flat \| 8 dp \| 1<br>`80`: Flat \| 8 dp \| 2 |
| Container/track/Track | height | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`12`: Flat \| 1; Flat \| 2 |
| Container/Active indicator | width | Type × Thickness × Step | `none`: 8 combinations<br>`120.6`: Flat \| 4 dp \| 1<br>`241.19`: Flat \| 4 dp \| 2<br>`120`: Flat \| 8 dp \| 1<br>`240`: Flat \| 8 dp \| 2 |
| Container/Active indicator | height | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`12`: Flat \| 1; Flat \| 2 |
| Container/Active indicator | layout.padding | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`0 0 0 0`: Flat \| 1; Flat \| 2 |
| Container/Active indicator | layout.gap | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`0`: Flat \| 1; Flat \| 2 |
| Container/Active indicator/Segment - flat - start | width | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`40`: Flat \| 1; Flat \| 2 |
| Container/Active indicator/Segment - flat - start | height | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`12`: Flat \| 1; Flat \| 2 |
| Container/Active indicator/Segment - flat | width | Type × Thickness × Step | `none`: 8 combinations<br>`80.6`: Flat \| 4 dp \| 1<br>`201.19`: Flat \| 4 dp \| 2<br>`80`: Flat \| 8 dp \| 1<br>`200`: Flat \| 8 dp \| 2 |
| Container/Active indicator/Segment - flat | height | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`12`: Flat \| 1; Flat \| 2 |
| Container/track#2 | width | Type × Thickness × Step | `none`: 8 combinations<br>`237.17`: Flat \| 4 dp \| 1<br>`76.38`: Flat \| 4 dp \| 2<br>`236`: Flat \| 8 dp \| 1<br>`76`: Flat \| 8 dp \| 2 |
| Container/track#2 | height | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`12`: Flat \| 1; Flat \| 2 |
| Container/track#2 | layout.padding | Type × Thickness × Step | `none`: 8 combinations<br>`0 0 0 6`: Flat \| 4 dp \| 1; Flat \| 4 dp \| 2<br>`0 0 0 8`: Flat \| 8 dp \| 1; Flat \| 8 dp \| 2 |
| Container/track#2 | layout.gap | Type × Thickness × Step | `none`: 8 combinations<br>`8`: Flat \| 4 dp \| 1; Flat \| 4 dp \| 2; Flat \| 8 dp \| 2<br>`0`: Flat \| 8 dp \| 1 |
| Container/track#2/Track | width | Type × Thickness × Step | `none`: 8 combinations<br>`231.17`: Flat \| 4 dp \| 1<br>`70.38`: Flat \| 4 dp \| 2<br>`228`: Flat \| 8 dp \| 1<br>`68`: Flat \| 8 dp \| 2 |
| Container/track#2/Track | height | Type × Step | `none`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`12`: Flat \| 1; Flat \| 2 |
| track | width | Type × Step | `404`: Flat \| 0; Wave \| 0<br>`none`: Flat \| 1; Flat \| 2<br>`40`: Wave \| 1<br>`80`: Wave \| 2 |
| track | height | Type × Step | `12`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`none`: Flat \| 1; Flat \| 2 |
| track/Track | width | Type × Step | `404`: Flat \| 0; Wave \| 0<br>`none`: Flat \| 1; Flat \| 2<br>`40`: Wave \| 1<br>`80`: Wave \| 2 |
| track/Track | height | Type × Step | `12`: Flat \| 0; Wave \| 0; Wave \| 1; Wave \| 2<br>`none`: Flat \| 1; Flat \| 2 |
| Active indicator | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`120`: Wave \| 1<br>`240`: Wave \| 2 |
| Active indicator | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator | layout.padding | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`0 0 0 0`: Wave \| 1; Wave \| 2 |
| Active indicator | layout.gap | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`0`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave - start | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave - start | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#2 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#2 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#3 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#3 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#4 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#4 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#5 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#5 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#6 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#6 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#7 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#7 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#8 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#8 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#9 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#9 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#10 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#10 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#11 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#11 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#12 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#12 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#13 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#13 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#14 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#14 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#15 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#15 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#16 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#16 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#17 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#17 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#18 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#18 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#19 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#19 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#20 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#20 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#21 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#21 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#22 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#22 | height | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`12`: Wave \| 1; Wave \| 2 |
| Active indicator/Segment - wave#23 | width | Type × Step | `none`: Flat \| 0; Flat \| 1; Flat \| 2; Wave \| 0<br>`40`: Wave \| 1; Wave \| 2 |

9 more rows in [tokens/linear-indeterminate-progress-indicator.tokens.json](tokens/linear-indeterminate-progress-indicator.tokens.json).


<a id="circular-determinate-progress-indicator"></a>

## Circular-determinate progress indicator

Determinate indicators display how long a process will take. They should be used when the process completion rate can be detected.


Use the same configuration for all instances of a process (like loading)
They capture attention through motion
Option to apply a wave to the active track for use case which would benefit from increased expressiveness

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-8459) · [Guidelines](https://m3.material.io/components/progress-indicators/overview)

![Circular-determinate progress indicator](renders/circular-determinate-progress-indicator.png)

[Dark, redrawn](renders/circular-determinate-progress-indicator.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Type | variant | Flat | Flat, Wave |
| Thickness | variant | 4 dp | 4 dp, 8 dp |
| Progress | variant | 0 | 0, 10, 30, 50, 80, 100 |

### Anatomy

Default variant (Type=Flat, Thickness=4 dp, Progress=0), sizes are width × height.

```text
Circular-determinate progress indicator 40×40
  Track 40×40
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type × Thickness | `40`: Flat \| 4 dp<br>`44`: Flat \| 8 dp<br>`48`: Wave \| 4 dp<br>`52`: Wave \| 8 dp |
| root | height | Type × Thickness | `40`: Flat \| 4 dp<br>`44`: Flat \| 8 dp<br>`48`: Wave \| 4 dp<br>`52`: Wave \| 8 dp |
| Active indicator | width | Type × Thickness × Progress | `none`: 22 combinations<br>`15.09`: Wave \| 8 dp \| 10<br>`18.87`: Wave \| 8 dp \| 30 |
| Active indicator | height | Type × Thickness × Progress | `none`: 22 combinations<br>`10.57`: Wave \| 8 dp \| 10<br>`24.12`: Wave \| 8 dp \| 30 |
| Active indicator | stroke | Type × Thickness × Progress | `none`: 22 combinations<br>`md.sys.color.primary`: Wave \| 8 dp \| 10; Wave \| 8 dp \| 30 |
| Active indicator | stroke.width | Type × Thickness × Progress | `none`: 22 combinations<br>`8`: Wave \| 8 dp \| 10; Wave \| 8 dp \| 30 |
| Active indicator (Stroke) | width | Type × Thickness × Progress | 14 values, see tokens file |
| Active indicator (Stroke) | height | Type × Thickness × Progress | 17 values, see tokens file |
| Active indicator (Stroke) | fill | Type × Thickness × Progress | `none`: Flat \| 4 dp \| 0; Flat \| 8 dp \| 0; Wave \| 4 dp \| 0; Wave \| 8 dp \| 0; Wave \| 8 dp \| 10; Wave \| 8 dp \| 30<br>`md.sys.color.primary`: 18 combinations |
| Track | width | Type × Thickness × Progress | 18 values, see tokens file |
| Track | height | Type × Thickness × Progress | 17 values, see tokens file |
| Track | fill | Progress | `md.sys.color.secondary-container`: 0; 10; 30; 50; 80<br>`none`: 100 |


<a id="circular-indeterminate-progress-indicator"></a>

## Circular-indeterminate progress indicator

Indeterminate indicators express an unspecified amount of wait time. They should be used when progress isn’t detectable, or if it’s not necessary to indicate how long an activity will take.


Use the same configuration for all instances of a process (like loading)
They capture attention through motion
Option to apply a wave to the active track for use case which would benefit from increased expressiveness

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-8525) · [Guidelines](https://m3.material.io/components/progress-indicators/overview)

![Circular-indeterminate progress indicator](renders/circular-indeterminate-progress-indicator.png)

[Dark, redrawn](renders/circular-indeterminate-progress-indicator.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show track | boolean | true |  |
| Type | variant | Flat | Flat, Wave |
| Thickness | variant | 4 dp | 4 dp, 8 dp |
| Step | variant | 1 | 1, 2 |

### Anatomy

Default variant (Type=Flat, Thickness=4 dp, Step=1), sizes are width × height.

```text
Circular-indeterminate progress indicator 40×40
  Active indicator 17.18×11.61
  Track 40×38.92
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Type × Thickness | `40`: Flat \| 4 dp<br>`44`: Flat \| 8 dp<br>`48`: Wave \| 4 dp<br>`52`: Wave \| 8 dp |
| root | height | Type × Thickness | `40`: Flat \| 4 dp<br>`44`: Flat \| 8 dp<br>`48`: Wave \| 4 dp<br>`52`: Wave \| 8 dp |
| Active indicator | width | Type × Thickness × Step | `17.18`: Flat \| 4 dp \| 1<br>`15.2`: Flat \| 8 dp \| 1<br>`18.12`: Wave \| 4 dp \| 1<br>`21.03`: Wave \| 8 dp \| 1<br>`20.43`: Flat \| 4 dp \| 2<br>`22.88`: Flat \| 8 dp \| 2<br>`29.13`: Wave \| 4 dp \| 2<br>`45.85`: Wave \| 8 dp \| 2 |
| Active indicator | height | Type × Thickness × Step | `11.61`: Flat \| 4 dp \| 1<br>`10.98`: Flat \| 8 dp \| 1<br>`15.84`: Wave \| 4 dp \| 1<br>`21.03`: Wave \| 8 dp \| 1<br>`39.86`: Flat \| 4 dp \| 2<br>`43.12`: Flat \| 8 dp \| 2<br>`44.54`: Wave \| 4 dp \| 2<br>`41.06`: Wave \| 8 dp \| 2 |
| Active indicator | fill |  | `md.sys.color.primary` |
| Track | width | Type × Thickness × Step | `40`: Flat \| 4 dp \| 1<br>`44.01`: Flat \| 8 dp \| 1<br>`48.16`: Wave \| 4 dp \| 1<br>`52.08`: Wave \| 8 dp \| 1<br>`15.85`: Flat \| 4 dp \| 2<br>`18.4`: Flat \| 8 dp \| 2<br>`22.25`: Wave \| 4 dp \| 2<br>`20.75`: Wave \| 8 dp \| 2 |
| Track | height | Type × Thickness × Step | `38.92`: Flat \| 4 dp \| 1<br>`41.59`: Flat \| 8 dp \| 1<br>`47.83`: Wave \| 4 dp \| 1<br>`50.1`: Wave \| 8 dp \| 1<br>`37.83`: Flat \| 4 dp \| 2<br>`39.9`: Flat \| 8 dp \| 2<br>`44.87`: Wave \| 4 dp \| 2<br>`46.1`: Wave \| 8 dp \| 2 |
| Track | fill |  | `md.sys.color.secondary-container` |


<a id="loading-indicator"></a>

## Loading indicator

Loading indicators show progress for a short wait time and are recommended as a replacement for indeterminate circular progress indicators.


Always reflect an ongoing process and are never simply decorative
Used for pull-to-refresh interactions
Not used for processes that transition from indeterminate to determinate
Capture attention through motion

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-8555) · [Guidelines](https://m3.material.io/components/loading-indicator/overview)

![Loading indicator](renders/loading-indicator.png)

[Dark, redrawn](renders/loading-indicator.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Steps | variant | 1 | 1, 2, 3, 4, 5, 6, 7 |
| Show container | variant | False | False, True |

### Anatomy

Default variant (Steps=1, Show container=False), sizes are width × height.

```text
Loading indicator 48×48
  Shape container 38×38
    Shape 33×34
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `48` |
| root | height |  | `48` |
| Container | width | Show container | `none`: False<br>`48`: True |
| Container | height | Show container | `none`: False<br>`48`: True |
| Container | fill | Show container | `none`: False<br>`md.sys.color.primary-container`: True |
| Shape container | width |  | `38` |
| Shape container | height |  | `38` |
| Shape container | shape | Steps | `none`: 1; 3; 4; 5; 6<br>`8`: 2<br>`6`: 7 |
| Shape container/Shape | width | Steps | `33`: 1<br>`34`: 2; 3; 5<br>`30`: 4; 7<br>`28`: 6 |
| Shape container/Shape | height | Steps | `34`: 1; 5<br>`33.58`: 2<br>`32`: 3<br>`30`: 4; 7<br>`28`: 6 |
| Shape container/Shape | fill | Show container | `md.sys.color.primary`: False<br>`md.sys.color.on-primary-container`: True |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| after timeout (immediately) | Steps: 1 → 2 | 400ms | cubic-bezier(0.2, 0, 0, 1) |
| after timeout (immediately) | Steps: 2 → 3 | 400ms | cubic-bezier(0.2, 0, 0, 1) |
| after timeout (immediately) | Steps: 3 → 4 | 400ms | cubic-bezier(0.2, 0, 0, 1) |
| after timeout (immediately) | Steps: 4 → 5 | 400ms | cubic-bezier(0.2, 0, 0, 1) |
| after timeout (immediately) | Steps: 5 → 7 | 400ms | cubic-bezier(0.2, 0, 0, 1) |
| after timeout (immediately) | Steps: 6 → 1 | 400ms | cubic-bezier(0.2, 0, 0, 1) |
| after timeout (immediately) | Steps: 7 → 6 | 400ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-progress-indicator-width-4-segment-wave"></a>

## .Building Blocks/Progress indicator/Width 4/Segment - wave

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-7970)

![.Building Blocks/Progress indicator/Width 4/Segment - wave](renders/building-blocks-progress-indicator-width-4-segment-wave.png)

[Dark, redrawn](renders/building-blocks-progress-indicator-width-4-segment-wave.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Wave height | variant | 12 | 12 |
| Thickness | variant | 4 | 4 |
| Wavelength | variant | 40 | 40, 20 |

### Anatomy

Default variant (Wave height=12, Thickness=4, Wavelength=40), sizes are width × height.

```text
.Building Blocks/Progress indicator/Width 4/Segment - wave 40×12
  wave-increment 40×12
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `12` |
| wave-increment | width | Wavelength | `20`: 20<br>`40`: 40 |
| wave-increment | shape |  | `24` |
| wave-increment | stroke |  | `md.sys.color.primary` |
| wave-increment | stroke.width |  | `4` |
| wave-increment#2 | width | Wavelength | `20`: 20<br>`none`: 40 |
| wave-increment#2 | height | Wavelength | `12`: 20<br>`none`: 40 |
| wave-increment#2 | shape | Wavelength | `24`: 20<br>`none`: 40 |
| wave-increment#2 | stroke | Wavelength | `md.sys.color.primary`: 20<br>`none`: 40 |
| wave-increment#2 | stroke.width | Wavelength | `4`: 20<br>`none`: 40 |


<a id="building-blocks-progress-indicator-width-8-segment-wave"></a>

## .Building Blocks/Progress indicator/Width 8/Segment - wave

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-7976)

![.Building Blocks/Progress indicator/Width 8/Segment - wave](renders/building-blocks-progress-indicator-width-8-segment-wave.png)

[Dark, redrawn](renders/building-blocks-progress-indicator-width-8-segment-wave.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Wave height | variant | 12 | 12 |
| Thickness | variant | 8 | 8 |
| Wavelength | variant | 40 | 40, 20 |

### Anatomy

Default variant (Wave height=12, Thickness=8, Wavelength=40), sizes are width × height.

```text
.Building Blocks/Progress indicator/Width 8/Segment - wave 40×12
  wave-increment 40×12
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `12` |
| wave-increment | width | Wavelength | `20`: 20<br>`40`: 40 |
| wave-increment | shape |  | `24` |
| wave-increment | stroke |  | `md.sys.color.primary` |
| wave-increment | stroke.width |  | `8` |
| wave-increment#2 | width | Wavelength | `20`: 20<br>`none`: 40 |
| wave-increment#2 | height | Wavelength | `12`: 20<br>`none`: 40 |
| wave-increment#2 | shape | Wavelength | `24`: 20<br>`none`: 40 |
| wave-increment#2 | stroke | Wavelength | `md.sys.color.primary`: 20<br>`none`: 40 |
| wave-increment#2 | stroke.width | Wavelength | `8`: 20<br>`none`: 40 |


<a id="building-blocks-progress-indicator-width-8-stop"></a>

## .Building Blocks/Progress indicator/Width 8/Stop

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-7982)

![.Building Blocks/Progress indicator/Width 8/Stop](renders/building-blocks-progress-indicator-width-8-stop.png)

[Dark, redrawn](renders/building-blocks-progress-indicator-width-8-stop.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Progress indicator/Width 8/Stop 8×8
  Stop shape 4×4
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `8` |
| root | height |  | `8` |
| Stop shape | shape |  | `3` |
| Stop shape | fill |  | `md.sys.color.primary` |


<a id="building-blocks-progress-indicator-width-4-stop"></a>

## .Building Blocks/Progress indicator/Width 4/Stop

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-7984)

![.Building Blocks/Progress indicator/Width 4/Stop](renders/building-blocks-progress-indicator-width-4-stop.png)

[Dark, redrawn](renders/building-blocks-progress-indicator-width-4-stop.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Progress indicator/Width 4/Stop 4×8
  Stop shape 4×4
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `4` |
| root | height |  | `8` |
| Stop shape | shape |  | `26` |
| Stop shape | fill |  | `md.sys.color.primary` |


<a id="building-blocks-progress-indicator-width-8-segment-flat"></a>

## .Building Blocks/Progress indicator/Width 8/ Segment - flat

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-7986)

![.Building Blocks/Progress indicator/Width 8/ Segment - flat](renders/building-blocks-progress-indicator-width-8-segment-flat.png)

[Dark, redrawn](renders/building-blocks-progress-indicator-width-8-segment-flat.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Progress indicator/Width 8/ Segment - flat 40×12
  wave-increment 40×0
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `12` |
| wave-increment | shape |  | `24` |
| wave-increment | stroke |  | `md.sys.color.primary` |
| wave-increment | stroke.width |  | `8` |


<a id="building-blocks-progress-indicator-width-4-segment-flat"></a>

## .Building Blocks/Progress indicator/Width 4/Segment - flat

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-7988)

![.Building Blocks/Progress indicator/Width 4/Segment - flat](renders/building-blocks-progress-indicator-width-4-segment-flat.png)

[Dark, redrawn](renders/building-blocks-progress-indicator-width-4-segment-flat.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Progress indicator/Width 4/Segment - flat 40×12
  wave-increment 40×0
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `12` |
| wave-increment | shape |  | `24` |
| wave-increment | stroke |  | `md.sys.color.primary` |
| wave-increment | stroke.width |  | `4` |


<a id="building-blocks-progress-indicator-width-4-track"></a>

## .Building Blocks/Progress indicator/Width 4/Track

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-7990)

![.Building Blocks/Progress indicator/Width 4/Track](renders/building-blocks-progress-indicator-width-4-track.png)

[Dark, redrawn](renders/building-blocks-progress-indicator-width-4-track.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Progress indicator/Width 4/Track 40×12
  Track shape 40×4
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `12` |
| Track shape | shape |  | `8` |
| Track shape | fill |  | `md.sys.color.secondary-container` |


<a id="building-blocks-progress-indicator-width-8-track"></a>

## .Building Blocks/Progress indicator/Width 8/Track

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58005-7992)

![.Building Blocks/Progress indicator/Width 8/Track](renders/building-blocks-progress-indicator-width-8-track.png)

[Dark, redrawn](renders/building-blocks-progress-indicator-width-8-track.dark.png)

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks/Progress indicator/Width 8/Track 40×12
  Track shape 40×8
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `40` |
| root | height |  | `12` |
| Track shape | shape |  | `3` |
| Track shape | fill |  | `md.sys.color.secondary-container` |


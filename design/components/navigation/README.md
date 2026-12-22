# Navigation

Figma page: [Navigation](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14251) · 16 components · 247 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [XR/XR Navigation Rail](#xr-xr-navigation-rail) | current | 2 | [spec](specs/xr-xr-navigation-rail.spec.json) | [tokens](tokens/xr-xr-navigation-rail.tokens.json) |
| [XR/XR Navigation bar](#xr-xr-navigation-bar) | current | 3 | [spec](specs/xr-xr-navigation-bar.spec.json) | [tokens](tokens/xr-xr-navigation-bar.tokens.json) |
| [Navigation Rail: Expanded](#navigation-rail-expanded) | current | 16 | [spec](specs/navigation-rail-expanded.spec.json) | [tokens](tokens/navigation-rail-expanded.tokens.json) |
| [Navigation Rail](#navigation-rail) | current | 8 | [spec](specs/navigation-rail.spec.json) | [tokens](tokens/navigation-rail.tokens.json) |
| [Navigation Bar: Horizontal items](#navigation-bar-horizontal-items) | current | 4 | [spec](specs/navigation-bar-horizontal-items.spec.json) | [tokens](tokens/navigation-bar-horizontal-items.tokens.json) |
| [Navigation Bar: Vertical items](#navigation-bar-vertical-items) | current | 3 | [spec](specs/navigation-bar-vertical-items.spec.json) | [tokens](tokens/navigation-bar-vertical-items.tokens.json) |
| [Navigation Drawer](#navigation-drawer) | deprecated | 1 | [spec](specs/navigation-drawer.spec.json) | [tokens](tokens/navigation-drawer.tokens.json) |
| [Building Blocks/XR/Navigation rail/Nav item](#building-blocks-xr-navigation-rail-nav-item) | current building block | 48 | [spec](specs/building-blocks-xr-navigation-rail-nav-item.spec.json) | [tokens](tokens/building-blocks-xr-navigation-rail-nav-item.tokens.json) |
| [Building Blocks/XR/Navigation bar/Nav item](#building-blocks-xr-navigation-bar-nav-item) | current building block | 24 | [spec](specs/building-blocks-xr-navigation-bar-nav-item.spec.json) | [tokens](tokens/building-blocks-xr-navigation-bar-nav-item.tokens.json) |
| [Building Blocks/Navigation rail/Vertical nav item](#building-blocks-navigation-rail-vertical-nav-item) | current building block | 48 | [spec](specs/building-blocks-navigation-rail-vertical-nav-item.spec.json) | [tokens](tokens/building-blocks-navigation-rail-vertical-nav-item.tokens.json) |
| [Building Blocks/Navigation rail/Horizontal nav item](#building-blocks-navigation-rail-horizontal-nav-item) | current building block | 24 | [spec](specs/building-blocks-navigation-rail-horizontal-nav-item.spec.json) | [tokens](tokens/building-blocks-navigation-rail-horizontal-nav-item.tokens.json) |
| [Building Blocks/Navigation bars/Vertical nav item](#building-blocks-navigation-bars-vertical-nav-item) | current building block | 24 | [spec](specs/building-blocks-navigation-bars-vertical-nav-item.spec.json) | [tokens](tokens/building-blocks-navigation-bars-vertical-nav-item.tokens.json) |
| [Building Blocks/Navigation bars/Horizontal nav item](#building-blocks-navigation-bars-horizontal-nav-item) | current building block | 24 | [spec](specs/building-blocks-navigation-bars-horizontal-nav-item.spec.json) | [tokens](tokens/building-blocks-navigation-bars-horizontal-nav-item.tokens.json) |
| [.Building Blocks / Headline](#building-blocks-headline) | deprecated building block | 1 | [spec](specs/building-blocks-headline.spec.json) | [tokens](tokens/building-blocks-headline.tokens.json) |
| [Building Blocks / Section header](#building-blocks-section-header) | deprecated building block | 1 | [spec](specs/building-blocks-section-header.spec.json) | [tokens](tokens/building-blocks-section-header.tokens.json) |
| [Building Blocks / Nav item](#building-blocks-nav-item) | deprecated building block | 16 | [spec](specs/building-blocks-nav-item.spec.json) | [tokens](tokens/building-blocks-nav-item.tokens.json) |

<a id="xr-xr-navigation-rail"></a>

## XR/XR Navigation Rail

This version of the component has been adapted for XR.


The rail is a side navigation component that displays three to seven app destinations and, optionally, a floating action button (FAB). Each destination is represented by an icon and label text.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=57547-2577) · [Guidelines](https://m3.material.io/components/navigation-rail/xr)

![XR/XR Navigation Rail](renders/xr-xr-navigation-rail.png)

[Dark, redrawn](renders/xr-xr-navigation-rail.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show menu | boolean | true |  |
| Elevation | variant | Surface container | Surface container |
| Configuration | variant | Embedded FAB | Embedded FAB, No FAB |

### Anatomy

Default variant (Elevation=Surface container, Configuration=Embedded FAB), sizes are width × height.

```text
XR/XR Navigation Rail 96×424 [column, padding 0 0 0 0, gap 0]
  Container 96×424 [column, padding 20 0 20 0, gap 40]
    Menu & FAB 96×108 [column, padding 0 0 0 0, gap 4]
      Menu 48×48 → Icon button - standard [row, padding 0 0 0 0, gap 0]
      FAB 56×56 → FAB [row, padding 0 0 0 0, gap 0]
    Destinations 96×236 [column, padding 0 0 0 0, gap 4]
      Nav item 01 96×56 → Building Blocks/XR/Navigation rail/Nav item [column, padding 0 2 4 2, gap 4]
      Nav item 02 96×56 → Building Blocks/XR/Navigation rail/Nav item [column, padding 0 2 4 2, gap 4]
      Nav item 03 96×56 → Building Blocks/XR/Navigation rail/Nav item [column, padding 0 2 4 2, gap 4]
      Nav item 04 96×56 → Building Blocks/XR/Navigation rail/Nav item [column, padding 0 2 4 2, gap 4]
      Nav item 05 96×56 → Building Blocks/XR/Navigation rail/Nav item [column, padding 0 2 4 2, gap 4] (hidden)
      Nav item 06 96×56 → Building Blocks/XR/Navigation rail/Nav item [column, padding 0 2 4 2, gap 4] (hidden)
      Nav item 07 96×56 → Building Blocks/XR/Navigation rail/Nav item [column, padding 0 2 4 2, gap 4] (hidden)
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `96` |
| root | height | Configuration | `424`: Embedded FAB<br>`344`: No FAB |
| Container | width |  | `96` |
| Container | height | Configuration | `424`: Embedded FAB<br>`344`: No FAB |
| Container | layout.padding |  | `20 0 20 0` |
| Container | layout.gap | Configuration | `40`: Embedded FAB<br>`20`: No FAB |
| Container | shape |  | `96` |
| Container | fill |  | `md.sys.color.surface-container` |
| Container/Menu & FAB | height | Configuration | `108`: Embedded FAB<br>`48`: No FAB |
| Container/Menu & FAB | layout.gap |  | `4` |
| Container/Menu & FAB/FAB | width | Configuration | `56`: Embedded FAB<br>`none`: No FAB |
| Container/Menu & FAB/FAB | height | Configuration | `56`: Embedded FAB<br>`none`: No FAB |
| Container/Menu & FAB/FAB | layout.padding | Configuration | `0 0 0 0`: Embedded FAB<br>`none`: No FAB |
| Container/Menu & FAB/FAB | layout.gap | Configuration | `0`: Embedded FAB<br>`none`: No FAB |
| Container/Menu & FAB/FAB | shape | Configuration | `md.sys.shape.corner.large (16)`: Embedded FAB<br>`none`: No FAB |
| Container/Menu & FAB/FAB | fill | Configuration | `md.sys.color.tertiary-container`: Embedded FAB<br>`none`: No FAB |
| Container/Destinations | layout.gap |  | `4` |
| Container/Destinations/Nav item 01 | layout.padding |  | `0 2 4 2` |
| Container/Destinations/Nav item 01 | layout.gap |  | `4` |
| Container/Destinations/Nav item 02 | layout.padding |  | `0 2 4 2` |
| Container/Destinations/Nav item 02 | layout.gap |  | `4` |
| Container/Destinations/Nav item 03 | layout.padding |  | `0 2 4 2` |
| Container/Destinations/Nav item 03 | layout.gap |  | `4` |
| Container/Destinations/Nav item 04 | layout.padding |  | `0 2 4 2` |
| Container/Destinations/Nav item 04 | layout.gap |  | `4` |
| Container/Destinations/Nav item 05 | layout.padding |  | `0 2 4 2` |
| Container/Destinations/Nav item 05 | layout.gap |  | `4` |
| Container/Destinations/Nav item 06 | layout.padding |  | `0 2 4 2` |
| Container/Destinations/Nav item 06 | layout.gap |  | `4` |
| Container/Destinations/Nav item 07 | layout.padding |  | `0 2 4 2` |
| Container/Destinations/Nav item 07 | layout.gap |  | `4` |


<a id="xr-xr-navigation-bar"></a>

## XR/XR Navigation bar

This version of the component has been adapted for XR.


Navigation bars (nav bars) provide access to three to five destinations.


The nav bar is positioned at the bottom of screens for convenient access. Each destination is represented by an icon and optional text label.
When a navigation bar icon is tapped or focused, the user is taken to the navigation destination associated with that icon.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=57547-4795) · [Guidelines](https://m3.material.io/components/navigation-bar/xr)

![XR/XR Navigation bar](renders/xr-xr-navigation-bar.png)

[Dark, redrawn](renders/xr-xr-navigation-bar.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Elevation | variant | Surface container | Surface container |
| Configuration | variant | Icon & label | Icon & label |
| Segments | variant | 3 | 3, 4, 5 |

### Anatomy

Default variant (Elevation=Surface container, Configuration=Icon & label, Segments=3), sizes are width × height.

```text
XR/XR Navigation bar 352×80 [row, padding 0 8 0 8, gap 0]
  Nav item 01 112×80 → Building Blocks/XR/Navigation bar/Nav item [column, padding 12 0 16 0, gap 4]
  Nav item 02 112×80 → Building Blocks/XR/Navigation bar/Nav item [column, padding 12 0 16 0, gap 4]
  Nav item 03 112×80 → Building Blocks/XR/Navigation bar/Nav item [column, padding 12 0 16 0, gap 4]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | Segments | `352`: 3<br>`464`: 4<br>`576`: 5 |
| root | height |  | `80` |
| root | layout.padding |  | `0 8 0 8` |
| root | shape |  | `80` |
| root | fill |  | `md.sys.color.surface-container` |
| Nav item 01 | layout.padding |  | `12 0 16 0` |
| Nav item 01 | layout.gap |  | `4` |
| Nav item 01 | minWidth |  | `112` |
| Nav item 02 | layout.padding |  | `12 0 16 0` |
| Nav item 02 | layout.gap |  | `4` |
| Nav item 02 | minWidth |  | `112` |
| Nav item 03 | layout.padding |  | `12 0 16 0` |
| Nav item 03 | layout.gap |  | `4` |
| Nav item 03 | minWidth |  | `112` |
| Nav item 04 | width | Segments | `none`: 3<br>`112`: 4; 5 |
| Nav item 04 | height | Segments | `none`: 3<br>`80`: 4; 5 |
| Nav item 04 | layout.padding | Segments | `none`: 3<br>`12 0 16 0`: 4; 5 |
| Nav item 04 | layout.gap | Segments | `none`: 3<br>`4`: 4; 5 |
| Nav item 04 | minWidth | Segments | `none`: 3<br>`112`: 4; 5 |
| Nav item 05 | width | Segments | `none`: 3; 4<br>`112`: 5 |
| Nav item 05 | height | Segments | `none`: 3; 4<br>`80`: 5 |
| Nav item 05 | layout.padding | Segments | `none`: 3; 4<br>`12 0 16 0`: 5 |
| Nav item 05 | layout.gap | Segments | `none`: 3; 4<br>`4`: 5 |
| Nav item 05 | minWidth | Segments | `none`: 3; 4<br>`112`: 5 |


<a id="navigation-rail-expanded"></a>

## Navigation Rail: Expanded

Expanded navigation rails provide access to destinations and app functionality, such as switching accounts. They can either be permanently on-screen or opened and closed by a navigation menu icon.


Expanded Navigation rails are recommended for apps with 5 or more top-level destinations, apps with 2 or more levels of navigation hierarchy, quick navigation between unrelated destinations, or replacing the navigation rail or navigation bar on large screens.


🛠 Additional options
Nav Item - Can be edited by selecting individual item and selecting style, states, icons, and metadata from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58016-36670) · [Guidelines](https://m3.material.io/components/navigation-rail/overview)

![Navigation Rail: Expanded](renders/navigation-rail-expanded.png)

[Dark, redrawn](renders/navigation-rail-expanded.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show Menu | boolean | true |  |
| Show FAB | boolean | true |  |
| Segments | slot |  |  |
| Type | variant | Docked | Docked, Floating |
| Alignment | variant | Top | Top, Middle |
| Nav items | variant | 3 | 3, 4, 5, 6 |

### Anatomy

Default variant (Type=Docked, Alignment=Top, Nav items=3), sizes are width × height.

```text
Navigation Rail: Expanded 220×800 [column, padding 44 20 20 20, gap 40]
  Menu & Fab 180×116
    Icon button - standard 56×56 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    Extended FAB 104×56 → Extended FAB [row, padding 0 0 0 0, gap 0]
  Segments 180×168 [column, padding 0 0 0 0, gap 0]
    Nav item 01 99×56 → Building Blocks/Navigation rail/Horizontal nav item [row, padding 0 0 0 0, gap 12]
    Nav item 02 99×56 → Building Blocks/Navigation rail/Horizontal nav item [row, padding 0 0 0 0, gap 12]
    Nav item 03 99×56 → Building Blocks/Navigation rail/Horizontal nav item [row, padding 0 0 0 0, gap 12]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `220` |
| root | height |  | `800` |
| root | layout.padding |  | `44 20 20 20` |
| root | layout.gap |  | `40` |
| root | minWidth |  | `220` |
| root | maxWidth |  | `360` |
| root | shape | Type | `none`: Docked<br>`md.sys.shape.corner.large (16)`: Floating |
| root | fill | Type | `none`: Docked<br>`md.sys.color.surface-container`: Floating |
| Menu & Fab/Icon button - standard | width |  | `56` |
| Menu & Fab/Icon button - standard | height |  | `56` |
| Menu & Fab/Extended FAB | shape |  | `md.sys.shape.corner.large (16)` |
| Menu & Fab/Extended FAB | fill |  | `md.sys.color.primary-container` |
| Segments | height | Nav items | `168`: 3<br>`224`: 4<br>`280`: 5<br>`824`: 6 |
| Segments | layout.gap | Nav items | `0`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 1 | width | Nav items | `none`: 3; 4; 5<br>`180`: 6 |
| Segments/Section 1 | height | Nav items | `none`: 3; 4; 5<br>`280`: 6 |
| Segments/Section 1 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 1 | layout.gap | Nav items | `none`: 3; 4; 5<br>`0`: 6 |
| Segments/Section 1/Nav item 01 | width | Nav items | `none`: 3; 4; 5<br>`99`: 6 |
| Segments/Section 1/Nav item 01 | height | Nav items | `none`: 3; 4; 5<br>`56`: 6 |
| Segments/Section 1/Nav item 01 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 1/Nav item 01 | layout.gap | Nav items | `none`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 1/Nav item 01 | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 1/Nav item 01 | fill | Nav items | `none`: 3; 4; 5<br>`md.sys.color.secondary-container`: 6 |
| Segments/Section 1/Nav item 02 | width | Nav items | `none`: 3; 4; 5<br>`99`: 6 |
| Segments/Section 1/Nav item 02 | height | Nav items | `none`: 3; 4; 5<br>`56`: 6 |
| Segments/Section 1/Nav item 02 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 1/Nav item 02 | layout.gap | Nav items | `none`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 1/Nav item 02 | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 1/Nav item 03 | width | Nav items | `none`: 3; 4; 5<br>`99`: 6 |
| Segments/Section 1/Nav item 03 | height | Nav items | `none`: 3; 4; 5<br>`56`: 6 |
| Segments/Section 1/Nav item 03 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 1/Nav item 03 | layout.gap | Nav items | `none`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 1/Nav item 03 | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 1/Nav item 04 | width | Nav items | `none`: 3; 4; 5<br>`99`: 6 |
| Segments/Section 1/Nav item 04 | height | Nav items | `none`: 3; 4; 5<br>`56`: 6 |
| Segments/Section 1/Nav item 04 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 1/Nav item 04 | layout.gap | Nav items | `none`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 1/Nav item 04 | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 1/Nav item 05 | width | Nav items | `none`: 3; 4; 5<br>`99`: 6 |
| Segments/Section 1/Nav item 05 | height | Nav items | `none`: 3; 4; 5<br>`56`: 6 |
| Segments/Section 1/Nav item 05 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 1/Nav item 05 | layout.gap | Nav items | `none`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 1/Nav item 05 | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 2 | width | Nav items | `none`: 3; 4; 5<br>`180`: 6 |
| Segments/Section 2 | height | Nav items | `none`: 3; 4; 5<br>`260`: 6 |
| Segments/Section 2 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 2 | layout.gap | Nav items | `none`: 3; 4; 5<br>`0`: 6 |
| Segments/Section 2/Section Header | width | Nav items | `none`: 3; 4; 5<br>`180`: 6 |
| Segments/Section 2/Section Header | height | Nav items | `none`: 3; 4; 5<br>`36`: 6 |
| Segments/Section 2/Section Header | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 16 0 16`: 6 |
| Segments/Section 2/Section Header | layout.gap | Nav items | `none`: 3; 4; 5<br>`10`: 6 |
| Segments/Section 2/Section Header | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 2/Section Header/Label | fill | Nav items | `none`: 3; 4; 5<br>`md.sys.color.on-surface-variant`: 6 |
| Segments/Section 2/Section Header/Label | typography | Nav items | `none`: 3; 4; 5<br>`md.sys.typescale.label-large`: 6 |
| Segments/Section 2/Nav item 06 | width | Nav items | `none`: 3; 4; 5<br>`99`: 6 |
| Segments/Section 2/Nav item 06 | height | Nav items | `none`: 3; 4; 5<br>`56`: 6 |
| Segments/Section 2/Nav item 06 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 2/Nav item 06 | layout.gap | Nav items | `none`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 2/Nav item 06 | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 2/Nav item 07 | width | Nav items | `none`: 3; 4; 5<br>`99`: 6 |
| Segments/Section 2/Nav item 07 | height | Nav items | `none`: 3; 4; 5<br>`56`: 6 |
| Segments/Section 2/Nav item 07 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 2/Nav item 07 | layout.gap | Nav items | `none`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 2/Nav item 07 | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 2/Nav item 08 | width | Nav items | `none`: 3; 4; 5<br>`99`: 6 |
| Segments/Section 2/Nav item 08 | height | Nav items | `none`: 3; 4; 5<br>`56`: 6 |
| Segments/Section 2/Nav item 08 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 2/Nav item 08 | layout.gap | Nav items | `none`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 2/Nav item 08 | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 2/Nav item 09 | width | Nav items | `none`: 3; 4; 5<br>`99`: 6 |
| Segments/Section 2/Nav item 09 | height | Nav items | `none`: 3; 4; 5<br>`56`: 6 |
| Segments/Section 2/Nav item 09 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 2/Nav item 09 | layout.gap | Nav items | `none`: 3; 4; 5<br>`12`: 6 |
| Segments/Section 2/Nav item 09 | shape | Nav items | `none`: 3; 4; 5<br>`full (100)`: 6 |
| Segments/Section 3 | width | Nav items | `none`: 3; 4; 5<br>`180`: 6 |
| Segments/Section 3 | height | Nav items | `none`: 3; 4; 5<br>`260`: 6 |
| Segments/Section 3 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Segments/Section 3 | layout.gap | Nav items | `none`: 3; 4; 5<br>`0`: 6 |
| Segments/Section 3/Section Header | width | Nav items | `none`: 3; 4; 5<br>`180`: 6 |

52 more rows in [tokens/navigation-rail-expanded.tokens.json](tokens/navigation-rail-expanded.tokens.json).


<a id="navigation-rail"></a>

## Navigation Rail

The rail is a side navigation component that displays three to seven app destinations and, optionally, a floating action button (FAB). Each destination is represented by an icon and label text.


The rail can serve as the sole navigation component on larger screen sizes, such as desktops and tablets.


🛠 Additional options
Segments - Can be edited by selecting individual segments and selecting states, labels, and badges from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58016-36879) · [Guidelines](https://m3.material.io/components/navigation-rail/overview)

![Navigation Rail](renders/navigation-rail.png)

[Dark, redrawn](renders/navigation-rail.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show FAB | boolean | true |  |
| Show Menu | boolean | true |  |
| Segments | slot |  |  |
| Alignment | variant | Top | Top, Middle |
| Nav items | variant | 3 | 3, 4, 5, 6 |

### Anatomy

Default variant (Alignment=Top, Nav items=3), sizes are width × height.

```text
Navigation Rail 96×800 [column, padding 44 0 56 0, gap 40]
  Menu & Fab 56×116 [column, padding 0 0 0 0, gap 4]
    Icon button 56×56 → Icon button - standard [row, padding 0 0 0 0, gap 0]
    FAB 56×56 → FAB [row, padding 0 0 0 0, gap 0]
  Segments 96×200 [column, padding 0 0 0 0, gap 4]
    Nav item 01 96×64 → Building Blocks/Navigation rail/Vertical nav item [column, padding 6 0 6 0, gap 4]
    Nav item 02 96×64 → Building Blocks/Navigation rail/Vertical nav item [column, padding 6 0 6 0, gap 4]
    Nav item 03 96×64 → Building Blocks/Navigation rail/Vertical nav item [column, padding 6 0 6 0, gap 4]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `96` |
| root | height |  | `800` |
| root | layout.padding | Alignment | `0 0 0 0`: Middle<br>`44 0 56 0`: Top |
| root | layout.gap | Alignment | `0`: Middle<br>`40`: Top |
| Segments | height | Nav items | `200`: 3<br>`268`: 4<br>`336`: 5<br>`404`: 6 |
| Segments | layout.gap |  | `4` |
| Segments/Nav item 01 | layout.padding |  | `6 0 6 0` |
| Segments/Nav item 01 | layout.gap |  | `4` |
| Segments/Nav item 02 | layout.padding |  | `6 0 6 0` |
| Segments/Nav item 02 | layout.gap |  | `4` |
| Segments/Nav item 03 | layout.padding |  | `6 0 6 0` |
| Segments/Nav item 03 | layout.gap |  | `4` |
| Segments/Nav item 04 | width | Nav items | `none`: 3<br>`96`: 4; 5; 6 |
| Segments/Nav item 04 | height | Nav items | `none`: 3<br>`64`: 4; 5; 6 |
| Segments/Nav item 04 | layout.padding | Nav items | `none`: 3<br>`6 0 6 0`: 4; 5; 6 |
| Segments/Nav item 04 | layout.gap | Nav items | `none`: 3<br>`4`: 4; 5; 6 |
| Segments/Nav item 05 | width | Nav items | `none`: 3; 4<br>`96`: 5; 6 |
| Segments/Nav item 05 | height | Nav items | `none`: 3; 4<br>`64`: 5; 6 |
| Segments/Nav item 05 | layout.padding | Nav items | `none`: 3; 4<br>`6 0 6 0`: 5; 6 |
| Segments/Nav item 05 | layout.gap | Nav items | `none`: 3; 4<br>`4`: 5; 6 |
| Segments/Nav item 06 | width | Nav items | `none`: 3; 4; 5<br>`96`: 6 |
| Segments/Nav item 06 | height | Nav items | `none`: 3; 4; 5<br>`64`: 6 |
| Segments/Nav item 06 | layout.padding | Nav items | `none`: 3; 4; 5<br>`6 0 6 0`: 6 |
| Segments/Nav item 06 | layout.gap | Nav items | `none`: 3; 4; 5<br>`4`: 6 |
| Menu & Fab | layout.gap |  | `4` |
| Menu & Fab/Icon button | width |  | `56` |
| Menu & Fab/Icon button | height |  | `56` |
| Menu & Fab/FAB | shape |  | `md.sys.shape.corner.large (16)` |
| Menu & Fab/FAB | fill |  | `md.sys.color.primary-container` |


<a id="navigation-bar-horizontal-items"></a>

## Navigation Bar: Horizontal items

Navigation bars (nav bars) provide access to three to six destinations. This design is specifically for the Medium Window Size Class (Portrait Tablet and Portrait Foldable).


The nav bar is positioned at the bottom of screens for convenient access. Each destination is represented by an icon and optional text label.
When a navigation bar icon is tapped or focused, the user is taken to the navigation destination associated with that icon.


🛠 Additional options
Segments - can be edited by selecting individual segments and selecting states, labels, and badges from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58016-37236) · [Guidelines](https://m3.material.io/components/navigation-bar/overview)

![Navigation Bar: Horizontal items](renders/navigation-bar-horizontal-items.png)

[Dark, redrawn](renders/navigation-bar-horizontal-items.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Nav items | variant | 3 | 3, 4, 5, 6 |

### Anatomy

Default variant (Nav items=3), sizes are width × height.

```text
Navigation Bar: Horizontal items 741×64 [row, padding 0 160 0 160, gap auto]
  Nav item 01 140.33×64 → Building Blocks/Navigation bars/Horizontal nav item [column, padding 0 0 0 0, gap 4]
  Nav item 02 140.33×64 → Building Blocks/Navigation bars/Horizontal nav item [column, padding 0 0 0 0, gap 4]
  Nav item 03 140.33×64 → Building Blocks/Navigation bars/Horizontal nav item [column, padding 0 0 0 0, gap 4]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `741` |
| root | height |  | `64` |
| root | layout.padding | Nav items | `0 160 0 160`: 3<br>`0 120 0 120`: 4<br>`0 80 0 80`: 5<br>`0 40 0 40`: 6 |
| root | layout.gap |  | `auto` |
| root | fill |  | `md.sys.color.surface-container` |
| Nav item 01 | width | Nav items | `140.33`: 3<br>`125.25`: 4<br>`116.2`: 5<br>`110.17`: 6 |
| Nav item 01 | layout.gap |  | `4` |
| Nav item 02 | width | Nav items | `140.33`: 3<br>`125.25`: 4<br>`116.2`: 5<br>`110.17`: 6 |
| Nav item 02 | layout.gap |  | `4` |
| Nav item 03 | width | Nav items | `140.33`: 3<br>`125.25`: 4<br>`116.2`: 5<br>`110.17`: 6 |
| Nav item 03 | layout.gap |  | `4` |
| Nav item 04 | width | Nav items | `none`: 3<br>`125.25`: 4<br>`116.2`: 5<br>`110.17`: 6 |
| Nav item 04 | height | Nav items | `none`: 3<br>`64`: 4; 5; 6 |
| Nav item 04 | layout.padding | Nav items | `none`: 3<br>`0 0 0 0`: 4; 5; 6 |
| Nav item 04 | layout.gap | Nav items | `none`: 3<br>`4`: 4; 5; 6 |
| Nav item 05 | width | Nav items | `none`: 3; 4<br>`116.2`: 5<br>`110.17`: 6 |
| Nav item 05 | height | Nav items | `none`: 3; 4<br>`64`: 5; 6 |
| Nav item 05 | layout.padding | Nav items | `none`: 3; 4<br>`0 0 0 0`: 5; 6 |
| Nav item 05 | layout.gap | Nav items | `none`: 3; 4<br>`4`: 5; 6 |
| Nav item 06 | width | Nav items | `none`: 3; 4; 5<br>`110.17`: 6 |
| Nav item 06 | height | Nav items | `none`: 3; 4; 5<br>`64`: 6 |
| Nav item 06 | layout.padding | Nav items | `none`: 3; 4; 5<br>`0 0 0 0`: 6 |
| Nav item 06 | layout.gap | Nav items | `none`: 3; 4; 5<br>`4`: 6 |


<a id="navigation-bar-vertical-items"></a>

## Navigation Bar: Vertical items

Navigation bars (nav bars) provide access to three to five destinations. This design is specifically for the Compact Window Size Class (Mobile Portrait).


The nav bar is positioned at the bottom of screens for convenient access. Each destination is represented by an icon and optional text label.
When a navigation bar icon is tapped or focused, the user is taken to the navigation destination associated with that icon.




🛠 Additional options
Segments - can be edited by selecting individual segments and selecting states, labels, and badges from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58016-37259) · [Guidelines](https://m3.material.io/components/navigation-bar/overview)

![Navigation Bar: Vertical items](renders/navigation-bar-vertical-items.png)

[Dark, redrawn](renders/navigation-bar-vertical-items.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Nav items | variant | 3 | 3, 4, 5 |

### Anatomy

Default variant (Nav items=3), sizes are width × height.

```text
Navigation Bar: Vertical items 412×64 [row, padding 0 0 0 0, gap 0]
  Nav item 01 137.33×64 → Building Blocks/Navigation bars/Vertical nav item [column, padding 6 0 6 0, gap 4]
  Nav item 02 137.33×64 → Building Blocks/Navigation bars/Vertical nav item [column, padding 6 0 6 0, gap 4]
  Nav item 03 137.33×64 → Building Blocks/Navigation bars/Vertical nav item [column, padding 6 0 6 0, gap 4]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `412` |
| root | height |  | `64` |
| root | fill |  | `md.sys.color.surface-container` |
| Nav item 01 | width | Nav items | `137.33`: 3<br>`103`: 4<br>`82.4`: 5 |
| Nav item 01 | layout.padding |  | `6 0 6 0` |
| Nav item 01 | layout.gap |  | `4` |
| Nav item 02 | width | Nav items | `137.33`: 3<br>`103`: 4<br>`82.4`: 5 |
| Nav item 02 | layout.padding |  | `6 0 6 0` |
| Nav item 02 | layout.gap |  | `4` |
| Nav item 03 | width | Nav items | `137.33`: 3<br>`103`: 4<br>`82.4`: 5 |
| Nav item 03 | layout.padding |  | `6 0 6 0` |
| Nav item 03 | layout.gap |  | `4` |
| Nav item 04 | width | Nav items | `none`: 3<br>`103`: 4<br>`82.4`: 5 |
| Nav item 04 | height | Nav items | `none`: 3<br>`64`: 4; 5 |
| Nav item 04 | layout.padding | Nav items | `none`: 3<br>`6 0 6 0`: 4; 5 |
| Nav item 04 | layout.gap | Nav items | `none`: 3<br>`4`: 4; 5 |
| Nav item 05 | width | Nav items | `none`: 3; 4<br>`82.4`: 5 |
| Nav item 05 | height | Nav items | `none`: 3; 4<br>`64`: 5 |
| Nav item 05 | layout.padding | Nav items | `none`: 3; 4<br>`6 0 6 0`: 5 |
| Nav item 05 | layout.gap | Nav items | `none`: 3; 4<br>`4`: 5 |


<a id="navigation-drawer"></a>

## Navigation Drawer

Navigation drawers provide access to destinations and app functionality, such as switching accounts. They can either be permanently on-screen or opened and closed by a navigation menu icon.

Navigation drawers are recommended for apps with 5 or more top-level destinations, apps with 2 or more levels of navigation hierarchy, quick navigation between unrelated destinations, or replacing the navigation rail or navigation bar on large screens.

🛠 Additional options 
Nav Item - Can be edited by selecting individual item and  selecting style, states, icons, and metadata from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51593-5827) · [Guidelines](https://m3.material.io/components/navigation-drawer/overview)

![Navigation Drawer](renders/navigation-drawer.png)

[Dark, redrawn](renders/navigation-drawer.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Content | slot |  |  |

### Anatomy

Default variant, sizes are width × height.

```text
Navigation Drawer 360×754 [column, padding 12 12 12 12, gap 0]
  Content 336×730 [column, padding 0 0 0 0, gap 0]
    Section header 1 336×56 → Building Blocks / Section header [row, padding 18 16 18 16, gap 10]
    Nav item 1 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
    Nav item 2 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
    Nav item 3 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
    Nav item 4 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
    Divider 1 336×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0]
    Section header 2 336×56 → Building Blocks / Section header [row, padding 18 16 18 16, gap 10]
    Nav item 5 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
    Nav item 6 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
    Nav item 7 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
    Divider 2 336×1 → Horizontal/Middle-inset [column, padding 0 16 0 16, gap 0]
    Section header 3 336×56 → Building Blocks / Section header [row, padding 18 16 18 16, gap 10]
    Nav item 8 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
    Nav item 9 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
    Nav item 10 336×56 → Building Blocks / Nav item [row, padding 0 0 0 0, gap 12]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `360` |
| root | height |  | `754` |
| root | layout.padding |  | `12 12 12 12` |
| root | shape |  | `md.sys.shape.corner.large (16)` |
| root | fill |  | `md.sys.color.surface-container-low` |
| Content/Section header 1 | layout.padding |  | `18 16 18 16` |
| Content/Section header 1 | layout.gap |  | `10` |
| Content/Section header 1 | shape |  | `full (100)` |
| Content/Nav item 1 | layout.gap |  | `12` |
| Content/Nav item 1 | shape |  | `full (100)` |
| Content/Nav item 1 | fill |  | `md.sys.color.secondary-container` |
| Content/Nav item 2 | layout.gap |  | `12` |
| Content/Nav item 2 | shape |  | `full (100)` |
| Content/Nav item 3 | layout.gap |  | `12` |
| Content/Nav item 3 | shape |  | `full (100)` |
| Content/Nav item 4 | layout.gap |  | `12` |
| Content/Nav item 4 | shape |  | `full (100)` |
| Content/Divider 1 | width |  | `336` |
| Content/Divider 1 | height |  | `1` |
| Content/Divider 1 | layout.padding |  | `0 16 0 16` |
| Content/Section header 2 | layout.padding |  | `18 16 18 16` |
| Content/Section header 2 | layout.gap |  | `10` |
| Content/Section header 2 | shape |  | `full (100)` |
| Content/Nav item 5 | layout.gap |  | `12` |
| Content/Nav item 5 | shape |  | `full (100)` |
| Content/Nav item 6 | layout.gap |  | `12` |
| Content/Nav item 6 | shape |  | `full (100)` |
| Content/Nav item 7 | layout.gap |  | `12` |
| Content/Nav item 7 | shape |  | `full (100)` |
| Content/Divider 2 | width |  | `336` |
| Content/Divider 2 | height |  | `1` |
| Content/Divider 2 | layout.padding |  | `0 16 0 16` |
| Content/Section header 3 | layout.padding |  | `18 16 18 16` |
| Content/Section header 3 | layout.gap |  | `10` |
| Content/Section header 3 | shape |  | `full (100)` |
| Content/Nav item 8 | layout.gap |  | `12` |
| Content/Nav item 8 | shape |  | `full (100)` |
| Content/Nav item 9 | layout.gap |  | `12` |
| Content/Nav item 9 | shape |  | `full (100)` |
| Content/Nav item 10 | layout.gap |  | `12` |
| Content/Nav item 10 | shape |  | `full (100)` |


<a id="building-blocks-xr-navigation-rail-nav-item"></a>

## Building Blocks/XR/Navigation rail/Nav item

Navigation rail segment

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=57547-1794) · [Guidelines](https://carbon.googleplex.com/google-material-3/pages/navigation-rail/overview)

![Building Blocks/XR/Navigation rail/Nav item](renders/building-blocks-xr-navigation-rail-nav-item.png)

[Dark, redrawn](renders/building-blocks-xr-navigation-rail-nav-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show focus indicator | boolean | false |  |
| Label text | text | Label |  |
| Icon | instance_swap | stars |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |
| Badge | variant | None | None, Small, Large |
| Elevation | variant | Default | Default |
| Show label text | variant | False | False, True |

### Anatomy

Default variant (Selected=False, State=Enabled, Badge=None, Elevation=Default, Show label text=False), sizes are width × height.

```text
Building Blocks/XR/Navigation rail/Nav item 56×56 [row, padding 0 0 0 0, gap 10]
  container 56×56 [row, padding 0 0 0 0, gap 10]
    state-layer 56×56 [row, padding 16 16 16 16, gap 10]
      Icon 24×24 icon:stars
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `56` |
| root | height |  | `56` |
| root | layout.padding | Show label text | `0 2 4 2`: True<br>`0 0 0 0`: False |
| root | layout.gap | Show label text | `4`: True<br>`10`: False |
| container | width | Selected × State × Show label text | `56`: 15 combinations<br>`24`: False \| Enabled \| True |
| container | height | Show label text | `32`: True<br>`56`: False |
| container | layout.gap |  | `10` |
| container | shape |  | `full (100)` |
| container | fill | Selected | `md.sys.color.secondary-container`: True<br>`none`: False |
| container/state-layer | width | Selected × State × Show label text | `56`: 15 combinations<br>`24`: False \| Enabled \| True |
| container/state-layer | height | Show label text | `32`: True<br>`56`: False |
| container/state-layer | layout.padding | Selected × State × Show label text | `4 16 4 16`: 7 combinations<br>`16 16 16 16`: 8 combinations<br>`4 0 4 0`: False \| Enabled \| True |
| container/state-layer | layout.gap | Selected × Badge × Show label text | `0`: True \| Large \| True; True \| Small \| True; False \| Large \| True; False \| Large \| False; False \| Small \| True; False \| Small \| False<br>`10`: True \| Large \| False; True \| Small \| False; True \| None \| True; True \| None \| False; False \| None \| True; False \| None \| False |
| container/state-layer | fill | Selected × State | `md.sys.color.on-secondary-container@8%`: True \| Pressed; True \| Hovered<br>`md.sys.color.on-secondary-container@10%`: True \| Focused<br>`none`: True \| Enabled; False \| Enabled<br>`md.sys.color.on-surface-variant@8%`: False \| Pressed; False \| Hovered<br>`md.sys.color.on-surface-variant@10%`: False \| Focused |
| container/state-layer/Icon | width |  | `24` |
| container/state-layer/Icon | height |  | `24` |
| container/state-layer/Icon | icon.color | Selected | `md.sys.color.on-secondary-container`: True<br>`md.sys.color.on-surface-variant`: False |
| container/state-layer/Badges | width | Badge | `16`: Large<br>`6`: Small<br>`none`: None |
| container/state-layer/Badges | height | Badge | `16`: Large<br>`6`: Small<br>`none`: None |
| container/state-layer/Badges | layout.padding | Badge | `0 4 0 4`: Large<br>`2 2 2 2`: Small<br>`none`: None |
| container/state-layer/Badges | layout.gap | Badge | `0`: Large; Small<br>`none`: None |
| container/state-layer/Badges | minWidth | Badge | `16`: Large<br>`none`: Small; None |
| container/state-layer/Badges | maxWidth | Badge | `34`: Large<br>`none`: Small; None |
| container/state-layer/Badges | shape | Badge | `full (100)`: Large; Small<br>`none`: None |
| container/state-layer/Badges | fill | Badge | `md.sys.color.error`: Large; Small<br>`none`: None |
| container/state-layer/Ripple | width | State | `40`: Pressed<br>`none`: Focused; Hovered; Enabled |
| container/state-layer/Ripple | height | State | `24`: Pressed<br>`none`: Focused; Hovered; Enabled |
| container/state-layer/Ripple | fill | Selected × State | `md.sys.color.on-secondary-container@10%`: True \| Pressed<br>`none`: True \| Focused; True \| Hovered; True \| Enabled; False \| Focused; False \| Hovered; False \| Enabled<br>`md.sys.color.on-surface-variant@10%`: False \| Pressed |
| Label | fill | Selected × Show label text | `md.sys.color.on-surface`: True \| True<br>`none`: True \| False; False \| False<br>`md.sys.color.on-surface-variant`: False \| True |
| Label | typography | Selected × Show label text | `md.sys.typescale.label-medium-emphasized`: True \| True<br>`none`: True \| False; False \| False<br>`md.sys.typescale.label-medium`: False \| True |
| Focus indicator | width | State | `none`: Pressed; Hovered; Enabled<br>`50`: Focused |
| Focus indicator | height | State | `none`: Pressed; Hovered; Enabled<br>`50`: Focused |
| Focus indicator | shape | State | `none`: Pressed; Hovered; Enabled<br>`12`: Focused |
| Focus indicator | stroke | State | `none`: Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-xr-navigation-bar-nav-item"></a>

## Building Blocks/XR/Navigation bar/Nav item

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=57547-4010)

![Building Blocks/XR/Navigation bar/Nav item](renders/building-blocks-xr-navigation-bar-nav-item.png)

[Dark, redrawn](renders/building-blocks-xr-navigation-bar-nav-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Label text | text | Label |  |
| Show focus indicator | boolean | false |  |
| Selected | variant | False | False, True |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |
| Badge | variant | None | None, Small, Large |
| Show label text | variant | True | True |

### Anatomy

Default variant (Selected=False, State=Enabled, Badge=None, Show label text=True), sizes are width × height.

```text
Building Blocks/XR/Navigation bar/Nav item 64×80 [column, padding 12 0 16 0, gap 4]
  Icon container 64×32
    State-layer 64×32
      Icon 24×24 icon:stars
  Label 32×16 "Label"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `64` |
| root | height |  | `80` |
| root | layout.padding |  | `12 0 16 0` |
| root | layout.gap |  | `4` |
| Icon container | width |  | `64` |
| Icon container | height |  | `32` |
| Icon container | shape |  | `full (100)` |
| Icon container | fill | Selected | `none`: False<br>`md.sys.color.secondary-container`: True |
| Icon container/State-layer | width |  | `64` |
| Icon container/State-layer | height |  | `32` |
| Icon container/State-layer | shape | State | `none`: Enabled<br>`16`: Hovered; Focused; Pressed |
| Icon container/State-layer | fill | Selected × State | `none`: False \| Enabled; True \| Enabled<br>`md.sys.color.on-surface-variant@8%`: False \| Hovered; False \| Pressed<br>`md.sys.color.on-surface-variant@10%`: False \| Focused<br>`md.sys.color.on-secondary-container@8%`: True \| Hovered; True \| Pressed<br>`md.sys.color.on-secondary-container@10%`: True \| Focused |
| Icon container/State-layer/Icon | width |  | `24` |
| Icon container/State-layer/Icon | height |  | `24` |
| Icon container/State-layer/Icon | icon.color | Selected | `md.sys.color.on-surface-variant`: False<br>`md.sys.color.on-secondary-container`: True |
| Icon container/Badges | width | Badge | `none`: None<br>`16`: Large<br>`6`: Small |
| Icon container/Badges | height | Badge | `none`: None<br>`16`: Large<br>`6`: Small |
| Icon container/Badges | layout.padding | Badge | `none`: None<br>`0 4 0 4`: Large<br>`2 2 2 2`: Small |
| Icon container/Badges | layout.gap | Badge | `none`: None<br>`0`: Large; Small |
| Icon container/Badges | minWidth | Badge | `none`: None; Small<br>`16`: Large |
| Icon container/Badges | maxWidth | Badge | `none`: None; Small<br>`34`: Large |
| Icon container/Badges | shape | Badge | `none`: None<br>`full (100)`: Large; Small |
| Icon container/Badges | fill | Badge | `none`: None<br>`md.sys.color.error`: Large; Small |
| Icon container/State-layer/Ripple | width | State | `none`: Enabled; Hovered; Focused<br>`40`: Pressed |
| Icon container/State-layer/Ripple | height | State | `none`: Enabled; Hovered; Focused<br>`24`: Pressed |
| Icon container/State-layer/Ripple | fill | Selected × State | `none`: False \| Enabled; False \| Hovered; False \| Focused; True \| Enabled; True \| Hovered; True \| Focused<br>`md.sys.color.on-surface-variant@10%`: False \| Pressed<br>`md.sys.color.on-secondary-container@10%`: True \| Pressed |
| Label | fill | Selected | `md.sys.color.on-surface-variant`: False<br>`md.sys.color.on-surface`: True |
| Label | typography | Selected | `md.sys.typescale.label-medium`: False<br>`md.sys.typescale.label-medium-emphasized`: True |
| Focus indicator | width | State | `none`: Enabled; Hovered; Pressed<br>`58`: Focused |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed<br>`74`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed<br>`12`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-navigation-rail-vertical-nav-item"></a>

## Building Blocks/Navigation rail/Vertical nav item

Nav item building blocks

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58016-36306)

![Building Blocks/Navigation rail/Vertical nav item](renders/building-blocks-navigation-rail-vertical-nav-item.png)

[Dark, redrawn](renders/building-blocks-navigation-rail-vertical-nav-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon (selected) | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| Label text | text | Label |  |
| Icon | instance_swap | stars |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |
| Badge | variant | None | None, Small, Large |
| Selected | variant | False | False, True |
| Show label | variant | True | True, False |

### Anatomy

Default variant (State=Enabled, Badge=None, Selected=False, Show label=True), sizes are width × height.

```text
Building Blocks/Navigation rail/Vertical nav item 104×64 [column, padding 6 0 6 0, gap 4]
  Icon container 56×32 [row, padding 0 0 0 0, gap 0]
    State layer 56×32 [row, padding 4 0 4 0, gap 10]
      Icon 24×24 icon:stars_filled
      Icon 24×24 icon:stars
  Label text 104×16 "Label"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `104` |
| root | height |  | `64` |
| root | layout.padding | Show label | `6 0 6 0`: True<br>`4 0 4 0`: False |
| root | layout.gap |  | `4` |
| Icon container | width |  | `56` |
| Icon container | height | Show label | `32`: True<br>`56`: False |
| Icon container | shape | Show label | `16`: True<br>`28`: False |
| Icon container | fill | Selected | `md.sys.color.secondary-container`: True<br>`none`: False |
| Icon container/State layer | width |  | `56` |
| Icon container/State layer | height | Show label | `32`: True<br>`56`: False |
| Icon container/State layer | layout.padding | State × Badge × Selected × Show label | `4 20 4 20`: 22 combinations<br>`0 0 0 0`: 20 combinations<br>`4 0 4 0`: Enabled \| Large \| False \| True; Enabled \| Small \| False \| True; Enabled \| None \| False \| True; Enabled \| None \| False \| False; Enabled \| Small \| False \| False; Enabled \| Large \| False \| False |
| Icon container/State layer | layout.gap | Badge × Selected × Show label | `0`: 8 combinations<br>`10`: None \| False \| True; None \| False \| False; Small \| False \| False; Large \| False \| False |
| Icon container/State layer | fill | State × Selected | `md.sys.color.on-secondary-container@10%`: Pressed \| True; Focused \| True<br>`md.sys.color.on-secondary-container@8%`: Hovered \| True<br>`none`: Enabled \| True; Enabled \| False<br>`md.sys.color.on-surface@10%`: Pressed \| False; Focused \| False<br>`md.sys.color.on-surface@8%`: Hovered \| False |
| Icon container/State layer/Icon | width |  | `24` |
| Icon container/State layer/Icon | height |  | `24` |
| Icon container/State layer/Icon | opacity |  | `0` |
| Icon container/State layer/Icon | icon.color | Selected | `md.sys.color.on-surface-variant`: True<br>`md.sys.color.on-secondary-container`: False |
| Icon container/State layer/Icon#2 | width |  | `24` |
| Icon container/State layer/Icon#2 | height |  | `24` |
| Icon container/State layer/Icon#2 | icon.color | Selected | `md.sys.color.on-secondary-container`: True<br>`md.sys.color.on-surface-variant`: False |
| Icon container/State layer/Badges | width | Badge | `16`: Large<br>`6`: Small<br>`none`: None |
| Icon container/State layer/Badges | height | Badge | `16`: Large<br>`6`: Small<br>`none`: None |
| Icon container/State layer/Badges | layout.padding | Badge | `0 4 0 4`: Large<br>`2 2 2 2`: Small<br>`none`: None |
| Icon container/State layer/Badges | layout.gap | Badge | `0`: Large; Small<br>`none`: None |
| Icon container/State layer/Badges | minWidth | Badge | `16`: Large<br>`none`: Small; None |
| Icon container/State layer/Badges | maxWidth | Badge | `34`: Large<br>`none`: Small; None |
| Icon container/State layer/Badges | shape | Badge | `full (100)`: Large; Small<br>`none`: None |
| Icon container/State layer/Badges | fill | Badge | `md.sys.color.error`: Large; Small<br>`none`: None |
| Label text | fill | Badge × Selected × Show label | `md.sys.color.secondary`: Large \| True \| True; None \| True \| True<br>`md.sys.color.on-secondary-container`: Small \| True \| True<br>`md.sys.color.on-surface-variant`: Large \| False \| True; Small \| False \| True; None \| False \| True<br>`none`: None \| True \| False; Small \| True \| False; Large \| True \| False; None \| False \| False; Small \| False \| False; Large \| False \| False |
| Label text | typography | Show label | `md.sys.typescale.label-medium`: True<br>`none`: False |
| Focus indicator | width | State | `none`: Pressed; Hovered; Enabled<br>`98`: Focused |
| Focus indicator | height | State | `none`: Pressed; Hovered; Enabled<br>`58`: Focused |
| Focus indicator | shape | State | `none`: Pressed; Hovered; Enabled<br>`12`: Focused |
| Focus indicator | stroke | State | `none`: Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-navigation-rail-horizontal-nav-item"></a>

## Building Blocks/Navigation rail/Horizontal nav item

Nav item building block

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58016-36557)

![Building Blocks/Navigation rail/Horizontal nav item](renders/building-blocks-navigation-rail-horizontal-nav-item.png)

[Dark, redrawn](renders/building-blocks-navigation-rail-horizontal-nav-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show icon | boolean | true |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| Label text | text | Label |  |
| Icon | instance_swap | stars |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |
| Badge | variant | None | None, Small, Large |
| Selected | variant | False | True, False |

### Anatomy

Default variant (State=Enabled, Badge=None, Selected=False), sizes are width × height.

```text
Building Blocks/Navigation rail/Horizontal nav item 99×56 [row, padding 0 0 0 0, gap 12]
  State layer 99×56 [row, padding 16 16 16 16, gap 8]
    Icon 24×24 icon:stars_filled
    Icon 24×24 icon:stars
    Label text 35×20 "Label"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width | State × Badge × Selected | `99`: 15 combinations<br>`123`: 8 combinations<br>`101`: Pressed \| None \| True |
| root | height |  | `56` |
| root | layout.gap |  | `12` |
| root | shape |  | `full (100)` |
| root | fill | Selected | `none`: False<br>`md.sys.color.secondary-container`: True |
| State layer | width | State × Badge × Selected | `99`: 15 combinations<br>`123`: 8 combinations<br>`101`: Pressed \| None \| True |
| State layer | height |  | `56` |
| State layer | layout.padding |  | `16 16 16 16` |
| State layer | layout.gap |  | `8` |
| State layer | fill | State × Selected | `none`: Enabled \| False; Enabled \| True<br>`md.sys.color.on-surface@8%`: Hovered \| False<br>`md.sys.color.on-surface@10%`: Focused \| False; Pressed \| False<br>`md.sys.color.on-secondary-container@8%`: Hovered \| True<br>`md.sys.color.on-secondary-container@10%`: Focused \| True; Pressed \| True |
| State layer | shape | State | `none`: Enabled; Hovered; Pressed<br>`full (100)`: Focused |
| State layer/Icon | width |  | `24` |
| State layer/Icon | height |  | `24` |
| State layer/Icon | opacity |  | `0` |
| State layer/Icon | icon.color | Selected | `md.sys.color.on-secondary-container`: False<br>`md.sys.color.on-surface-variant`: True |
| State layer/Icon#2 | width |  | `24` |
| State layer/Icon#2 | height |  | `24` |
| State layer/Icon#2 | icon.color | Selected | `md.sys.color.on-surface-variant`: False<br>`md.sys.color.on-secondary-container`: True |
| State layer/Label text | fill | Selected | `md.sys.color.on-surface-variant`: False<br>`md.sys.color.on-secondary-container`: True |
| State layer/Label text | typography |  | `md.sys.typescale.label-large` |
| Focus indicator | width | State × Badge | `none`: 9 combinations<br>`103`: Focused \| None; Focused \| Small<br>`127`: Focused \| Large |
| Focus indicator | height | State | `none`: Enabled; Hovered; Pressed<br>`60`: Focused |
| Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed<br>`full (100)`: Focused |
| Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed<br>`3`: Focused |
| State layer/Badges | width | Badge | `none`: None<br>`6`: Small<br>`16`: Large |
| State layer/Badges | height | Badge | `none`: None<br>`6`: Small<br>`16`: Large |
| State layer/Badges | layout.padding | Badge | `none`: None<br>`2 2 2 2`: Small<br>`0 4 0 4`: Large |
| State layer/Badges | layout.gap | Badge | `none`: None<br>`0`: Small; Large |
| State layer/Badges | shape | Badge | `none`: None<br>`full (100)`: Small; Large |
| State layer/Badges | fill | Badge | `none`: None<br>`md.sys.color.error`: Small; Large |
| State layer/Badges | minWidth | Badge | `none`: None; Small<br>`16`: Large |
| State layer/Badges | maxWidth | Badge | `none`: None; Small<br>`34`: Large |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-navigation-bars-vertical-nav-item"></a>

## Building Blocks/Navigation bars/Vertical nav item

Segment building blocks

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58016-36961)

![Building Blocks/Navigation bars/Vertical nav item](renders/building-blocks-navigation-bars-vertical-nav-item.png)

[Dark, redrawn](renders/building-blocks-navigation-bars-vertical-nav-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show Label Text | boolean | true |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| Label text | text | Label |  |
| Icon | instance_swap | stars |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |
| Badge | variant | None | None, Small, Large |
| Selected | variant | False | False, True |

### Anatomy

Default variant (State=Enabled, Badge=None, Selected=False), sizes are width × height.

```text
Building Blocks/Navigation bars/Vertical nav item 104×64 [column, padding 6 0 6 0, gap 4]
  Icon container 56×32 [row, padding 0 0 0 0, gap 0]
    State layer 56×32 [row, padding 4 0 4 0, gap 10]
      Icon 24×24 icon:stars_filled
      Icon 24×24 icon:stars
  Label text 104×16 "Label"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `104` |
| root | height |  | `64` |
| root | layout.padding |  | `6 0 6 0` |
| root | layout.gap |  | `4` |
| Icon container | width |  | `56` |
| Icon container | height |  | `32` |
| Icon container | shape |  | `16` |
| Icon container | fill | Selected | `md.sys.color.secondary-container`: True<br>`none`: False |
| Icon container/State layer | width |  | `56` |
| Icon container/State layer | height |  | `32` |
| Icon container/State layer | layout.padding | State × Badge × Selected | `4 20 4 20`: 13 combinations<br>`0 0 0 0`: 8 combinations<br>`4 0 4 0`: Enabled \| Large \| False; Enabled \| Small \| False; Enabled \| None \| False |
| Icon container/State layer | layout.gap | Badge × Selected | `0`: Large \| True; Small \| True; Large \| False; Small \| False; None \| True<br>`10`: None \| False |
| Icon container/State layer | fill | State × Selected | `md.sys.color.on-secondary-container@10%`: Pressed \| True; Focused \| True<br>`md.sys.color.on-secondary-container@8%`: Hovered \| True<br>`none`: Enabled \| True; Enabled \| False<br>`md.sys.color.on-surface@10%`: Pressed \| False; Focused \| False<br>`md.sys.color.on-surface@8%`: Hovered \| False |
| Icon container/State layer/Icon | width |  | `24` |
| Icon container/State layer/Icon | height |  | `24` |
| Icon container/State layer/Icon | icon.color | Badge × Selected | `md.sys.color.on-secondary-container`: Large \| True; Small \| True; Large \| False; Small \| False; None \| False<br>`md.sys.color.on-surface-variant`: None \| True |
| Icon container/State layer/Icon | opacity | Badge × Selected | `none`: Large \| True; Small \| True<br>`0`: Large \| False; Small \| False; None \| True; None \| False |
| Icon container/State layer/Icon#2 | width |  | `24` |
| Icon container/State layer/Icon#2 | height |  | `24` |
| Icon container/State layer/Icon#2 | opacity | Badge × Selected | `0`: Large \| True; Small \| True<br>`none`: Large \| False; Small \| False; None \| True; None \| False |
| Icon container/State layer/Icon#2 | icon.color | Badge × Selected | `md.sys.color.on-surface-variant`: Large \| True; Small \| True; Large \| False; Small \| False; None \| False<br>`md.sys.color.on-secondary-container`: None \| True |
| Icon container/State layer/Badges | width | Badge | `16`: Large<br>`6`: Small<br>`none`: None |
| Icon container/State layer/Badges | height | Badge | `16`: Large<br>`6`: Small<br>`none`: None |
| Icon container/State layer/Badges | layout.padding | Badge | `0 4 0 4`: Large<br>`2 2 2 2`: Small<br>`none`: None |
| Icon container/State layer/Badges | layout.gap | Badge | `0`: Large; Small<br>`none`: None |
| Icon container/State layer/Badges | minWidth | Badge | `16`: Large<br>`none`: Small; None |
| Icon container/State layer/Badges | maxWidth | Badge | `34`: Large<br>`none`: Small; None |
| Icon container/State layer/Badges | shape | Badge | `full (100)`: Large; Small<br>`none`: None |
| Icon container/State layer/Badges | fill | Badge | `md.sys.color.error`: Large; Small<br>`none`: None |
| Label text | fill | Badge × Selected | `md.sys.color.on-secondary-container`: Large \| True<br>`md.sys.color.secondary`: Small \| True; None \| True<br>`md.sys.color.on-surface-variant`: Large \| False; Small \| False; None \| False |
| Label text | typography |  | `md.sys.typescale.label-medium` |
| Focus indicator | width | State | `none`: Pressed; Hovered; Enabled<br>`98`: Focused |
| Focus indicator | height | State | `none`: Pressed; Hovered; Enabled<br>`58`: Focused |
| Focus indicator | shape | State | `none`: Pressed; Hovered; Enabled<br>`12`: Focused |
| Focus indicator | stroke | State | `none`: Pressed; Hovered; Enabled<br>`md.sys.color.secondary`: Focused |
| Focus indicator | stroke.width | State | `none`: Pressed; Hovered; Enabled<br>`3`: Focused |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-navigation-bars-horizontal-nav-item"></a>

## Building Blocks/Navigation bars/Horizontal nav item

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58016-37099)

![Building Blocks/Navigation bars/Horizontal nav item](renders/building-blocks-navigation-bars-horizontal-nav-item.png)

[Dark, redrawn](renders/building-blocks-navigation-bars-horizontal-nav-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Icon | instance_swap | stars |  |
| Label text | text | Label |  |
| Show Label Text | boolean | true |  |
| Icon (selected) | instance_swap | stars_filled |  |
| Show focus indicator | boolean | false |  |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |
| Badge | variant | None | None, Small, Large |
| Selected | variant | False | False, True |

### Anatomy

Default variant (State=Enabled, Badge=None, Selected=False), sizes are width × height.

```text
Building Blocks/Navigation bars/Horizontal nav item 92×64 [column, padding 0 0 0 0, gap 4]
  Icon container 92×40 [column, padding 0 0 0 0, gap 0]
    State layer 92×40 [row, padding 8 16 8 16, gap 4]
      Icon 24×24 icon:stars_filled
      Icon 24×24 icon:stars
      Label text 32×16 "Label"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `92` |
| root | height |  | `64` |
| root | layout.gap |  | `4` |
| Icon container | width |  | `92` |
| Icon container | height |  | `40` |
| Icon container | shape |  | `20` |
| Icon container | fill | Selected | `md.sys.color.secondary-container`: True<br>`none`: False |
| Icon container/Focus indicator | width | State | `none`: Enabled; Hovered; Pressed<br>`96`: Focused |
| Icon container/Focus indicator | height | State | `none`: Enabled; Hovered; Pressed<br>`44`: Focused |
| Icon container/Focus indicator | shape | State | `none`: Enabled; Hovered; Pressed<br>`full (100)`: Focused |
| Icon container/Focus indicator | stroke | State | `none`: Enabled; Hovered; Pressed<br>`md.sys.color.secondary`: Focused |
| Icon container/Focus indicator | stroke.width | State | `none`: Enabled; Hovered; Pressed<br>`3`: Focused |
| Icon container/State layer | width |  | `92` |
| Icon container/State layer | height |  | `40` |
| Icon container/State layer | layout.padding |  | `8 16 8 16` |
| Icon container/State layer | layout.gap |  | `4` |
| Icon container/State layer | fill | State | `none`: Enabled<br>`md.sys.color.on-secondary-container@8%`: Hovered<br>`md.sys.color.on-secondary-container@10%`: Focused; Pressed |
| Icon container/State layer | shape | State | `none`: Enabled; Hovered; Pressed<br>`20`: Focused |
| Icon container/State layer/Icon | width |  | `24` |
| Icon container/State layer/Icon | height |  | `24` |
| Icon container/State layer/Icon | opacity |  | `0` |
| Icon container/State layer/Icon | icon.color | Selected | `md.sys.color.on-surface-variant`: True<br>`md.sys.color.on-secondary-container`: False |
| Icon container/State layer/Icon#2 | width |  | `24` |
| Icon container/State layer/Icon#2 | height |  | `24` |
| Icon container/State layer/Icon#2 | icon.color | Selected | `md.sys.color.on-secondary-container`: True<br>`md.sys.color.on-surface-variant`: False |
| Icon container/State layer/Label text | fill | Selected | `md.sys.color.on-secondary-container`: True<br>`md.sys.color.on-surface-variant`: False |
| Icon container/State layer/Label text | typography |  | `md.sys.typescale.label-medium` |
| Icon container/State layer/Badges | width | Badge | `none`: None<br>`6`: Small<br>`16`: Large |
| Icon container/State layer/Badges | height | Badge | `none`: None<br>`6`: Small<br>`16`: Large |
| Icon container/State layer/Badges | layout.padding | Badge | `none`: None<br>`2 2 2 2`: Small<br>`0 4 0 4`: Large |
| Icon container/State layer/Badges | layout.gap | Badge | `none`: None<br>`0`: Small; Large |
| Icon container/State layer/Badges | shape | Badge | `none`: None<br>`full (100)`: Small; Large |
| Icon container/State layer/Badges | fill | Badge | `none`: None<br>`md.sys.color.error`: Small; Large |
| Icon container/State layer/Badges | minWidth | Badge | `none`: None; Small<br>`16`: Large |
| Icon container/State layer/Badges | maxWidth | Badge | `none`: None; Small<br>`34`: Large |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| mouse leave | State: Pressed → Enabled | 200ms | cubic-bezier(0.2, 0, 0, 1) |

<a id="building-blocks-headline"></a>

## .Building Blocks / Headline

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=53033-28556)

![.Building Blocks / Headline](renders/building-blocks-headline.png)

[Dark, redrawn](renders/building-blocks-headline.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Title | text | Title |  |

### Anatomy

Default variant, sizes are width × height.

```text
.Building Blocks / Headline 616×56 [column, padding 8 8 8 16, gap 10]
  Title 592×20 "Title"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `616` |
| root | height |  | `56` |
| root | layout.padding |  | `8 8 8 16` |
| root | layout.gap |  | `10` |
| Title | fill |  | `md.sys.color.on-surface-variant` |
| Title | typography |  | `md.sys.typescale.title-small` |


<a id="building-blocks-section-header"></a>

## Building Blocks / Section header

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51593-5251)

![Building Blocks / Section header](renders/building-blocks-section-header.png)

[Dark, redrawn](renders/building-blocks-section-header.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Section Header | text | Section Header |  |

### Anatomy

Default variant, sizes are width × height.

```text
Building Blocks / Section header 616×56 [row, padding 18 16 18 16, gap 10]
  Left 98×20 [row, padding 0 0 0 0, gap 12]
    Label 98×20 "Section Header"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `616` |
| root | height |  | `56` |
| root | layout.padding |  | `18 16 18 16` |
| root | layout.gap |  | `10` |
| root | shape |  | `full (100)` |
| Left | layout.gap |  | `12` |
| Left/Label | fill |  | `md.sys.color.on-surface-variant` |
| Left/Label | typography |  | `md.sys.typescale.title-small` |


<a id="building-blocks-nav-item"></a>

## Building Blocks / Nav item

Navigation drawer building blocks

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=51593-5254)

![Building Blocks / Nav item](renders/building-blocks-nav-item.png)

[Dark, redrawn](renders/building-blocks-nav-item.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show badge label | boolean | true |  |
| Label text | text | Label |  |
| Badge label text | text | 100+ |  |
| Icon | instance_swap | stars |  |
| Selected | variant | False | True, False |
| State | variant | Enabled | Enabled, Hovered, Focused, Pressed |
| Show icon | variant | True | False, True |

### Anatomy

Default variant (Selected=False, State=Enabled, Show icon=True), sizes are width × height.

```text
Building Blocks / Nav item 274×56 [row, padding 0 0 0 0, gap 12]
  state-layer 274×56 [row, padding 16 24 16 16, gap 12]
    Icon 24×24 icon:stars
    Label 154×20 "Label"
    Badge label text 32×20 "100+"
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `274` |
| root | height |  | `56` |
| root | layout.gap |  | `12` |
| root | shape |  | `full (100)` |
| root | fill | Selected | `none`: False<br>`md.sys.color.secondary-container`: True |
| state-layer | width |  | `274` |
| state-layer | height |  | `56` |
| state-layer | layout.padding | Show icon | `16 24 16 16`: True<br>`16 24 16 24`: False |
| state-layer | layout.gap |  | `12` |
| state-layer | fill | Selected × State | `none`: False \| Enabled; True \| Enabled<br>`md.sys.color.on-surface@8%`: False \| Hovered<br>`md.sys.color.on-surface@10%`: False \| Focused; False \| Pressed<br>`md.sys.color.on-secondary-container@8%`: True \| Hovered<br>`md.sys.color.on-secondary-container@10%`: True \| Focused; True \| Pressed |
| state-layer/Icon | width | Show icon | `24`: True<br>`none`: False |
| state-layer/Icon | height | Show icon | `24`: True<br>`none`: False |
| state-layer/Icon | icon.color | Selected × Show icon | `md.sys.color.on-surface-variant`: False \| True<br>`md.sys.color.on-secondary-container`: True \| True<br>`none`: False \| False; True \| False |
| state-layer/Label | fill | Selected | `md.sys.color.on-surface-variant`: False<br>`md.sys.color.on-secondary-container`: True |
| state-layer/Label | typography | Selected | `md.sys.typescale.label-large`: False<br>`md.sys.typescale.label-large-emphasized`: True |
| state-layer/Badge label text | fill | Selected | `md.sys.color.on-surface-variant`: False<br>`md.sys.color.on-secondary-container`: True |
| state-layer/Badge label text | typography | Selected | `md.sys.typescale.label-large`: False<br>`md.sys.typescale.label-large-emphasized`: True |

### Motion

| Trigger | Change | Duration | Easing |
|---|---|---|---|
| on hover | State: Enabled → Hovered | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Enabled → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |
| on press | State: Hovered → Pressed | 200ms | cubic-bezier(0.2, 0, 0, 1) |

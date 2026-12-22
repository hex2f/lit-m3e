# Dialogs

Figma page: [Dialogs](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=55141-14176) · 4 components · 10 variants

| Component | Status | Variants | Spec | Tokens |
|---|---|---|---|---|
| [Basic dialog](#basic-dialog) | current | 2 | [spec](specs/basic-dialog.spec.json) | [tokens](tokens/basic-dialog.tokens.json) |
| [List dialog](#list-dialog) | current | 2 | [spec](specs/list-dialog.spec.json) | [tokens](tokens/list-dialog.tokens.json) |
| [Scrollable list dialog](#scrollable-list-dialog) | current | 2 | [spec](specs/scrollable-list-dialog.spec.json) | [tokens](tokens/scrollable-list-dialog.tokens.json) |
| [XR/XR Dialog](#xr-xr-dialog) | current | 4 | [spec](specs/xr-xr-dialog.spec.json) | [tokens](tokens/xr-xr-dialog.tokens.json) |

<a id="basic-dialog"></a>

## Basic dialog

A Dialog is a modal window that appears in front of app content to provide critical information or ask for a decision. They disable all app functionality when they appear, and remain on screen until a required action has been taken.

Being purposefully interruptive they should be used sparingly. To provide options without interrupting a user’s experience use a Menu.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=50723-10929) · [Guidelines](http://m3.material.io/components/dialogs/overview)

![Basic dialog](renders/basic-dialog.png)

[Dark, redrawn](renders/basic-dialog.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Show divider | boolean | false |  |
| Title | text | Basic dialog title |  |
| Supporting text | text | A dialog is a type of modal window that appears in front of app content to provide critical information, or prompt for a decision to be made. |  |
| Content | slot |  |  |
| Icon | variant | False | True, False |

### Anatomy

Default variant (Icon=False), sizes are width × height.

```text
Basic dialog 312×240 [column, padding 0 0 0 0, gap 0]
  Content 312×152 [column, padding 0 0 0 0, gap 0]
    Title & Description  312×152 [column, padding 24 24 0 24, gap 16]
      Headline 264×32 "Basic dialog title"
      Supporting text 264×80 "A dialog is a type of modal window that "
  Divider 312×17 [column, padding 16 0 0 0, gap 10] (hidden)
    Horizontal/Full-width 312×1 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0] (hidden)
  Actions 312×88 [row, padding 20 24 20 8, gap 8]
    Secondary button 85×48 → Button - text [row, padding 0 0 0 0, gap 0]
    Primary button 85×48 → Button - text [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `312` |
| root | height | Icon | `240`: False<br>`280`: True |
| root | minWidth |  | `280` |
| root | maxWidth |  | `560` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface-container-high` |
| Content | height | Icon | `152`: False<br>`192`: True |
| Content | layout.padding | Icon | `0 0 0 0`: False<br>`24 24 0 24`: True |
| Content | layout.gap | Icon | `0`: False<br>`16`: True |
| Content/Icon | width | Icon | `none`: False<br>`24`: True |
| Content/Icon | height | Icon | `none`: False<br>`24`: True |
| Content/Icon | icon.color | Icon | `none`: False<br>`md.sys.color.secondary`: True |
| Content/Headline | fill | Icon | `none`: False<br>`md.sys.color.on-surface`: True |
| Content/Headline | typography | Icon | `none`: False<br>`md.sys.typescale.headline-small`: True |
| Content/Supporting text | fill | Icon | `none`: False<br>`md.sys.color.on-surface-variant`: True |
| Content/Supporting text | typography | Icon | `none`: False<br>`md.sys.typescale.body-medium`: True |
| Content/Title & Description | width | Icon | `312`: False<br>`none`: True |
| Content/Title & Description | height | Icon | `152`: False<br>`none`: True |
| Content/Title & Description | layout.padding | Icon | `24 24 0 24`: False<br>`none`: True |
| Content/Title & Description | layout.gap | Icon | `16`: False<br>`none`: True |
| Content/Title & Description/Headline | fill | Icon | `md.sys.color.on-surface`: False<br>`none`: True |
| Content/Title & Description/Headline | typography | Icon | `md.sys.typescale.headline-small`: False<br>`none`: True |
| Content/Title & Description/Supporting text | fill | Icon | `md.sys.color.on-surface-variant`: False<br>`none`: True |
| Content/Title & Description/Supporting text | typography | Icon | `md.sys.typescale.body-medium`: False<br>`none`: True |
| Divider | width |  | `312` |
| Divider | height |  | `17` |
| Divider | layout.padding |  | `16 0 0 0` |
| Divider | layout.gap |  | `10` |
| Actions | layout.padding |  | `20 24 20 8` |
| Actions | layout.gap |  | `8` |


<a id="list-dialog"></a>

## List dialog

A Dialog is a modal window that appears in front of app content to provide critical information or ask for a decision. They disable all app functionality when they appear, and remain on screen until a required action has been taken.

Being purposefully interruptive they should be used sparingly. To provide options without interrupting a user’s experience use a Menu.

🛠 Additional options 
List item - can be edited by selecting an individual list item and  selecting states, leading icons, trailing icons, and dividers from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52112-28937) · [Guidelines](http://m3.material.io/components/dialogs/overview)

![List dialog](renders/list-dialog.png)

[Dark, redrawn](renders/list-dialog.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Title | text | Dialog title |  |
| Supporting text | text | A dialog is a type of modal window that appears in front of app content to provide critical information, or prompt for a decision to be made.  |  |
| Content | slot |  |  |
| Icon | variant | False | False, True |

### Anatomy

Default variant (Icon=False), sizes are width × height.

```text
List dialog 312×434 [column, padding 0 0 0 0, gap 0]
  Content 312×346 [column, padding 0 0 0 0, gap 0]
    Title & Description  312×176 [column, padding 24 24 24 24, gap 16]
      Headline 264×32 "Dialog title"
      Supporting text 264×80 "A dialog is a type of modal window that "
    List (baseline) 312×170 → List (baseline) [column, padding 0 0 0 0, gap 0]
  Actions 312×88 [row, padding 20 24 20 16, gap 8]
    Secondary button 85×48 → Button - text [row, padding 0 0 0 0, gap 0]
    Primary button 85×48 → Button - text [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `312` |
| root | height | Icon | `434`: False<br>`474`: True |
| root | minWidth |  | `280` |
| root | maxWidth |  | `560` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface-container-high` |
| Content | height | Icon | `346`: False<br>`386`: True |
| Content/Title & Description | height | Icon | `176`: False<br>`216`: True |
| Content/Title & Description | layout.padding |  | `24 24 24 24` |
| Content/Title & Description | layout.gap |  | `16` |
| Content/Title & Description/Icon | width | Icon | `none`: False<br>`24`: True |
| Content/Title & Description/Icon | height | Icon | `none`: False<br>`24`: True |
| Content/Title & Description/Icon | icon.color | Icon | `none`: False<br>`md.sys.color.secondary`: True |
| Content/Title & Description/Headline | fill |  | `md.sys.color.on-surface` |
| Content/Title & Description/Headline | typography |  | `md.sys.typescale.headline-small` |
| Content/Title & Description/Supporting text | fill |  | `md.sys.color.on-surface-variant` |
| Content/Title & Description/Supporting text | typography |  | `md.sys.typescale.body-medium` |
| Actions | layout.padding |  | `20 24 20 16` |
| Actions | layout.gap |  | `8` |


<a id="scrollable-list-dialog"></a>

## Scrollable list dialog

A Dialog is a modal window that appears in front of app content to provide critical information or ask for a decision. They disable all app functionality when they appear, and remain on screen until a required action has been taken.

Most dialog content should avoid scrolling. Even when scrolling is required, the dialog title is pinned at the top, with buttons pinned at the bottom. Dialogs don’t scroll with elements outside of the dialog, such as the background.

Being purposefully interruptive they should be used sparingly. To provide options without interrupting a user’s experience use a Menu.

🛠 Additional options 
List item - can be edited by selecting an individual list item and  selecting states, leading icons, trailing icons, and dividers from the variant properties.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=52112-29186) · [Guidelines](http://m3.material.io/components/dialogs/overview)

![Scrollable list dialog](renders/scrollable-list-dialog.png)

[Dark, redrawn](renders/scrollable-list-dialog.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Title | text | Dialog title |  |
| Supporting text | text | A dialog is a type of modal window that appears in front of app content to provide critical information, or ask for a decision. |  |
| Content | slot |  |  |
| Icon | variant | False | False, True |

### Anatomy

Default variant (Icon=False), sizes are width × height.

```text
Scrollable list dialog 312×434 [column, padding 0 0 0 0, gap 0]
  Content 312×346 [column, padding 0 0 0 0, gap 0]
    text content 312×176 [column, padding 24 24 24 24, gap 16]
      headline 264×32 "Dialog title"
      supporting-text 264×80 "A dialog is a type of modal window that "
    List container 312×170
      List (baseline) 312×683 → List (baseline) [column, padding 0 0 0 0, gap 0]
  Actions 312×88 [row, padding 20 24 20 16, gap 8]
    Secondary button 85×48 → Button - text [row, padding 0 0 0 0, gap 0]
    Primary button 85×48 → Button - text [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `312` |
| root | height | Icon | `434`: False<br>`474`: True |
| root | minWidth |  | `280` |
| root | maxWidth |  | `560` |
| root | shape |  | `28` |
| root | fill |  | `md.sys.color.surface-container-high` |
| Content | height | Icon | `346`: False<br>`386`: True |
| Content/text content | height | Icon | `176`: False<br>`216`: True |
| Content/text content | layout.padding |  | `24 24 24 24` |
| Content/text content | layout.gap |  | `16` |
| Content/text content/Icon | width | Icon | `none`: False<br>`24`: True |
| Content/text content/Icon | height | Icon | `none`: False<br>`24`: True |
| Content/text content/Icon | icon.color | Icon | `none`: False<br>`md.sys.color.secondary`: True |
| Content/text content/headline | fill |  | `md.sys.color.on-surface` |
| Content/text content/headline | typography |  | `md.sys.typescale.headline-small` |
| Content/text content/supporting-text | fill |  | `md.sys.color.on-surface-variant` |
| Content/text content/supporting-text | typography |  | `md.sys.typescale.body-medium` |
| Content/List container | width |  | `312` |
| Content/List container | height |  | `170` |
| Content/List container/List (baseline) | height | Icon | `683`: False<br>`682`: True |
| Actions | layout.padding |  | `20 24 20 16` |
| Actions | layout.gap |  | `8` |


<a id="xr-xr-dialog"></a>

## XR/XR Dialog

This version of the component has been adapted for XR.


A Dialog is a modal window that appears in front of app content to provide critical information or ask for a decision. They disable all app functionality when they appear, and remain on screen until a required action has been taken.

Being purposefully interruptive they should be used sparingly. To provide options without interrupting a user’s experience use a Menu.

[Figma](https://www.figma.com/design/qsVIyYi9XqexLZrm0JcGEG/?node-id=58108-87558) · [Guidelines](http://m3.material.io/components/dialogs/xr)

![XR/XR Dialog](renders/xr-xr-dialog.png)

[Dark, redrawn](renders/xr-xr-dialog.dark.png)

### Properties

| Property | Type | Default | Options |
|---|---|---|---|
| Headline text | text | Basic dialog title |  |
| Supporting text | text | A dialog is a type of modal window that appears in front of app content to provide critical information, or prompt for a decision to be made.  |  |
| Icon | instance_swap | mobile_check |  |
| Show secondary action | boolean | true |  |
| Show divider | boolean | false |  |
| Content | slot |  |  |
| Elevation | variant | Surface container high | Surface container high, Surface container highest |
| Show icon | variant | True | True, False |

### Anatomy

Default variant (Elevation=Surface container high, Show icon=True), sizes are width × height.

```text
XR/XR Dialog 312×280 [column, padding 0 0 0 0, gap 0]
  Content 312×192 [column, padding 24 24 0 24, gap 16]
    Icon 24×24 icon:mobile_check
    headline 264×32 "Basic dialog title"
    supporting text 264×80 "A dialog is a type of modal window that "
  Actions 312×88 [column, padding 0 0 0 0, gap 0]
    Divider 312×1 → Horizontal/Full-width [column, padding 0 0 0 0, gap 0] (hidden)
    Actions 210×88 [row, padding 24 24 24 8, gap 8]
      Secondary button 85×40 → Button - text [row, padding 0 0 0 0, gap 0]
      Primary button 85×40 → Button - text [row, padding 0 0 0 0, gap 0]
```

### Design tokens

| Part | Property | Varies by | Value |
|---|---|---|---|
| root | width |  | `312` |
| root | height | Show icon | `280`: True<br>`240`: False |
| root | minWidth |  | `280` |
| root | maxWidth |  | `560` |
| root | shape |  | `28` |
| root | fill | Elevation | `md.sys.color.surface-container-high`: Surface container high<br>`md.sys.color.surface-container-highest`: Surface container highest |
| Content | height | Show icon | `192`: True<br>`152`: False |
| Content | layout.padding |  | `24 24 0 24` |
| Content | layout.gap |  | `16` |
| Content/Icon | width | Show icon | `24`: True<br>`none`: False |
| Content/Icon | height | Show icon | `24`: True<br>`none`: False |
| Content/Icon | icon.color | Show icon | `md.sys.color.secondary`: True<br>`none`: False |
| Content/headline | fill |  | `md.sys.color.on-surface` |
| Content/headline | typography |  | `md.sys.typescale.headline-small` |
| Content/supporting text | fill |  | `md.sys.color.on-surface-variant` |
| Content/supporting text | typography |  | `md.sys.typescale.body-medium` |
| Actions/Divider | width |  | `312` |
| Actions/Divider | height |  | `1` |
| Actions/Actions | layout.padding |  | `24 24 24 8` |
| Actions/Actions | layout.gap |  | `8` |


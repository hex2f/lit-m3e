# All buttons

Chooser: which button component to use for an action. Decide on the emphasis first, then the component.

Sources: [All buttons](https://m3.material.io/components/all-buttons)

## Choose by emphasis

| Emphasis | Component | Pick it for | Example actions |
| --- | --- | --- | --- |
| High | [Extended FAB](extended-fab.md), [FAB](floating-action-button.md), [FAB menu](fab-menu.md) | The primary action of a page. Strongest visual weight of all buttons. Extended FAB suits large screens; FAB menu offers several options. | Create, Compose, New thread, New file |
| High | [Button, filled](buttons.md) | Final or unblocking action in a flow. Most prominent after the FAB. | Save, Confirm, Done |
| High | [Split button](split-button.md) | A key action that has several related options in a menu. | Send, Add, Create |
| High | [Standard button group](button-groups.md) | Several key actions side by side. | Back, Pause, Next |
| Medium | [Button, tonal](buttons.md) | Final, unblocking or supporting action that should be quieter than filled. | Save, Confirm, Done |
| Medium | [Button, elevated](buttons.md) | Only when the button needs separation from a patterned background. | Reply, View all, Add to cart, Take out of trash |
| Medium | [Button, outlined](buttons.md) | Needs attention but is not the primary action; also for backing out of a flow. | Reply, View all, Add to cart, Take out of trash |
| Low | [Connected button group](button-groups.md) | Several related options that change what the page shows. | Walk, Bike, Drive |
| Low | [Button, text](buttons.md) | Action that is not essential to the journey. | Learn more, View all, Change account, Turn on |
| Low | [Icon button](icon-buttons.md) | Compact, optional, supplementary action. | Add to Favorites, Print, Bookmark, Star |

The ten button types: button, toggle button, icon button, toggle icon button, split button, standard button group, connected button group, FAB, extended FAB, FAB menu.

## Hierarchy on a screen

- Give each screen one high-emphasis button for its primary action.
- Other buttons may appear beside it; lower their emphasis with a different colour style.
- Emphasis sets a button's appearance, typography and placement together.
- A typical content screen: extended FAB for the top action, filled button for a high-emphasis action, text button for a low one.

## Pairing

| Lower action (leading side) | Higher action (trailing side) |
| --- | --- |
| Text | Filled |
| Outlined | Filled |
| Text | Outlined |

The order is the one shown in the left-to-right example images.

- One important action alone: a single filled button.
- Put buttons side by side when there is room. Do not stack one below the other.

## Look at

- [Hierarchy levels](../full/media/components-all-buttons/mwl8437d-2.png): high, medium and low emphasis compared.
- [News feed](../full/media/components-all-buttons/m4k8798m-3.png): three emphasis levels on one screen.

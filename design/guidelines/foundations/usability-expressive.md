# Usability and M3 Expressive

How to use Expressive design (size, shape, colour, type, motion, containment) to make the main action obvious instead of just decorating.

Sources: [Usability overview](https://m3.material.io/foundations/usability/overview) · [Applying M3 Expressive](https://m3.material.io/foundations/usability/applying-m3-expressive)

## Goals to check against

- Efficiency: tasks are quick to finish.
- Errors: few happen, and they are easy to fix.
- Learnability: works the first time.
- Memorability: still clear after a break.
- Satisfaction.

Usability is for everyone; [accessibility](accessibility.md) makes sure that people with disabilities and assistive technology can use the product. You need both.

## Order of work

1. List the primary, secondary and tertiary goals of the product. Primary: needed for the core task. Secondary and tertiary: status, settings, statistics.
2. Give each page one primary task.
3. Build the hierarchy with colour, size, spacing, placement and containment.
4. Only then add emphasis for progress or success: illustration, scale, shapes, shape morph.
5. Test with varied users and repeat.

Use a few tactics at a time. Many at once distract.

## Tactics

| Tactic | How |
| --- | --- |
| Colour | Primary roles for the main action, secondary for selected settings and supporting data. Contrasting hues separate better than similar ones |
| Containment | Group related items in subtle containers; split long content with space and headings |
| Size | Make the main action the largest element |
| Placement | Main action near the bottom on phones, last in the vertical flow |
| Spacing | Generous space around the main action; even gaps between peers |
| Typography | Largest, clearest text for the primary action or value. One style per kind of information |
| Shape | The library has 35 shapes. Use them to mask images, fill empty space, mark an achievement or signal interaction |
| Shape morph | Any shape can morph into any other. Use it for selected, tap, swipe, scroll, release, long press, and actions in progress |
| Motion | Only for key moments. Use the spring motion tokens |

## Strength per type of screen

The site shows this with "Aura", a concept breathing app.

| Screen | Goal | Emphasis | Components |
| --- | --- | --- | --- |
| Start | Primary | Extra-large primary [button](../components/buttons.md) near the bottom. Settings in subtle containers with secondary colour. Daily message on top, medium text, least emphasis | [Button group](../components/button-groups.md), [switch](../components/switch.md), [navigation bar](../components/navigation-bar.md) |
| Session | Hero moment | One large shape that grows and shrinks ("flower" and "sunny"), in a contrasting colour. Very large countdown, much smaller instruction. Navigation bar hidden. Pause and stop are plain, at the bottom | Large buttons in a button group, emphasized type |
| Result | Secondary | Fewer tactics: equal shapes per metric, large key numbers, medium button that is weaker than the start button | Shape library, emphasized type |
| Progress | Tertiary | Subtle: `primary` for key numbers, `secondary` for progress and completed days, equal vertical gaps | [App bar](../components/app-bars.md), [progress indicator](../components/progress-indicators.md), medium button |

In Google's research, people found key elements up to four times faster in Expressive designs than in the others tested.

## Do and don't

**Do**
- Leave one clear focal point per screen: people see where to start.
- Give actions and data different colour roles: people see what can be pressed.
- Use the same shape and size for values that people compare, evenly spaced.
- Keep text steady while a hero shape moves, so that the eye follows one thing.

**Don't**
- Make every element large: they compete and the hierarchy disappears.
- Use `primary` for buttons, switches and calendar marks together: nothing stands out.
- Overlap shapes of different form around data: it reads as clutter.
- Animate type width, large arrows and the hero shape at the same time.
- Leave settings ungrouped and in different styles.

## Look at

- [Start screen in order of emphasis](../full/media/foundations-usability/mejir1iw-visual-hierarchy-1.png)
- [Before: one colour role for everything](../full/media/foundations-usability/mejjaaz6-before-primary-secondary-roles.png) and [after](../full/media/foundations-usability/mejjb7xf-after-primary-secondary-roles.png)
- [Before: competing sizes](../full/media/foundations-usability/mejj6t5h-home-caution-uglyfied-deux.png) and [after](../full/media/foundations-usability/mejj8ce1-frame-2147228808.png)
- [Session motion (video)](../full/media/foundations-usability/mhjh7by4-gm3-usability-aura-app-hold-included-ia-v02.mp4): the shape grows on inhale and shrinks on exhale

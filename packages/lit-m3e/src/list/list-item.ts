import { html, isServer, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ControlElement } from '../core/control.js';
import { define, flag, option } from '../core/element.js';
import { deepActiveElement, holds } from '../core/focus.js';
import { dragHandleIcon, keyboardArrowDownIcon } from '../core/icons.js';
import { isInteractive, whenDefined } from '../core/interactive.js';
import { animateLayout } from '../core/layout.js';
import { animate, beginTransition, isMoving, stopMotion, transition } from '../core/motion.js';
import { PressController } from '../core/press.js';
import { SlotController } from '../core/slots.js';
import { fill, strings } from '../core/strings.js';
import surfaceStyles from '../core/surface.css';
import type { ListSelection, M3eList } from './list.js';
import type { M3eListItemAction } from './list-item-action.js';
import styles from './list-item.css';
import { SwipeController } from './swipe.js';

/** Size of a picture in the leading slot. `none` keeps the size it has. */
export type ListItemMedia = 'none' | 'image' | 'video' | 'large-video';

/** What the list around an item tells it. @internal */
export interface ListContext {
  list: M3eList;
  selection: ListSelection;
  /** The list has items inside of items, and a selection. */
  tree: boolean;
  /** Where the drag handle is, if there is one. */
  handle: 'start' | 'end' | null;
}

/** What a click on the item itself does. */
type Mode = 'none' | 'button' | 'link' | 'option' | 'expand';

const CONTROL = 'm3e-checkbox, m3e-radio, m3e-switch, input[type="checkbox"], input[type="radio"]';
const INTERACTIVE = 'a[href], button, input, select, textarea, summary, [tabindex]';
const TEXT_FIELD =
  'textarea, select, input:not([type="checkbox"], [type="radio"], [type="button"])';

/** The name of an item in a tree. It would have the items inside in it otherwise. */
const NAME = 'content trailing-text';

const stop = (event: Event) => event.stopPropagation();

/**
 * From three lines of text on, or from this height, everything is aligned to the top. In pixels, for
 * the default size of text.
 */
const THREE_LINES = 60;
const TALL = 88;

/** One observer for all items is much cheaper than one per item. */
let sizes: ResizeObserver | undefined;
const itemOf = (part: Element) => (part.getRootNode() as ShadowRoot).host as M3eListItem;
const observer = () =>
  (sizes ??= new ResizeObserver((entries) => {
    const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    for (const { target } of entries) itemOf(target)?.measure(scale);
  }));

/**
 * One item of an `m3e-list`: a label, with optional text, icons, pictures and controls around it.
 * The number of lines and the alignment follow from the content.
 *
 * ```html
 * <m3e-list-item interactive supporting-text="Online">
 *   <m3e-avatar slot="leading" name="Ada"></m3e-avatar>
 *   Ada
 * </m3e-list-item>
 * ```
 *
 * It can do one of these:
 *
 * - nothing: it only shows its content.
 * - one action over the whole item, with `interactive` or `href`. Listen for `click`.
 * - several actions: the same, with buttons in the `trailing` slot. The action of the item then
 *   ends before them. A click on one of the buttons bubbles through the item, as always in HTML:
 *   listen on the button, and call `stopPropagation()` if the item has a listener, too.
 * - be selected, in a list with `selection`. A checkbox, radio button or switch in a slot then
 *   shows the state of the item, and takes no focus and no clicks of its own.
 *
 * Items in the `items` slot are shown when it is `open`. Buttons in the `swipe-actions` slot show
 * when people swipe the item to the side. Offer them in another way, too, such as in a menu.
 *
 * @slot - Label. Keep it short.
 * @slot leading - Icon, `m3e-avatar`, image, video or control at the start.
 * @slot overline - Line above the label, if it needs more than text.
 * @slot supporting-text - Text below the label, if it needs more than text.
 * @slot trailing-text - Short facts at the end, such as a count or a date.
 * @slot trailing - Icon, icon buttons or a control at the end. Small narrow icon buttons fit best.
 * @slot items - `m3e-list-item` elements inside of this one.
 * @slot swipe-actions - `m3e-list-item-action` elements. The last one is the main action, which a
 * full swipe runs.
 *
 * @fires input - The user has changed `selected`. Cannot be cancelled.
 * @fires change - The user has changed `selected`. Cancel it to keep the previous state.
 * @fires toggle - The user has opened or closed the items inside. Cancel it to keep them as they
 * were.
 * @fires reveal - The user has swiped the actions into view, or away.
 *
 * @csspart container - The visible item.
 * @csspart action - The part that people can click.
 *
 * @cssprop --m3e-list-item-container-color - Colour of the item while it is not selected.
 * @cssprop --m3e-list-item-label-lines - Lines of the label before it is cut off. Default: no limit.
 * @cssprop --m3e-list-item-supporting-text-lines - The same for the supporting text. Default: 3.
 *
 * @see https://m3.material.io/components/lists/overview
 */
@define('m3e-list-item')
export class M3eListItem extends ControlElement {
  static override styles: CSSResultGroup = [surfaceStyles, styles];

  /** Makes the item a button. Listen for `click`. */
  @property(flag) interactive = false;

  /** Turns the item into a link to this URL. */
  @property() href?: string;
  /** Where to open the link. */
  @property() target?: string;
  /** Relationship of the linked URL. */
  @property() rel?: string;
  /** Download the linked URL, optionally under this name. */
  @property() download?: string;

  /** Whether the item is selected. */
  @property(flag) selected = false;

  /** Something to know the item by in an event listener. */
  @property() value = '';

  /** Line above the label. */
  @property() overline = '';
  /** Text below the label. */
  @property({ attribute: 'supporting-text' }) supportingText = '';
  /** Short facts at the end, such as a count or a date. */
  @property({ attribute: 'trailing-text' }) trailingText = '';

  /**
   * Size of what is in the leading slot: `image` is 56 × 56px, `video` 100 × 56px and `large-video`
   * 114 × 64px. An `img` or `picture` is an image and a `video` a video without it.
   */
  @property(option) media: ListItemMedia = 'none';

  /** Whether the items inside of this one are shown. */
  @property(flag) open = false;

  /** Whether the swipe actions are shown. */
  @property(flag) revealed = false;

  /** @internal Set by the list. */
  @property({ attribute: false }) context?: ListContext;

  /** @internal */
  @query('.container') readonly container!: HTMLElement;
  @query('.action') private readonly action!: HTMLElement;
  @query('.content') private readonly content!: HTMLElement;
  @query('.nested') private readonly nested!: HTMLElement;
  @query('.expander') private readonly expander!: HTMLElement | null;
  /** @internal */
  @query('.swipe') readonly swipeBox!: HTMLElement;
  /** @internal */
  @query('.handle') readonly handle!: HTMLElement | null;

  readonly #slots = new SlotController(this);

  /** @internal */
  readonly press = new PressController(this, {
    surface: () => this.surface,
    isDisabled: () => this.isDisabled || this.#mode === 'none',
    onChange: (pressed) => this.morph('pressed', pressed),
    ignore: (event) => !this.#hitsAction(event),
  });

  /** Ripple of the button that shows the items inside, where the item has another action. */
  #expanderPress?: PressController;
  #swipe?: SwipeController;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('click', this.#click);
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('keyup', this.#keyup);
    this.addEventListener('focusin', this.#focus);
    this.addEventListener('focusout', this.#focus);
  }

  // What it is ------------------------------------------------------------------------------------

  /** The text of the label, without anything around it. */
  get label(): string {
    let text = '';
    for (const node of this.childNodes) {
      if (node.nodeType === Node.TEXT_NODE || (node instanceof Element && !node.slot)) {
        text += node.textContent;
      }
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  /** The items directly inside of this one. */
  get items(): M3eListItem[] {
    return this.#slots.elements('items').filter((item) => item instanceof M3eListItem);
  }

  get #expandable() {
    return this.#slots.has('items');
  }

  /** The item has an action of its own besides showing the items inside. */
  get #ownAction() {
    return this.interactive || this.href !== undefined;
  }

  get #mode(): Mode {
    const selection = (this.context?.selection ?? 'none') !== 'none';
    if (this.#expandable && (selection || !this.#ownAction)) return 'expand';
    if (selection) return 'option';
    if (this.href !== undefined) return 'link';
    return this.interactive ? 'button' : 'none';
  }

  /** The list has a selection, so the item is an option and no container for buttons. */
  get #selects() {
    return (this.context?.selection ?? 'none') !== 'none';
  }

  /** Other actions follow the one of the item, so that it does not cover the whole item. */
  get #multi() {
    if (this.#selects) return false;
    const mode = this.#mode;
    if (mode === 'none') return false;
    return (
      (this.#expandable && mode !== 'expand') ||
      this.#slots.elements('trailing').some(isInteractive)
    );
  }

  /** The element that shows hover, focus and press. */
  protected get surface(): HTMLElement | null {
    return this.#multi ? this.action : this.container;
  }

  /** The element that takes the focus for the item itself. @internal */
  get primary(): HTMLElement | null {
    if (this.isDisabled || this.#mode === 'none') return null;
    return this.#mode === 'option' ? this : this.action;
  }

  /** Everything in the item that takes the focus, in order, without the items inside. @internal */
  get focusTargets(): HTMLElement[] {
    const targets: (HTMLElement | null)[] = [];
    const handle = this.#selects ? null : this.handle;
    if (this.context?.handle === 'start') targets.push(handle);
    targets.push(this.primary);
    if (!this.#selects) {
      const collect = (element: HTMLElement) => {
        if (element.matches(':disabled, [hidden]')) return;
        if (element.matches(INTERACTIVE) || 'disabled' in element) {
          // Arrow keys belong to the text in a text field. It is a tab stop of its own.
          if (!element.matches(TEXT_FIELD)) targets.push(element);
        } else for (const child of element.children) collect(child as HTMLElement);
      };
      this.#slots.elements('trailing').forEach(collect);
      if (this.expander?.localName === 'button') targets.push(this.expander);
    }
    if (this.context?.handle === 'end') targets.push(handle);
    if (this.revealed) targets.push(...this.swipeActions);
    return targets.filter((target) => target !== null);
  }

  /** @internal */
  get swipeActions(): M3eListItemAction[] {
    return this.#slots.elements<M3eListItemAction>('swipe-actions');
  }

  override focus(options?: FocusOptions) {
    const { primary } = this;
    if (primary && primary !== this) primary.focus(options);
    else super.focus(options);
  }

  override click() {
    const { primary } = this;
    if (primary && primary !== this) primary.click();
    else super.click();
  }

  // Appearance ------------------------------------------------------------------------------------

  /**
   * Change a state that has an effect on the corners, and let them spring to their new shape.
   * @internal
   */
  morph(state: string, on: boolean) {
    if (this.hasState(state) === on) return;
    if (!this.hasUpdated || !this.isConnected) {
      this.setState(state, on);
      return;
    }
    transition(this.container, ['border-radius'], () => this.setState(state, on), {
      spring: 'fast-spatial',
    });
  }

  #placed = false;

  /**
   * Whether it is the first or the last of a group, for the outer corners.
   * @internal
   */
  place(first: boolean, last: boolean) {
    if (this.hasState('first') === first && this.hasState('last') === last) {
      this.#placed = true;
      return;
    }
    const change = () => {
      this.setState('first', first);
      this.setState('last', last);
    };
    if (this.#placed && this.hasUpdated && this.isConnected) {
      transition(this.container, ['border-radius'], change, { spring: 'fast-spatial' });
    } else change();
    this.#placed = true;
  }

  /** The size of the text or of the item has changed. @internal */
  measure(scale: number) {
    this.setState(
      'top',
      this.content.offsetHeight >= THREE_LINES * scale ||
        this.container.offsetHeight >= TALL * scale,
    );
  }

  #observed: Element | null = null;

  #observe(content: Element | null) {
    if (content === this.#observed) return;
    if (this.#observed) {
      observer().unobserve(this.#observed);
      if (!content) observer().unobserve(this.container);
    }
    if (content) {
      observer().observe(content);
      observer().observe(this.container);
    }
    this.#observed = content;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.#observe(this.content);
      if (this.#swipe) this.requestUpdate();
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#observe(null);
    this.setState('hovered', false);
    this.setState('focused', false);
    this.#swipe?.stop();
    if (this.hasUpdated) this.nested.classList.remove('closing');
  }

  #finishMotion: (() => void) | null = null;
  readonly #awaited = new Set<string>();

  protected override willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    const { context, hasUpdated } = this;
    const mode = this.#mode;
    const tree = context?.tree ?? false;
    const isOption = mode === 'option';
    this.setAria({
      role: !context
        ? null
        : !this.#selects
          ? 'listitem'
          : !tree
            ? 'option'
            : // The text of the items inside would be part of its name. So the row has the role.
              isOption
              ? 'treeitem'
              : 'none',
      ariaSelected: isOption ? this.selected : null,
      ariaDisabled: isOption && this.isDisabled ? 'true' : null,
    });
    if (!isServer) {
      if (!isOption || this.isDisabled) {
        if (isOption || changed.get('context')) this.removeAttribute('tabindex');
      } else if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '-1');
      if (this.isDisabled || mode === 'none') this.setState('hovered', false);
      this.#syncControls();
    }
    const expanded = this.open && this.#expandable;
    if (!hasUpdated || !this.isConnected) {
      if (!isServer) this.setState('expanded', expanded);
      return;
    }
    const finish: (() => void)[] = [];
    if (changed.has('selected') || changed.has('revealed') || changed.has('open')) {
      const shape = beginTransition(this.container, ['border-radius']);
      finish.push(() => shape({ spring: 'fast-spatial' }));
    }
    this.setState('expanded', expanded);
    if (changed.has('open') && this.#expandable) finish.push(this.#beginToggle());
    this.#finishMotion = () => finish.forEach((run) => run());
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    this.#finishMotion?.();
    this.#finishMotion = null;
    this.#observe(this.content);
    whenDefined(this.#slots.elements('trailing'), this.#awaited, () => this.requestUpdate());
    if (changed.has('disabled') || changed.has('interactive') || changed.has('href')) {
      this.context?.list.arrange();
    }
    if (this.#slots.has('swipe-actions')) this.#swipe ??= new SwipeController(this);
    this.#swipe?.update(changed.has('revealed') && changed.get('revealed') !== undefined);
    if (this.expander?.localName === 'button') {
      this.#expanderPress ??= new PressController(this, {
        surface: () => this.expander,
        isDisabled: () => false,
        ignore: (event) => !this.expander || !event.composedPath().includes(this.expander),
        onChange: (pressed) => {
          const { expander } = this;
          if (!expander) return;
          transition(
            expander,
            ['border-radius'],
            () => expander.classList.toggle('pressed', pressed),
            { spring: 'fast-spatial' },
          );
        },
      });
    }
  }

  /** In a list with selection the control in a slot shows the state of the item. */
  #syncControls() {
    const controls = [
      ...this.#slots.elements('leading'),
      ...this.#slots.elements('trailing'),
    ].filter((element) => element.matches(CONTROL)) as (HTMLElement & {
      checked: boolean;
      disabled: boolean;
    })[];
    for (const control of controls) {
      const synced = this.#selects;
      if (synced) {
        control.checked = this.selected;
        control.disabled = this.isDisabled;
        if (!control.inert) {
          control.inert = true;
          control.dataset.synced = '';
        }
      } else if (control.dataset.synced !== undefined) {
        control.inert = false;
        delete control.dataset.synced;
      }
    }
  }

  // Acting ----------------------------------------------------------------------------------------

  /** Whether an event happened on the part of the item that belongs to its own action. */
  #hitsAction(event: Event) {
    const path = event.composedPath();
    const { surface } = this;
    if (path[0] === this) return true; // By script or by keyboard.
    if (!surface || !path.includes(surface)) return false;
    return !path.some(
      (node) => node === this.handle || (node === this.expander && this.#mode !== 'expand'),
    );
  }

  readonly #click = (event: Event) => {
    if (!this.#hitsAction(event)) return;
    if (this.isDisabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (event.defaultPrevented) return;
    const mode = this.#mode;
    if (mode === 'expand') this.#toggle();
    else if (mode === 'option') this.#select();
  };

  #select() {
    const undo = this.context?.list.choose(this);
    if (!undo) return;
    this.emit('input');
    if (!this.emit('change', { cancelable: true })) undo();
  }

  #toggle() {
    this.open = !this.open;
    if (!this.emit('toggle', { cancelable: true })) this.open = !this.open;
  }

  readonly #expanderClick = (event: Event) => {
    event.stopPropagation();
    this.#toggle();
  };

  /** Show or hide the swipe actions because of the user. @internal */
  setRevealed(revealed: boolean) {
    if (this.revealed === revealed) return;
    this.revealed = revealed;
    this.emit('reveal');
  }

  readonly #hover = ({ type, pointerType }: PointerEvent) => {
    if (pointerType !== 'touch') {
      this.morph('hovered', type === 'pointerenter' && !this.isDisabled);
    }
  };

  readonly #focus = (event: FocusEvent) => {
    this.#showFocus(event.type === 'focusin' ? event.composedPath()[0] : null);
  };

  #showFocus(target: EventTarget | null | undefined) {
    const { primary } = this;
    this.morph(
      'focused',
      primary !== null && target === primary && primary.matches(':focus-visible'),
    );
  }

  readonly #keydown = (event: KeyboardEvent) => {
    const [target] = event.composedPath();
    this.#showFocus(target);
    if (event.defaultPrevented) return;
    if (event.key === 'Escape' && this.revealed) {
      event.preventDefault();
      event.stopPropagation(); // A dialog around it stays open.
      this.setRevealed(false);
      this.focus();
      return;
    }
    if (this.expander && target === this.expander) {
      if (event.key === 'Enter' && !event.repeat) this.#expanderPress?.tap();
      else if (event.key === ' ') this.#expanderPress?.press();
      return;
    }
    const { primary } = this;
    if (target !== primary) return;
    const own = primary?.localName !== 'button' && primary?.localName !== 'a';
    if (event.key === 'Enter') {
      if (own) event.preventDefault();
      if (event.repeat) return;
      this.press.tap();
      if (own) this.#act();
    } else if (event.key === ' ') {
      if (own) event.preventDefault(); // No page scroll.
      if (!event.repeat && this.#mode !== 'link') this.press.press();
    } else if (this.context?.tree && !event.altKey) this.#moveInTree(event);
  };

  readonly #keyup = (event: KeyboardEvent) => {
    if (event.key !== ' ') return;
    this.#expanderPress?.release();
    const wasPressed = this.press.pressed;
    this.press.release();
    if (wasPressed && this.#selects && event.composedPath()[0] === this.primary) this.#act();
  };

  /** What a click does, for the roles that have no keys of their own. */
  #act() {
    if (this.#mode === 'option') super.click();
    else this.action.click();
  }

  /** Right opens and goes in, left closes and goes out. */
  #moveInTree(event: KeyboardEvent) {
    const rtl = getComputedStyle(this).direction === 'rtl';
    const inwards = rtl ? 'ArrowLeft' : 'ArrowRight';
    const outwards = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === inwards) {
      event.preventDefault();
      if (!this.#expandable) return;
      if (this.open) this.items.find((item) => item.primary)?.focus();
      else this.#toggle();
    } else if (event.key === outwards) {
      event.preventDefault();
      const parent = this.parentElement;
      if (this.#expandable && this.open) this.#toggle();
      else if (parent instanceof M3eListItem) parent.focus();
    }
  }

  // Items inside ----------------------------------------------------------------------------------

  /**
   * The items slide out from under their parent, and everything below glides down. The layout has
   * its final state from the first frame on.
   */
  #beginToggle(): () => void {
    const list = this.context?.list;
    const spring = 'default-spatial';
    const arrow = this.expander?.querySelector('svg');
    const turn = arrow && beginTransition(arrow, ['rotate']);
    const height = list && beginTransition(list, ['height']);
    const done = this.updateComplete;
    // The neighbours on every level around it.
    for (let level = list && this.parentElement; level; level = level.parentElement) {
      if (level !== list && !(level instanceof M3eListItem)) continue;
      void animateLayout(level, () => done, { spring, resize: false, enter: 'none', exit: 'none' });
      if (level === list) break;
    }
    // Where the focus is about to disappear, it goes to the parent.
    const active = deepActiveElement();
    if (!this.open && active && this.items.some((item) => holds(item, active))) this.focus();
    return () => {
      turn?.({ spring: 'fast-spatial' });
      height?.({ spring });
      list?.arrange();
      this.#slide(spring);
    };
  }

  #slide(spring: 'default-spatial') {
    const { nested, open, container } = this;
    const inner = nested.firstElementChild as HTMLElement;
    const { classList } = nested;
    const running = isMoving(nested, 'clip-path');
    classList.toggle('closing', !open);
    // An opaque parent hides what is still behind it. Under a transparent one it has to be cut.
    const top = this.context?.list.variant === 'segmented' ? '-16px' : '0px';
    const window = (bottom: number) => `inset(${top} 0px ${bottom}px 0px round 0px 0px 16px 16px)`;
    // With the gap to the parent, which is the way that the neighbours go.
    const height = nested.offsetHeight + (parseFloat(getComputedStyle(nested).marginTop) || 0);
    const [clip, start] = [window(height), `0px ${-container.offsetHeight / 2}px`];
    const [whole, end] = [window(0), '0px 0px'];
    if (open) {
      animate(nested, { clipPath: [running ? null : clip, whole] }, { spring });
      animate(inner, { translate: [running ? null : start, end] }, { spring });
      return;
    }
    const motion = animate(nested, { clipPath: [running ? null : whole, clip] }, { spring });
    animate(inner, { translate: [running ? null : end, start] }, { spring });
    motion.finished.then((ended) => {
      if (!ended || this.open) return;
      classList.remove('closing');
      stopMotion(inner);
    });
  }

  // Rendering -------------------------------------------------------------------------------------

  protected override render() {
    const slots = this.#slots;
    const mode = this.#mode;
    const multi = this.#multi;
    const acts = this.#selects;
    const expandable = this.#expandable;
    const single = mode !== 'none' && !multi;
    const has = {
      leading: slots.has('leading'),
      overline: Boolean(this.overline) || slots.has('overline'),
      supporting: Boolean(this.supportingText) || slots.has('supporting-text'),
      text: Boolean(this.trailingText) || slots.has('trailing-text'),
      trailing: slots.has('trailing'),
    };
    const handle = this.context?.handle;
    const buttons = slots.elements('trailing').some((el) => el.localName === 'm3e-icon-button');

    const content = html`<span class="leading" ?hidden=${!has.leading}
        ><slot name="leading"></slot
      ></span>
      <span class="content" id="content">
        <span class="overline" ?hidden=${!has.overline}
          ><slot name="overline">${this.overline}</slot></span
        >
        <span class="label"><slot></slot></span>
        <span class="supporting-text" ?hidden=${!has.supporting}
          ><slot name="supporting-text">${this.supportingText}</slot></span
        >
      </span>
      <span class="trailing-text" id="trailing-text" ?hidden=${!has.text}
        ><slot name="trailing-text">${this.trailingText}</slot></span
      >`;

    const classes = classMap({ action: true, surface: multi });
    const label = this.ariaLabel || nothing;
    const enter = multi ? this.#hover : nothing;
    const action =
      mode === 'link' && !this.isDisabled
        ? html`<a
            class=${classes}
            part="action"
            href=${this.href!}
            target=${ifDefined(this.target)}
            rel=${ifDefined(this.rel)}
            download=${ifDefined(this.download)}
            aria-label=${label}
            aria-current=${this.ariaCurrent || nothing}
            @pointerenter=${enter}
            @pointerleave=${enter}
            >${content}</a
          >`
        : (mode === 'button' || mode === 'link' || mode === 'expand') && !acts
          ? html`<button
              class=${classes}
              part="action"
              type="button"
              ?disabled=${this.isDisabled}
              aria-label=${label}
              aria-expanded=${mode === 'expand' ? this.open : nothing}
              @pointerenter=${enter}
              @pointerleave=${enter}
            >
              ${content}
            </button>`
          : html`<div
              class=${classes}
              part="action"
              role=${mode === 'expand' ? 'treeitem' : nothing}
              aria-label=${mode === 'expand' ? label : nothing}
              aria-labelledby=${mode === 'expand' && !this.ariaLabel ? NAME : nothing}
              aria-expanded=${mode === 'expand' ? this.open : nothing}
              aria-owns=${mode === 'expand' ? 'nested' : nothing}
              aria-disabled=${mode === 'expand' && this.isDisabled ? 'true' : nothing}
            >
              ${content}
            </div>`;

    const expander = !expandable
      ? nothing
      : multi
        ? html`<button
            class="expander surface"
            type="button"
            aria-label=${fill(strings.showItems, { name: this.label })}
            aria-expanded=${this.open}
            @click=${this.#expanderClick}
          >
            ${keyboardArrowDownIcon}
          </button>`
        : html`<span class="expander">${keyboardArrowDownIcon}</span>`;

    const hoverable = single ? this.#hover : nothing;
    return html`
      <div
        class=${classMap({
          container: true,
          surface: single,
          single,
          swipes: slots.has('swipe-actions'),
          text: has.text,
          [`handle-${handle}`]: Boolean(handle),
        })}
        part="container"
        @pointerenter=${hoverable}
        @pointerleave=${hoverable}
      >
        ${handle === 'start' ? this.#renderHandle() : nothing} ${action}
        <span
          class=${classMap({ end: true, buttons })}
          ?hidden=${!has.trailing && !expandable && handle !== 'end'}
        >
          <slot name="trailing" ?hidden=${!has.trailing}></slot>
          ${expander} ${handle === 'end' ? this.#renderHandle() : nothing}
        </span>
      </div>
      <div class="swipe" ?inert=${!this.revealed} ?hidden=${!slots.has('swipe-actions')}>
        <slot name="swipe-actions"></slot>
      </div>
      <div
        id="nested"
        class=${classMap({ nested: true, open: this.open && expandable })}
        role=${!expandable ? nothing : this.context?.tree ? 'group' : 'list'}
        aria-label=${expandable && !this.context?.tree ? this.label : nothing}
        ?inert=${!this.open}
      >
        <div class="items" role=${expandable ? 'presentation' : nothing}>
          <slot name="items" @slotchange=${this.#itemsChanged}></slot>
        </div>
      </div>
    `;
  }

  readonly #itemsChanged = () => this.context?.list.arrange();

  #renderHandle() {
    // The keys of a listbox belong to its options, which move with Alt and an arrow key.
    const handle = this.#selects
      ? html`<span class="handle" @click=${stop}>${dragHandleIcon}</span>`
      : html`<button
          class="handle"
          type="button"
          ?disabled=${this.isDisabled}
          aria-label=${fill(strings.reorder, { name: this.label })}
          @click=${stop}
        >
          ${dragHandleIcon}
        </button>`;
    return html`${handle}<span class="live" aria-live="assertive"></span>`;
  }

  #silence = 0;

  /** Say where the item is, while people move it by keyboard. @internal */
  announce(text: string) {
    const live = this.renderRoot.querySelector('.live')!;
    live.textContent = text;
    // Once it is said it should not be a part of the name of an option.
    clearTimeout(this.#silence);
    this.#silence = window.setTimeout(() => (live.textContent = ''), 1000);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'm3e-list-item': M3eListItem;
  }
}

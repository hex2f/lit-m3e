import {
  html,
  isServer,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import action from './action.css';
import { ControlElement } from './control.js';
import { flag, option } from './element.js';
import { PressController, type PressOptions } from './press.js';
import { isServed } from './slots.js';
import surface from './surface.css';

/** What names and describes an element. The control inside of it needs it too. */
export const NAMES = ['aria-label', 'aria-labelledby', 'aria-describedby'];

/** From inside, an `id` in the page cannot be found. The elements themselves can be used. */
export const passNames = (from: Element, to: Element) => {
  to.ariaLabelledByElements = from.ariaLabelledByElements;
  to.ariaDescribedByElements = from.ariaDescribedByElements;
};

/**
 * Base class for elements that are one control: buttons, chips, tabs, menu items and so on.
 *
 * The element itself is the control. It takes focus and carries the role, so `aria-label`,
 * `aria-describedby`, `id` references and test queries work as on a native button. With `href`
 * the surface becomes a real link inside, which then takes the focus instead.
 */
export abstract class ActionElement extends ControlElement {
  static override styles: CSSResultGroup = [surface, action];

  /** Looks and acts disabled, but stays focusable, so that people can find out why. */
  @property({ ...flag, attribute: 'soft-disabled' }) softDisabled = false;

  /** Turns the control into a link to this URL. */
  @property() href?: string;
  /** Where to open the link. */
  @property() target?: string;
  /** Relationship of the linked URL. */
  @property() rel?: string;
  /** Download the linked URL, optionally under this name. */
  @property() download?: string;

  /** What a click does in a form. */
  @property() type: 'button' | 'submit' | 'reset' = 'button';
  /** Name submitted with the form, if this control submits it. */
  @property(option) name = '';
  /** Value submitted with the form, if this control submits it. */
  @property() value = '';

  @query('.surface') protected readonly surface!: HTMLElement | null;

  /** What takes focus, clicks and names while the element `delegates`. */
  protected get inner(): HTMLElement | null {
    return this.surface;
  }

  /** Role of the element when it is not a link. */
  protected defaultRole = 'button';

  protected readonly press = new PressController(this, this.pressOptions());

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('click', this.#click);
    this.addEventListener('keydown', this.#keydown);
    this.addEventListener('keyup', this.#keyup);
    this.addEventListener('blur', () => this.press.release());
  }

  /** Whether the control does nothing at the moment, for either reason. */
  protected get inactive() {
    return this.isDisabled || this.softDisabled;
  }

  protected get isLink() {
    return this.href !== undefined && !this.inactive;
  }

  /**
   * Whether the surface is the control, and not the element around it. For links, and for elements
   * that hold a second control, because a button must not contain another one.
   */
  protected get delegates() {
    return this.isLink;
  }

  /** Whether an event belongs to another control inside of the element. */
  protected ignores(_event: Event) {
    return false;
  }

  protected pressOptions(): PressOptions {
    return {
      surface: () => this.surface,
      isDisabled: () => this.inactive,
      ignore: (event) => this.ignores(event),
      onChange: (pressed) => {
        this.pressedChanged(pressed);
        this.dispatchEvent(new Event('m3e-press'));
      },
    };
  }

  /**
   * Called when a press starts and ends. Override to add motion. A group around the element, which
   * moves the neighbours, hears of it by `m3e-press`. That does not bubble, so listen for capture.
   */
  protected pressedChanged(pressed: boolean) {
    this.setState('pressed', pressed);
  }

  /** Called on activation, before listeners outside of the element. */
  protected activate(_event: Event) {}

  override connectedCallback() {
    super.connectedCallback();
    this.#updateFocusable();
  }

  override focus(options?: FocusOptions) {
    if (this.delegates && this.inner) this.inner.focus(options);
    else super.focus(options);
  }

  override click() {
    if (this.delegates && this.inner) this.inner.click();
    else super.click();
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const { delegates } = this;
    if (
      delegates !== this.#delegated ||
      ['disabled', 'fieldsetDisabled', 'softDisabled', 'href'].some((name) => changed.has(name))
    ) {
      this.#delegated = delegates;
      this.setAria({
        role: delegates ? null : this.href === undefined ? this.defaultRole : 'link',
        ariaDisabled: this.inactive && !delegates ? 'true' : null,
      });
      // Also the first time: properties from before the definition arrive only now.
      this.#updateFocusable();
    }
  }

  protected override updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.inner && this.isLink) passNames(this, this.inner);
  }

  #delegated = false;

  /** The tab index in place before the element was disabled or became a link. The link uses it. */
  #tabIndex: string | null = null;

  /** Tab index of the control inside. */
  protected get innerTabIndex() {
    // A set around it may have spoken before it took over the markup of a server.
    return isServed(this) ? null : this.#tabIndex;
  }

  /**
   * As a property it also works while the control inside has the focus. Setting and removing the
   * attribute would take that away in Chromium.
   */
  override get tabIndex(): number {
    if (!this.delegates) return super.tabIndex;
    return this.isDisabled ? -1 : Number(this.#tabIndex ?? 0);
  }

  override set tabIndex(value: number) {
    if (!this.delegates) super.tabIndex = value;
    else if (String(value) !== this.#tabIndex) {
      this.#tabIndex = String(value);
      this.requestUpdate();
    }
  }

  static override get observedAttributes() {
    return [...super.observedAttributes, 'tabindex', ...NAMES];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    if (NAMES.includes(name) && this.delegates) this.requestUpdate();
    if (name !== 'tabindex' || value === null || !this.delegates) return;
    // The control inside takes the focus. Only one of the two may be a tab stop.
    this.removeAttribute('tabindex');
    if (value === this.#tabIndex) return;
    this.#tabIndex = value;
    this.requestUpdate();
  }

  #updateFocusable() {
    if (isServer) return;
    const focusable = !this.isDisabled && !this.delegates;
    if (focusable) {
      if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', this.#tabIndex ?? '0');
      this.#tabIndex = null;
    } else if (this.hasAttribute('tabindex')) {
      this.#tabIndex = this.getAttribute('tabindex');
      this.removeAttribute('tabindex');
    }
  }

  /** The surface with its content, as a link where needed. */
  protected renderSurface(content: unknown): TemplateResult {
    return this.isLink
      ? html`<a
          class="surface"
          part="surface"
          href=${this.href!}
          target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel)}
          download=${ifDefined(this.download)}
          tabindex=${this.#tabIndex ?? nothing}
          aria-label=${this.ariaLabel || nothing}
          >${content}</a
        >`
      : html`<span class="surface" part="surface">${content}</span>`;
  }

  readonly #click = (event: Event) => {
    if (this.ignores(event)) return;
    if (this.inactive) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (event.defaultPrevented) return;
    const [at] = event.composedPath();
    if (this.delegates && (at === this || (at as Element).className === 'reach')) {
      // The press hit the touch target around the link. Repeat it on the link, with its modifiers.
      event.preventDefault();
      event.stopImmediatePropagation();
      this.inner?.dispatchEvent(new MouseEvent('click', event as MouseEvent));
      return;
    }
    this.activate(event);
    if (!this.isLink) this.actOnForm(event, this);
  };

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.target !== this || event.defaultPrevented || this.delegates) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (event.repeat || this.inactive) return;
      this.press.tap();
      super.click();
    } else if (event.key === ' ') {
      event.preventDefault(); // No page scroll.
      if (!event.repeat) this.press.press();
    }
  };

  readonly #keyup = (event: KeyboardEvent) => {
    if (event.target !== this || event.key !== ' ' || this.delegates) return;
    const wasPressed = this.press.pressed;
    this.press.release();
    if (wasPressed && !event.defaultPrevented) super.click();
  };
}

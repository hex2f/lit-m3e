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
import surface from './surface.css';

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

  protected pressOptions(): PressOptions {
    return {
      surface: () => this.surface,
      isDisabled: () => this.inactive,
      onChange: (pressed) => this.pressedChanged(pressed),
    };
  }

  /** Called when a press starts and ends. Override to add motion. */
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
    if (this.isLink && this.surface) this.surface.focus(options);
    else super.focus(options);
  }

  override click() {
    if (this.isLink && this.surface) this.surface.click();
    else super.click();
  }

  protected override willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (
      ['disabled', 'fieldsetDisabled', 'softDisabled', 'href'].some((name) => changed.has(name))
    ) {
      this.setAria({
        role: this.isLink ? null : this.href === undefined ? this.defaultRole : 'link',
        ariaDisabled: this.inactive ? 'true' : null,
      });
      if (this.hasUpdated) this.#updateFocusable();
    }
  }

  /** The tab index in place before the element was disabled or became a link. */
  #tabIndex: string | null = null;

  #updateFocusable() {
    if (isServer) return;
    const focusable = !this.isDisabled && !this.isLink;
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
          aria-label=${this.ariaLabel || nothing}
          >${content}</a
        >`
      : html`<span class="surface" part="surface">${content}</span>`;
  }

  readonly #click = (event: Event) => {
    if (this.inactive) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (event.defaultPrevented) return;
    if (this.isLink && event.composedPath()[0] === this) {
      // The press hit the touch target around the link. Repeat it on the link, with its modifiers.
      event.preventDefault();
      event.stopImmediatePropagation();
      this.surface?.dispatchEvent(new MouseEvent('click', event as MouseEvent));
      return;
    }
    this.activate(event);
    if (this.type === 'button' || this.isLink) return;
    // Native buttons submit after all listeners had a chance to cancel.
    setTimeout(() => {
      const { form } = this;
      if (event.defaultPrevented || !form) return;
      if (this.type === 'reset') {
        form.reset();
        return;
      }
      if (this.name) this.internals.setFormValue(this.value);
      form.requestSubmit();
      this.internals.setFormValue(null);
    });
  };

  readonly #keydown = (event: KeyboardEvent) => {
    if (event.target !== this || event.defaultPrevented || this.isLink) return;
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
    if (event.target !== this || event.key !== ' ' || this.isLink) return;
    const wasPressed = this.press.pressed;
    this.press.release();
    if (wasPressed && !event.defaultPrevented) super.click();
  };
}

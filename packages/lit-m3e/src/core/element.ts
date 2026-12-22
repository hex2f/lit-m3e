import {
  isServer,
  LitElement,
  type CSSResultGroup,
  type CSSResultOrNative,
  type PropertyDeclaration,
} from 'lit';
import base from './base.css';

type AriaName = Exclude<
  Extract<keyof ARIAMixin, `aria${string}`>,
  `${string}Element` | `${string}Elements`
>;

/** ARIA that an element sets on itself. */
export type AriaDefaults = { [K in AriaName]?: string | boolean | number | null } & {
  role?: string | null;
};

/** Attributes that say what the element is. If the user gives one, it stays. */
const USER_WINS = new Set(['role', 'aria-label', 'aria-haspopup', 'aria-orientation', 'aria-live']);

/** Base class of all elements. */
export abstract class M3eElement extends LitElement {
  static override styles: CSSResultGroup = [];

  protected readonly internals: ElementInternals = this.attachInternals();

  protected static override finalizeStyles(styles?: CSSResultGroup): CSSResultOrNative[] {
    return [base, ...super.finalizeStyles(styles)];
  }

  /** Set or clear a custom state, which CSS sees as `:state(name)`. */
  protected setState(name: string, on: boolean) {
    if (isServer) return;
    if (on) this.internals.states.add(name);
    else this.internals.states.delete(name);
  }

  protected hasState(name: string) {
    return !isServer && this.internals.states.has(name);
  }

  readonly #aria = new Map<string, string>();

  /**
   * Semantics of the element itself. They are written as attributes and not through
   * ElementInternals, because test tools (`getByRole`) and accessibility checkers do not see those.
   *
   * What the user wrote stays: always for `role`, `aria-label` and the like, and for states as long
   * as the element has nothing to say about them.
   */
  protected setAria(values: AriaDefaults) {
    for (const [key, value] of Object.entries(values)) {
      // Every ARIA attribute is one word after the prefix: ariaValueNow, aria-valuenow.
      const name = key === 'role' ? key : `aria-${key.slice(4).toLowerCase()}`;
      const current = this.getAttribute(name);
      const own = this.#aria.get(name);
      if (current !== null && USER_WINS.has(name) && current !== own) continue;
      if (value === undefined || value === null) {
        if (own !== undefined && current === own) this.removeAttribute(name);
        this.#aria.delete(name);
      } else if (current !== String(value)) {
        this.setAttribute(name, String(value));
        this.#aria.set(name, String(value));
      } else {
        this.#aria.set(name, current);
      }
    }
  }

  /**
   * Dispatch an event from the element. It bubbles, except for the events of overlays, so that a
   * menu that closes inside of a dialog does not look like the dialog closing.
   * Returns `false` if it was cancelled.
   */
  protected emit(type: string, init?: EventInit): boolean {
    return this.dispatchEvent(new Event(type, { bubbles: true, ...init }));
  }
}

/**
 * Register an element. A second copy of the library on the page, or a hot reload, keeps the first
 * definition instead of throwing.
 */
export const define =
  (tag: string) =>
  <T extends CustomElementConstructor>(constructor: T) => {
    if (!customElements.get(tag)) customElements.define(tag, constructor);
    return constructor;
  };

/** Property options for an enumerated attribute whose default is not written out. */
export const option: PropertyDeclaration = { reflect: true, useDefault: true };

/** Property options for a boolean attribute. */
export const flag: PropertyDeclaration = { type: Boolean, reflect: true };

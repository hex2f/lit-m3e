/** What a set has to know of its radio buttons. */
export interface RadioMember extends HTMLElement {
  checked: boolean;
  value: string;
  /** Cannot be chosen at the moment. @internal */
  readonly inactive: boolean;
  checkValidity(): boolean;
  reportValidity(): boolean;
  /** The set has changed: tell the form, and take the given place in it. @internal */
  setChanged(place: { tabStop: boolean; position: number; size: number }): void;
}

const registry = new WeakMap<Node, Map<string, RadioSet>>();

/**
 * Radio buttons that belong together: at most one is checked, one is in the tab order, and all of
 * them are invalid while one is required and none is checked.
 */
export class RadioSet {
  readonly #radios = new Set<RadioMember>();
  readonly #forget: () => void;
  #queued = false;

  constructor(forget: () => void = () => {}) {
    this.#forget = forget;
  }

  /** The set with this name in a form, a document or a group element. */
  static of(owner: Node, name: string): RadioSet {
    let sets = registry.get(owner);
    if (!sets) registry.set(owner, (sets = new Map()));
    let set = sets.get(name);
    if (!set) sets.set(name, (set = new RadioSet(() => sets.delete(name))));
    return set;
  }

  /** The radio buttons in document order. */
  get radios(): RadioMember[] {
    return [...this.#radios].toSorted((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
  }

  get checked(): RadioMember | undefined {
    for (const radio of this.#radios) if (radio.checked) return radio;
    return undefined;
  }

  add(radio: RadioMember) {
    this.#radios.add(radio);
    if (radio.checked) this.select(radio);
    this.changed();
  }

  delete(radio: RadioMember) {
    this.#radios.delete(radio);
    if (this.#radios.size) this.changed();
    else this.#forget();
  }

  select(selected: RadioMember) {
    for (const radio of this.#radios) if (radio !== selected) radio.checked = false;
  }

  /** The enabled radio button before or after another one. The last is followed by the first. */
  neighbour(radio: RadioMember, step: 1 | -1): RadioMember | undefined {
    const radios = this.radios.filter((other) => other === radio || !other.inactive);
    return radios.at((radios.indexOf(radio) + step) % radios.length);
  }

  /** Update all radio buttons, once for all changes of the moment. */
  changed() {
    if (this.#queued) return;
    this.#queued = true;
    queueMicrotask(() => {
      this.#queued = false;
      const { radios } = this;
      const stops = this.tabStops(radios);
      radios.forEach((radio, i) =>
        radio.setChanged({ tabStop: stops.has(radio), position: i + 1, size: radios.length }),
      );
    });
  }

  /**
   * Tab enters at the checked radio button. If there is none it enters at the first, and
   * backwards at the last.
   */
  tabStops(radios = this.radios): Set<RadioMember | undefined> {
    const enabled = radios.filter((radio) => !radio.inactive);
    const stop =
      enabled.find((radio) => radio.matches(':focus')) ?? enabled.find((radio) => radio.checked);
    return new Set(stop ? [stop] : [enabled[0], enabled.at(-1)]);
  }
}

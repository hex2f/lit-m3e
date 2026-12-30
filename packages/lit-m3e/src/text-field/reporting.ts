/**
 * Tells whether the problems of a form are being shown, or only asked for.
 *
 * The browser fires `invalid` in both cases. After `checkValidity()`, which pages call while people
 * type, a field must not turn red and take the focus. After a submit it has to.
 */
interface Report {
  /** The first control of the form with a problem, if it is one of our fields. */
  first: HTMLElement | null;
}

let report: Report | null = null;

export const currentReport = () => report;

/** Give the focus to a field with a problem, if there is none before it. */
export function focusFirst(field: HTMLElement, form: HTMLFormElement | null) {
  // A fieldset with an invalid field matches too.
  const first = [...(form?.elements ?? [])].find((el) => el.matches(':invalid:not(fieldset)'));
  if (!report || report.first || (first && first !== field)) return;
  report.first = field;
  field.focus();
}

/** After the fields, the browser gives the focus to the first native control with a problem. */
function finish({ first }: Report) {
  const { activeElement } = (first?.getRootNode() ?? {}) as Partial<Document>;
  if (activeElement !== first && activeElement?.matches(':invalid')) first!.focus();
}

/** Run something that shows the problems of a form or of a control. */
export function reporting<T>(run: () => T): T {
  if (report) return run();
  const own: Report = (report = { first: null });
  try {
    return run();
  } finally {
    report = null;
    finish(own);
  }
}

/** A native submit button checks the form after its click, in the same task. */
function clicked(event: Event) {
  const button = event
    .composedPath()
    .find((node) => node instanceof HTMLButtonElement || node instanceof HTMLInputElement);
  if (!button?.form || !['submit', 'image'].includes(button.type)) return;
  const own: Report = (report = { first: null });
  setTimeout(() => {
    if (report === own) report = null;
    finish(own);
  });
}

const watched = new WeakSet<HTMLFormElement>();
let listening = false;

/** Get to know when this form shows its problems. */
export function watchForm(form: HTMLFormElement) {
  if (!listening) document.addEventListener('click', clicked, true);
  listening = true;
  if (watched.has(form)) return;
  watched.add(form);
  const { requestSubmit, reportValidity } = form;
  form.requestSubmit = (submitter) => reporting(() => requestSubmit.call(form, submitter));
  form.reportValidity = () => reporting(() => reportValidity.call(form));
}

/** Native inputs that are not for typing. */
const OTHERS = /^(button|checkbox|color|file|hidden|image|radio|range|reset|submit)$/;

function isForTyping(element: Element) {
  const input =
    element instanceof HTMLInputElement ? element : element.shadowRoot?.querySelector('input');
  return input ? !OTHERS.test(input.type) : false;
}

/**
 * Submit the form of a field as the Enter key does in a native one: with the first submit button,
 * or without any, if there is nothing else to fill in.
 */
export function submitImplicitly(form: HTMLFormElement) {
  const elements = [...form.elements];
  const button = elements.find((element) => (element as HTMLButtonElement).type === 'submit');
  // Native image buttons are not in the list.
  const image = form.querySelector<HTMLElement>('input[type=image]');
  if (button) {
    if (!button.matches(':disabled')) (button as HTMLElement).click();
  } else if (image) image.click();
  else if (elements.filter(isForTyping).length < 2) form.requestSubmit();
}

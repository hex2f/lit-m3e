import { html } from 'lit';
import { page, snippet } from '../page.js';
import { codeBlock } from '../views/code.js';

export default page({
  title: 'Languages',
  summary:
    'Dates, numbers and directions follow the page. The few words that components say themselves can be translated.',
  order: 5,
  body: () => html`
    <section>
      <h2>Language of the page</h2>
      <p>
        Calendars, times and numbers are written the way the language of the page does it, taken
        from the nearest <code>lang</code> attribute. That includes the first day of the week and 12
        or 24 hours.
      </p>
      ${codeBlock(snippet('html', `<html lang="sv">`))}
    </section>

    <section>
      <h2>Right to left</h2>
      <p>
        With <code>dir="rtl"</code> everything is mirrored: layouts, motion, sliders, arrow keys and
        the icons that point somewhere. For a symbol of your own that has a direction, use
        <code>&lt;m3e-icon mirror&gt;</code>.
      </p>
      ${codeBlock(snippet('html', `<html lang="ar" dir="rtl">`))}
    </section>

    <section>
      <h2>Words</h2>
      <p>
        Almost all text comes from you. What is left, such as “Clear” or “Choose date”, is in
        English. Set your own once, before the first component renders:
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          import { setStrings } from 'lit-m3e/strings';

          setStrings({ cancel: 'Avbryt', clear: 'Rensa', chooseDate: 'Välj datum' });
          `,
        ),
      )}
      <p>The type <code>Strings</code> lists all of them.</p>
    </section>
  `,
});

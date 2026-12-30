import { html } from 'lit';
import { page, snippet } from '../page.js';
import { codeBlock } from '../views/code.js';

export default page({
  title: 'Vue, Angular and others',
  summary: 'Whatever can write a tag, set a property and listen to an event can use the elements.',
  order: 4,
  body: () => html`
    <section>
      <h2>Vue</h2>
      <p>Tell the compiler that the tags are elements:</p>
      ${codeBlock(
        snippet(
          'ts',
          `
          // vite.config.ts
          vue({
            template: {
              compilerOptions: { isCustomElement: (tag) => tag.startsWith('m3e-') },
            },
          });
          `,
        ),
      )}
      <p>And get types in templates, once per project:</p>
      ${codeBlock(snippet('ts', `import 'lit-m3e/vue';`))}
    </section>

    <section>
      <h2>Angular</h2>
      <p>Allow custom elements in the components that use them.</p>
      ${codeBlock(
        snippet(
          'angular-ts',
          `
          import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
          import 'lit-m3e/switch';

          @Component({
            selector: 'app-settings',
            schemas: [CUSTOM_ELEMENTS_SCHEMA],
            template: \`<m3e-switch [checked]="on()" (change)="on.set($any($event.target).checked)" />\`,
          })
          export class Settings {
            readonly on = signal(true);
          }
          `,
        ),
      )}
    </section>

    <section>
      <h2>Lit</h2>
      ${codeBlock(
        snippet(
          'ts',
          `
          import 'lit-m3e/chip';

          html\`<m3e-chip ?selected=\${this.vegan} @change=\${this.#onChange}>Vegan</m3e-chip>\`;
          `,
        ),
      )}
    </section>

    <section>
      <h2>On the server</h2>
      <p>
        Everything can be imported and rendered with <code>@lit-labs/ssr</code>. Without it the tags
        and their content are in the page as they are, and become components when the script
        arrives.
      </p>
    </section>

    <section>
      <h2>In the editor</h2>
      <p>
        <code>lit-m3e/custom-elements.json</code> describes all elements, for editors and tools. For
        VS Code there is also a file with completions for HTML:
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          // .vscode/settings.json
          { "html.customData": ["./node_modules/lit-m3e/dist/vscode.html-custom-data.json"] }
          `,
        ),
      )}
    </section>
  `,
});

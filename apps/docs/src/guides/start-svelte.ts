import { html } from 'lit';
import { page, snippet } from '../page.js';
import { codeBlock } from '../views/code.js';

export default page({
  title: 'Svelte',
  summary: 'The tags work in Svelte as they are. Types for them come with one import.',
  order: 3,
  body: () => html`
    <section>
      <h2>Types</h2>
      <p>Add them once, for example in <code>src/app.d.ts</code>:</p>
      ${codeBlock(snippet('ts', `import 'lit-m3e/svelte';`))}
      <p>
        Svelte warns about a click on a tag that it does not know. The elements bring their roles
        and keys along, so leave these warnings out in <code>svelte.config.js</code>:
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          export default {
            compilerOptions: {
              warningFilter: ({ code, message }) =>
                !(code.startsWith('a11y') && message.includes('<m3e-')),
            },
          };
          `,
        ),
      )}
    </section>

    <section>
      <h2>Use an element</h2>
      ${codeBlock(
        snippet(
          'svelte',
          `
          <script lang="ts">
            import 'lit-m3e/slider';
            let volume = $state(40);
          </script>

          <m3e-slider
            aria-label="Volume"
            value={volume}
            oninput={(event) => (volume = event.currentTarget.value)}
          ></m3e-slider>
          <p>{volume}</p>
          `,
        ),
      )}
    </section>

    <section>
      <h2>Layout motion</h2>
      <p>As an attachment. The list then moves whenever its state changes.</p>
      ${codeBlock(
        snippet(
          'svelte',
          `
          <script lang="ts">
            import { autoLayout } from 'lit-m3e/motion';
            let { tasks } = $props();
          </script>

          <ul {@attach autoLayout}>
            {#each tasks as task (task.id)}
              <li>{task.title}</li>
            {/each}
          </ul>
          `,
        ),
      )}
      <p>
        For a change with shared elements, wrap it in <code>animateLayout</code>, and wait for
        <code>tick()</code>:
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          await animateLayout(gallery, async () => {
            view = 'grid';
            await tick();
          });
          `,
        ),
      )}
    </section>
  `,
});

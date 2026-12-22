import { html } from 'lit';
import { page, snippet } from '../page.js';
import { codeBlock } from '../views/code.js';

export default page({
  title: 'React',
  summary: 'Components with types and React events, for React 19 and later.',
  order: 2,
  body: () => html`
    <section>
      <h2>Components</h2>
      <p>
        <code>lit-m3e/react</code> has a component for every element, without the
        <code>m3e-</code> prefix. Properties are props, slots are the <code>slot</code> attribute,
        and events are <code>onChange</code>, <code>onClosed</code> and so on.
      </p>
      ${codeBlock(
        snippet(
          'tsx',
          `
          import { Button } from 'lit-m3e/react/button';
          import { Dialog } from 'lit-m3e/react/dialog';

          export function Delete({ onDelete }: { onDelete: () => void }) {
            const [open, setOpen] = useState(false);
            return (
              <>
                <Button variant="tonal" onClick={() => setOpen(true)}>Delete</Button>
                <Dialog open={open} onClosed={() => setOpen(false)}>
                  <h2 slot="headline">Delete this trip?</h2>
                  The photos stay in your library.
                  <Button slot="actions" variant="text" onClick={() => setOpen(false)}>Keep</Button>
                  <Button slot="actions" onClick={onDelete}>Delete</Button>
                </Dialog>
              </>
            );
          }
          `,
        ),
      )}
      <p>
        <code>onChange</code> is the native event, not React’s version of it: it fires when a person
        is done. For every letter there is <code>onInput</code>. A <code>style</code> can have the
        custom properties of the component, such as
        <code>style={{ '--m3e-dialog-width': '420px' }}</code>.
      </p>
    </section>

    <section>
      <h2>Plain tags</h2>
      <p>
        React 19 knows custom elements, so the tags work as they are. One import gives them types.
      </p>
      ${codeBlock(
        snippet(
          'tsx',
          `
          import 'lit-m3e/jsx';
          import 'lit-m3e/switch';

          <m3e-switch checked={on} onchange={(event) => setOn(event.currentTarget.checked)} />
          `,
        ),
      )}
    </section>

    <section>
      <h2>Layout motion</h2>
      <p>
        <code>autoLayout</code> returns its own clean-up, so it is a ref callback as it is. From
        then on, the list moves on every render.
      </p>
      ${codeBlock(
        snippet(
          'tsx',
          `
          import { autoLayout } from 'lit-m3e/motion';

          <ul ref={autoLayout}>
            {tasks.map((task) => <li key={task.id}>{task.title}</li>)}
          </ul>
          `,
        ),
      )}
    </section>

    <section>
      <h2>Server components</h2>
      <p>
        The components are client components. On the server they render their tag and what is in it,
        and come to life when the script arrives.
      </p>
    </section>
  `,
});

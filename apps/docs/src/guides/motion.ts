import { html } from 'lit';
import { page, snippet } from '../page.js';
import { codeBlock } from '../views/code.js';

/** What follows the examples on the page about motion. */
export default page({
  title: 'Motion',
  summary:
    'The springs of the components for everything else: children that glide to their new place, elements that become others, and transitions between screens.',
  order: 7,
  body: () => html`
    <section aria-labelledby="in-code">
      <h2 id="in-code"><a href="#in-code">In code</a></h2>
      <p>
        All of it is in <code>lit-m3e/motion</code>, needs no component, and works with any
        framework and any element.
      </p>
    </section>

    <section aria-labelledby="auto-layout">
      <h3 id="auto-layout"><a href="#auto-layout">autoLayout()</a></h3>
      <p>
        Watches the children of an element. From then on they glide whenever they are added,
        removed, moved or resized, or when a class or attribute changes the layout from further out.
        Give the element a layout with <code>gap</code>: margins that collapse cannot be animated,
        and text and inline elements do not move.
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          import { autoLayout } from 'lit-m3e/motion';

          const stop = autoLayout(list, {
            spring: 'default-spatial', // or fast-spatial, slow-spatial, { stiffness, damping }
            enter: 'expand', // or scale, fade, none
            exit: 'fade',
            resize: true,
          });
          `,
        ),
      )}
      <p>
        In React it is a <code>ref</code>, in Svelte an <code>{@attach}</code>, and in HTML the
        element <code>m3e-motion-group</code>. Options can be written in place, too: rendering again
        does not start it over.
      </p>
      ${codeBlock(
        snippet(
          'tsx',
          `
          <ul ref={autoLayout}>…</ul>
          <ul ref={(list) => autoLayout(list, { enter: 'scale' })}>…</ul>
          `,
        ),
      )}
      <p>
        A removed child stays visible until it has left. Until then it is <code>inert</code>, has
        the attribute <code>data-leaving</code> and is the last one in the element, so
        <code>:last-child</code> can be a child that is leaving.
      </p>
    </section>

    <section aria-labelledby="animate-layout">
      <h3 id="animate-layout"><a href="#animate-layout">animateLayout()</a></h3>
      <p>
        One change, with everything that it moves. Elements with the same
        <code>data-layout-id</code> before and after are one thing for the eye, even if they are
        different elements: place, size, corners, colours, padding and font size go over.
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          import { animateLayout } from 'lit-m3e/motion';

          await animateLayout(gallery, () => gallery.classList.toggle('grid'), {
            items: 'img, h3', // default: the children
          });
          `,
        ),
      )}
      <p>
        The change can be asynchronous. In a framework, wait in it until the DOM is up to date:
        <code>await tick()</code> in Svelte, <code>flushSync()</code> in React,
        <code>await nextTick()</code> in Vue. Load data before the call: until the change is done,
        nothing in the container moves.
      </p>
    </section>

    <section aria-labelledby="expand-from">
      <h3 id="expand-from"><a href="#expand-from">expandFrom() and collapseInto()</a></h3>
      <p>
        The container transform. A dialog does this on its own with its <code>from</code> attribute;
        these are for surfaces of your own.
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          import { collapseInto, expandFrom } from 'lit-m3e/motion';

          details.hidden = false;
          expandFrom(details, card);

          // And back. If the card is pressed again on the way, it just turns around.
          if (await collapseInto(details, card).finished) details.hidden = true;
          `,
        ),
      )}
    </section>

    <section aria-labelledby="page-transition">
      <h3 id="page-transition"><a href="#page-transition">pageTransition()</a></h3>
      <p>
        Between screens, on top of view transitions. This site uses it for every link. With a
        router, load first and then change the page in it, so that the transition does not wait. The
        region stays where it is on the page, whether the screens are scrolled or not, bars and
        buttons that float over it stay above it, and everything around it can be used meanwhile.
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          import { pageTransition } from 'lit-m3e/motion';

          await pageTransition(() => render(nextPage), {
            pattern: 'forward', // backward, next, previous, top-level
            region: main, // what is around it stays
          });
          `,
        ),
      )}
    </section>

    <section aria-labelledby="animate">
      <h3 id="animate"><a href="#animate">animate() and transition()</a></h3>
      <p>
        For your own motion. CSS says where something ends, the spring gets it there, and the next
        call takes over the position and the velocity. It runs on the Web Animations API, so
        <code>transform</code>, <code>translate</code> and <code>opacity</code> do not need the main
        thread.
      </p>
      ${codeBlock(
        snippet(
          'ts',
          `
          import { animate, transition } from 'lit-m3e/motion';

          animate(panel, { height: [null, '240px'] }, { spring: 'fast-spatial' }); // null: from here
          panel.style.height = '240px'; // after it, or the panel is there already

          // Or change the state, and name what should move.
          transition(card, ['border-radius', 'width'], () => card.classList.toggle('open'));
          `,
        ),
      )}
      <p>
        Browsers move things a little ahead of the layout. If something moves while its neighbour
        changes its size, and the edge between them should stand still, set
        <code>sync: true</code>. The two then stay together in Chromium and WebKit, on a busy page
        too. If one element does both, that happens by itself.
      </p>
    </section>

    <section aria-labelledby="in-css">
      <h3 id="in-css"><a href="#in-css">In CSS</a></h3>
      <p>
        The same springs are tokens with a duration and an easing. Effects springs are for colour
        and opacity, spatial springs for everything that has a place or a size.
      </p>
      ${codeBlock(
        snippet(
          'css',
          `
          .card {
            transition:
              border-radius var(--md-sys-motion-spring-fast-spatial),
              background-color var(--md-sys-motion-spring-default-effects);
          }
          `,
        ),
      )}
    </section>

    <section aria-labelledby="reduced-motion">
      <h3 id="reduced-motion"><a href="#reduced-motion">Reduced motion</a></h3>
      <p>
        For people who ask their system for less motion, everything is in its place at once, and
        only fades remain. That holds for the functions here as well as for the components.
      </p>
    </section>
  `,
});

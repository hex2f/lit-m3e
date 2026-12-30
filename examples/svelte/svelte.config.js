/** @type {import('@sveltejs/vite-plugin-svelte').SvelteConfig} */
export default {
  compilerOptions: {
    // Svelte does not know that the elements bring their roles and keys along.
    warningFilter: ({ code, message }) => !(code.startsWith('a11y') && message.includes('<m3e-')),
  },
};

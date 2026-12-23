// Every page has these fonts. The browser gets them together with the script that needs them, and
// not only once it has found them in the style sheet.
const FONTS = [
  'material-symbols-rounded-latin-full-normal',
  'roboto-flex-latin-wdth-normal',
  'roboto-latin-wdth-normal',
];

export function fontPreload() {
  let base = '/';
  return {
    name: 'font-preload',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(_, { bundle }) {
        return FONTS.map((font) => {
          const file = Object.keys(bundle).find((name) => name.includes(`/${font}`));
          if (!file) throw new Error(`There is no ${font} in the build`);
          return {
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: base + file,
              crossorigin: true,
            },
            injectTo: 'head',
          };
        });
      },
    },
  };
}

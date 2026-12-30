/**
 * Waits for fonts, so that text does not change its width right after it shows. Not for long: on a
 * slow connection the page goes ahead with what the system has.
 */
export const fontsReady = (...fonts: string[]) =>
  Promise.race([
    Promise.all(fonts.map((font) => document.fonts.load(font))).catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, 1200)),
  ]);

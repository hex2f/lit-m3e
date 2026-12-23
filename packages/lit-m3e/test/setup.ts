import roboto from '@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2?url';
import { userEvent } from 'vitest/browser';

// Without it, text is as wide as the font that the system has instead.
const font = new FontFace('Roboto', `url(${roboto})`, { weight: '100 900' });
document.fonts.add(await font.load());

// The mouse is where the last file has left it, and would hover what appears there.
const corner = document.createElement('div');
corner.style.cssText = 'position: fixed; inset: auto 0 0 auto; width: 4px; height: 4px';
document.body.append(corner);
await userEvent.hover(corner);
corner.remove();

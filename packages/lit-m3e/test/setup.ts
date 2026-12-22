import { userEvent } from 'vitest/browser';

// The mouse is where the last file has left it, and would hover what appears there.
const corner = document.createElement('div');
corner.style.cssText = 'position: fixed; inset: auto 0 0 auto; width: 4px; height: 4px';
document.body.append(corner);
await userEvent.hover(corner);
corner.remove();

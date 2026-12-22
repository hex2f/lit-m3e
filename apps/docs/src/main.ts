/**
 * Two modes. `/#/button` is the documentation. `/?bare=button&demo=0` shows only the demos, for
 * screenshots: also `theme=dark`, `dir=rtl`, `palette=green`, `contrast=high`, `motion=standard`.
 */
const params = new URLSearchParams(location.search);
const root = document.documentElement;
if (params.has('theme')) root.dataset.theme = params.get('theme')!;
if (params.has('dir')) root.dir = params.get('dir')!;
if (params.has('lang')) root.lang = params.get('lang')!;
if (params.has('palette')) root.dataset.palette = params.get('palette')!;
if (params.has('contrast')) root.dataset.contrast = params.get('contrast')!;
if (params.has('motion')) root.dataset.motion = params.get('motion')!;

if (params.has('bare')) await import('./bare.js');
else await import('./site.js');

export {};

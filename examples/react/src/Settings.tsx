import 'lit-m3e/jsx';
import 'lit-m3e/switch';
import { List } from 'lit-m3e/react/list';
import { ListItem } from 'lit-m3e/react/list-item';
import { Slider } from 'lit-m3e/react/slider';
import { applyTheme, clearTheme } from 'lit-m3e/theme';
import { useEffect, useState } from 'react';

const COLORS = { Violet: '', Teal: '#006a6a', Orange: '#c25e00', Pink: '#c2185b', Blue: '#0b57d0' };
const root = document.documentElement;

export function Settings() {
  const [color, setColor] = useState(() => localStorage.getItem('color') ?? '');
  const [dark, setDark] = useState(root.dataset['theme'] === 'dark');

  useEffect(() => {
    localStorage.setItem('color', color);
  }, [color]);

  const pick = (source: string) => {
    setColor(source);
    if (source) void applyTheme(root, { source, variant: 'expressive', crossfade: true });
    else void clearTheme(root, { crossfade: true });
  };

  return (
    <List variant="segmented" aria-label="Settings">
      <ListItem>
        Colour
        <div slot="trailing" className="swatches">
          {Object.entries(COLORS).map(([name, value]) => (
            <button
              key={name}
              aria-label={name}
              aria-pressed={color === value}
              style={{ background: value || '#6750a4' }}
              onClick={() => pick(value)}
            />
          ))}
        </div>
      </ListItem>
      <ListItem supportingText="Otherwise like the system">
        Dark
        {/* The plain tag works just as well. */}
        <m3e-switch
          slot="trailing"
          aria-label="Dark"
          checked={dark}
          onchange={(event) => {
            const { checked } = event.currentTarget;
            setDark(checked);
            if (checked) root.dataset['theme'] = 'dark';
            else delete root.dataset['theme'];
          }}
        />
      </ListItem>
      <ListItem>
        Text size
        <Slider
          slot="trailing"
          className="size"
          aria-label="Text size"
          min={14}
          max={22}
          step={2}
          stops
          value={parseFloat(getComputedStyle(root).fontSize)}
          onChange={(event) => (root.style.fontSize = `${event.currentTarget.value}px`)}
        />
      </ListItem>
    </List>
  );
}

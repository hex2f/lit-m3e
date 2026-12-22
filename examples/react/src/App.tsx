import { pageTransition } from 'lit-m3e/motion';
import { AppBar } from 'lit-m3e/react/app-bar';
import { Fab } from 'lit-m3e/react/fab';
import { Icon } from 'lit-m3e/react/icon';
import { NavigationBar } from 'lit-m3e/react/navigation-bar';
import { NavigationItem } from 'lit-m3e/react/navigation-item';
import { NavigationRail } from 'lit-m3e/react/navigation-rail';
import { applyTheme } from 'lit-m3e/theme';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { NewTask } from './NewTask.js';
import { Settings } from './Settings.js';
import { TaskList } from './TaskList.js';
import { useTasks } from './tasks.js';

const SCREENS = {
  tasks: { label: 'Errands', icon: 'checklist' },
  settings: { label: 'Settings', icon: 'settings' },
} as const;
type Screen = keyof typeof SCREENS;

const saved = localStorage.getItem('color');
if (saved) void applyTheme(document.documentElement, { source: saved, variant: 'expressive' });

export function App() {
  const [screen, setScreen] = useState<Screen>('tasks');
  const [tasks, dispatch] = useTasks();
  const [adding, setAdding] = useState<HTMLElement | null>(null);
  const main = useRef<HTMLElement>(null);

  const go = (event: { currentTarget: { value: string } }) => {
    const next = event.currentTarget.value as Screen;
    // Only what is in the region fades over. The navigation stays where it is.
    void pageTransition(() => flushSync(() => setScreen(next)), { region: main.current! });
  };

  const items = Object.entries(SCREENS).map(([name, { label, icon }]) => (
    <NavigationItem
      key={name}
      value={name}
      badge={name === 'tasks' ? tasks.filter((task) => !task.done).length || undefined : undefined}
    >
      <Icon slot="icon">{icon}</Icon>
      {label}
    </NavigationItem>
  ));

  return (
    <>
      <div className="shell">
        <NavigationRail menu value={screen} aria-label="Main" onChange={go}>
          <Fab slot="fab" onClick={(event) => setAdding(event.currentTarget)}>
            <Icon slot="icon">add</Icon>
            New errand
          </Fab>
          {items}
        </NavigationRail>
        <main ref={main}>
          <AppBar size="large" headline={SCREENS[screen].label} />
          <div className="content">
            {screen === 'tasks' ? <TaskList tasks={tasks} dispatch={dispatch} /> : <Settings />}
          </div>
        </main>
      </div>
      {screen === 'tasks' && (
        <Fab
          className="floating"
          size="m"
          aria-label="New errand"
          onClick={(event) => setAdding(event.currentTarget)}
        >
          <Icon slot="icon">add</Icon>
        </Fab>
      )}
      <NavigationBar value={screen} aria-label="Main" onChange={go}>
        {items}
      </NavigationBar>
      <NewTask
        open={!!adding}
        from={adding}
        onAdd={(task) => dispatch({ type: 'add', task })}
        onClose={() => setAdding(null)}
      />
    </>
  );
}

import { autoLayout } from 'lit-m3e/motion';
import { Checkbox } from 'lit-m3e/react/checkbox';
import { Chip } from 'lit-m3e/react/chip';
import { ChipSet } from 'lit-m3e/react/chip-set';
import { CircularProgress } from 'lit-m3e/react/circular-progress';
import { Icon } from 'lit-m3e/react/icon';
import { IconButton } from 'lit-m3e/react/icon-button';
import { List } from 'lit-m3e/react/list';
import { ListItem } from 'lit-m3e/react/list-item';
import { ListItemAction } from 'lit-m3e/react/list-item-action';
import { Shape } from 'lit-m3e/react/shape';
import { snackbar } from 'lit-m3e/snackbar';
import { useState } from 'react';
import { dueText, LISTS, type ListName, type Task, type useTasks } from './tasks.js';

interface Props {
  tasks: Task[];
  dispatch: ReturnType<typeof useTasks>[1];
}

export function TaskList({ tasks, dispatch }: Props) {
  const [filter, setFilter] = useState<ListName | null>(null);
  const shown = tasks
    .filter((task) => !filter || task.list === filter)
    .toSorted((a, b) => Number(a.done) - Number(b.done));
  const done = shown.filter((task) => task.done).length;

  const remove = (task: Task) => {
    const at = tasks.indexOf(task);
    dispatch({ type: 'remove', id: task.id });
    snackbar(`Deleted “${task.title}”`, {
      action: 'Undo',
      onAction: () => dispatch({ type: 'add', task, at }),
    });
  };

  return (
    <>
      <div className="summary">
        <div>
          <strong>{shown.length - done || 'Nothing'}</strong> left to do
        </div>
        <CircularProgress wavy label="Done" value={shown.length ? done / shown.length : 1} />
      </div>

      <ChipSet aria-label="Lists" selection="single">
        {Object.entries(LISTS).map(([name, { label, icon }]) => (
          <Chip
            key={name}
            selected={filter === name}
            onChange={(event) =>
              setFilter(event.currentTarget.selected ? (name as ListName) : null)
            }
          >
            <Icon slot="icon">{icon}</Icon>
            {label}
          </Chip>
        ))}
      </ChipSet>

      {/* One line for the motion: items glide when they are added, removed, sorted or filtered. */}
      <List variant="segmented" aria-label="Tasks" ref={autoLayout}>
        {shown.map((task) => (
          <ListItem
            key={task.id}
            className={task.done ? 'done' : ''}
            supportingText={[dueText(task.due), LISTS[task.list].label].filter(Boolean).join(' · ')}
          >
            <Checkbox
              slot="leading"
              aria-label={task.title}
              checked={task.done}
              onChange={(event) =>
                dispatch({ type: 'toggle', id: task.id, done: event.currentTarget.checked })
              }
            />
            <span className="title">{task.title}</span>
            <IconButton
              slot="trailing"
              variant="standard"
              size="s"
              aria-label={`Delete ${task.title}`}
              onClick={() => remove(task)}
            >
              <Icon>delete</Icon>
            </IconButton>
            <ListItemAction slot="swipe-actions" aria-label="Delete" onClick={() => remove(task)}>
              <Icon>delete</Icon>
            </ListItemAction>
          </ListItem>
        ))}
      </List>

      {!shown.length && (
        <div className="empty">
          <Shape name="very-sunny" spin />
          <p>All done. Go outside.</p>
        </div>
      )}
    </>
  );
}

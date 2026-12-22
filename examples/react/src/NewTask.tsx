import { Button } from 'lit-m3e/react/button';
import { ButtonGroup } from 'lit-m3e/react/button-group';
import { DatePicker } from 'lit-m3e/react/date-picker';
import { Dialog } from 'lit-m3e/react/dialog';
import { TextField } from 'lit-m3e/react/text-field';
import { useId, useState } from 'react';
import { LISTS, type ListName, type Task } from './tasks.js';

interface Props {
  open: boolean;
  /** The button it grows out of on small screens. */
  from: HTMLElement | null;
  onAdd: (task: Task) => void;
  onClose: () => void;
}

export function NewTask({ open, from, onAdd, onClose }: Props) {
  const form = useId();
  const [list, setList] = useState<ListName>('home');

  return (
    <Dialog
      open={open}
      fullscreen="compact"
      dialogRole="dialog"
      fromElement={from}
      onClosed={onClose}
      style={{ '--m3e-dialog-width': '420px' }}
    >
      <h2 slot="headline">New errand</h2>
      <form
        id={form}
        className="form"
        method="dialog"
        onSubmit={(event) => {
          const data = new FormData(event.currentTarget);
          onAdd({
            id: crypto.randomUUID(),
            title: String(data.get('title')),
            due: String(data.get('due') ?? ''),
            list,
            done: false,
          });
          event.currentTarget.reset();
        }}
      >
        <TextField name="title" label="What" required autoFocus variant="outlined" />
        <DatePicker name="due" label="When" variant="auto" fieldVariant="outlined" clearable />
        <ButtonGroup variant="connected" selection="single" required aria-label="List">
          {Object.entries(LISTS).map(([name, { label }]) => (
            <Button
              key={name}
              variant="tonal"
              value={name}
              selected={list === name}
              onChange={() => setList(name as ListName)}
            >
              {label}
            </Button>
          ))}
        </ButtonGroup>
      </form>
      <Button slot="actions" variant="text" data-close="">
        Cancel
      </Button>
      <Button slot="actions" variant="text" type="submit" form={form}>
        Add
      </Button>
    </Dialog>
  );
}

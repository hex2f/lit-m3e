import { useEffect, useReducer } from 'react';

export const LISTS = {
  home: { label: 'Home', icon: 'cottage' },
  work: { label: 'Work', icon: 'work' },
  garden: { label: 'Garden', icon: 'potted_plant' },
} as const;
export type ListName = keyof typeof LISTS;

export interface Task {
  id: string;
  title: string;
  list: ListName;
  /** ISO date, or empty. */
  due: string;
  done: boolean;
}

type Action =
  | { type: 'add'; task: Task; at?: number }
  | { type: 'remove'; id: string }
  | { type: 'toggle'; id: string; done: boolean };

const inDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('sv'); // Swedish dates are ISO dates.
};

const start: Task[] = [
  { id: 'a', title: 'Water the monstera', list: 'garden', due: inDays(0), done: false },
  { id: 'b', title: 'Send the invoice', list: 'work', due: inDays(1), done: false },
  { id: 'c', title: 'Fix the squeaky door', list: 'home', due: '', done: false },
  { id: 'd', title: 'Order seeds for spring', list: 'garden', due: inDays(6), done: false },
  { id: 'e', title: 'Book a table for Friday', list: 'home', due: inDays(0), done: true },
];

function reduce(tasks: Task[], action: Action): Task[] {
  switch (action.type) {
    case 'add':
      return tasks.toSpliced(action.at ?? 0, 0, action.task);
    case 'remove':
      return tasks.filter(({ id }) => id !== action.id);
    case 'toggle':
      return tasks.map((task) => (task.id === action.id ? { ...task, done: action.done } : task));
  }
}

const KEY = 'errands';

export function useTasks() {
  const [tasks, dispatch] = useReducer(reduce, null, () => {
    const saved = localStorage.getItem(KEY);
    return saved ? (JSON.parse(saved) as Task[]) : start;
  });
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(tasks)), [tasks]);
  return [tasks, dispatch] as const;
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const absolute = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' });

export function dueText(due: string) {
  if (!due) return '';
  const days = Math.round((Date.parse(due) - Date.parse(inDays(0))) / 86_400_000);
  const text = Math.abs(days) < 7 ? relative.format(days, 'day') : absolute.format(new Date(due));
  return text[0]!.toUpperCase() + text.slice(1);
}

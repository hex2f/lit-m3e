import type { ShapeName } from 'lit-m3e/shape';

export const TRAITS = {
  sun: { label: 'Likes sun', icon: 'sunny' },
  shade: { label: 'Fine in shade', icon: 'nights_stay' },
  easy: { label: 'Hard to kill', icon: 'verified' },
  pets: { label: 'Safe for pets', icon: 'pets' },
} as const;
export type Trait = keyof typeof TRAITS;

export interface Plant {
  id: string;
  name: string;
  latin: string;
  text: string;
  /** Days between two times of watering. */
  water: number;
  traits: Trait[];
  icon: string;
  shape: ShapeName;
  color: 'primary' | 'secondary' | 'tertiary';
}

export const PLANTS: Plant[] = [
  {
    id: 'monstera',
    name: 'Monstera',
    latin: 'Monstera deliciosa',
    text: 'Grows towards the light and gets holes in its leaves once it feels at home. Give it something to climb on.',
    water: 8,
    traits: ['easy'],
    icon: 'potted_plant',
    shape: '9-sided-cookie',
    color: 'primary',
  },
  {
    id: 'spider',
    name: 'Spider plant',
    latin: 'Chlorophytum comosum',
    text: 'Sends out long stems with small plants at the end. Put them in water, and you have the next one.',
    water: 6,
    traits: ['easy', 'pets', 'shade'],
    icon: 'grass',
    shape: 'soft-burst',
    color: 'tertiary',
  },
  {
    id: 'aloe',
    name: 'Aloe',
    latin: 'Aloe vera',
    text: 'Stores water in its leaves. It forgives a holiday, but not wet feet.',
    water: 18,
    traits: ['sun', 'easy'],
    icon: 'spa',
    shape: 'gem',
    color: 'secondary',
  },
  {
    id: 'calathea',
    name: 'Calathea',
    latin: 'Goeppertia orbifolia',
    text: 'Folds up its leaves in the evening and opens them in the morning. Needs humid air and soft water.',
    water: 4,
    traits: ['pets', 'shade'],
    icon: 'eco',
    shape: '4-leaf-clover',
    color: 'primary',
  },
  {
    id: 'orchid',
    name: 'Orchid',
    latin: 'Phalaenopsis',
    text: 'Flowers for months. Afterwards it looks as if it had given up, but it has not.',
    water: 9,
    traits: ['pets'],
    icon: 'local_florist',
    shape: 'flower',
    color: 'tertiary',
  },
  {
    id: 'cactus',
    name: 'Old lady cactus',
    latin: 'Mammillaria hahniana',
    text: 'White hair and a ring of pink flowers in spring. Hardly any water in winter.',
    water: 30,
    traits: ['sun', 'easy', 'pets'],
    icon: 'psychiatry',
    shape: 'very-sunny',
    color: 'secondary',
  },
];

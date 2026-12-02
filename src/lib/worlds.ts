/** World names for breadcrumbs (rule book Part 3, "Worlds at launch"). */
export const WORLD_NAMES = {
  machines: 'Machines',
  space: 'Space',
  body: 'Human body',
  molecules: 'Molecules',
  history: 'History and nature',
} as const;

export type WorldSlug = keyof typeof WORLD_NAMES;

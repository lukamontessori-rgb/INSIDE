/** Which version of the page the visitor asked for (rule book Part 3: `?view=text`). */
export type View = '3d' | 'text';

export function readView(search: string): View {
  return new URLSearchParams(search).get('view') === 'text' ? 'text' : '3d';
}

/** The same URL without `?view=text`, for the "Show the 3D model" link. Other parameters stay. */
export function withoutTextView(pathname: string, search: string, hash = ''): string {
  const params = new URLSearchParams(search);
  params.delete('view');
  const query = params.toString();
  return `${pathname}${query ? `?${query}` : ''}${hash}`;
}

/** The same URL with `?view=text`. */
export function withTextView(pathname: string, search: string): string {
  const params = new URLSearchParams(search);
  params.set('view', 'text');
  return `${pathname}?${params.toString()}`;
}

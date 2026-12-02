/**
 * Part map rules (rule book Part 6.3 step 3, Part 8.8).
 * A glTF node that has a mesh is a part, and its name MUST equal a part id in
 * the JSON. Every part in the JSON MUST have such a node. This is the same
 * rule scripts/check-model.ts uses at build time; the viewer checks again so
 * a broken file can never show a half-working object.
 */

/** The bit of a glTF JSON node this check needs. */
export interface GltfNodeInfo {
  name?: string;
  mesh?: number;
}

export interface PartMatch {
  /** Part ids in the JSON with no mesh node in the model. */
  missingInModel: string[];
  /** Mesh node names in the model with no part in the JSON. */
  missingInJson: string[];
  /** Number of mesh nodes that have no name at all. */
  unnamedMeshNodes: number;
  /** Mesh node names used more than once. */
  duplicateNames: string[];
}

export function matchParts(nodes: readonly GltfNodeInfo[], partIds: readonly string[]): PartMatch {
  const wanted = new Set(partIds);
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  let unnamedMeshNodes = 0;
  for (const node of nodes) {
    if (node.mesh === undefined) continue;
    const name = node.name ?? '';
    if (name === '') {
      unnamedMeshNodes += 1;
      continue;
    }
    if (seen.has(name)) duplicates.add(name);
    seen.add(name);
  }
  return {
    missingInModel: partIds.filter((id) => !seen.has(id)),
    missingInJson: [...seen].filter((name) => !wanted.has(name)),
    unnamedMeshNodes,
    duplicateNames: [...duplicates],
  };
}

export function isPerfectMatch(match: PartMatch): boolean {
  return (
    match.missingInModel.length === 0 &&
    match.missingInJson.length === 0 &&
    match.unnamedMeshNodes === 0 &&
    match.duplicateNames.length === 0
  );
}

/** One readable line per problem, for the console and for the error report. */
export function describeMismatch(match: PartMatch): string[] {
  return [
    ...match.missingInModel.map((id) => `part "${id}" is in the JSON but has no mesh node in the model`),
    ...match.missingInJson.map((name) => `mesh node "${name}" is in the model but has no part in the JSON`),
    ...(match.unnamedMeshNodes > 0 ? [`${match.unnamedMeshNodes} mesh node(s) have no name`] : []),
    ...match.duplicateNames.map((name) => `two mesh nodes are called "${name}"`),
  ];
}

/** Thrown when the model and the JSON disagree. The explorer shows the Error state. */
export class PartMapError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(`The model and the object JSON do not match:\n- ${problems.join('\n- ')}`);
    this.name = 'PartMapError';
    this.problems = problems;
  }
}

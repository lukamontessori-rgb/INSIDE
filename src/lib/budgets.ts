/**
 * 3D budgets per object (rule book Part 13.2). Hard limits (Golden rule 6).
 * 1 MB = 1,000,000 bytes here: the stricter reading of "MB".
 */
export interface ModelBudget {
  /** Compressed .glb file size. */
  bytes: number;
  /** Triangles visible at once (checked as the total in the file, an upper bound). */
  triangles: number;
  drawCalls: number;
  /** Largest texture side in pixels. */
  textureSize: number;
  /** GPU texture memory, estimated as uncompressed RGBA8 with mipmaps (an upper bound). */
  textureMemoryBytes: number;
}

export const MODEL_BUDGETS: Readonly<Record<'desktop' | 'phone', ModelBudget>> = {
  desktop: {
    bytes: 12_000_000,
    triangles: 1_500_000,
    drawCalls: 300,
    textureSize: 2048,
    textureMemoryBytes: 256_000_000,
  },
  phone: {
    bytes: 6_000_000,
    triangles: 500_000,
    drawCalls: 200,
    textureSize: 1024,
    textureMemoryBytes: 64_000_000,
  },
};

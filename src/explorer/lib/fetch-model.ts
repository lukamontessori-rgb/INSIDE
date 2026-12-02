/**
 * Downloads the .glb with real progress (rule book Part 4.2).
 * The total is the file size from the object JSON (`model.bytes`), which
 * check-model.ts keeps equal to the real file. Content-Length is not used:
 * if the host compresses the file in transit, it counts compressed bytes,
 * while the stream gives us the file's own bytes.
 */
export type ProgressHandler = (loaded: number, total: number) => void;

export async function fetchModel(
  url: string,
  expectedBytes: number,
  onProgress: ProgressHandler,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  const response = await fetch(url, signal ? { signal } : {});
  if (!response.ok) throw new Error(`Could not load the model: HTTP ${response.status}`);
  const total = expectedBytes;
  onProgress(0, total);
  if (!response.body) {
    const buffer = await response.arrayBuffer();
    onProgress(buffer.byteLength, total);
    return buffer;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress(loaded, total);
  }
  const out = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out.buffer;
}

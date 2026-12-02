/**
 * glTF loader with the Meshopt and KTX2 decoders (rule book Part 6.3 step 2).
 * No Draco and no CDN: three.js's KTX2Loader finds its Basis transcoder files
 * with `new URL(..., import.meta.url)`, so the build copies them into
 * /_astro/ with hashed names on our own site (Part 16.7).
 *
 * Both decoders are downloaded on demand, only when the model's own header
 * says it needs them: meshopt for `EXT_meshopt_compression` /
 * `KHR_meshopt_compression` (Part 8.7), KTX2 for `KHR_texture_basisu`
 * (Part 8.5). They load after the model, so they never delay the first view,
 * and they keep the island's first JavaScript inside the Part 13.1 budget.
 */
import type { WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const GLB_MAGIC = 0x46546c67; // "glTF"
const CHUNK_JSON = 0x4e4f534a; // "JSON"

/** The glTF JSON of a .glb (or a plain .gltf) file. */
export function readGltfJson(buffer: ArrayBuffer): { extensionsUsed?: string[] } {
  const view = new DataView(buffer);
  if (buffer.byteLength >= 20 && view.getUint32(0, true) === GLB_MAGIC) {
    const chunkLength = view.getUint32(12, true);
    if (view.getUint32(16, true) !== CHUNK_JSON) throw new Error('The .glb file does not start with a JSON chunk');
    return JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, chunkLength))) as {
      extensionsUsed?: string[];
    };
  }
  return JSON.parse(new TextDecoder().decode(buffer)) as { extensionsUsed?: string[] };
}

export function usesKtx2(json: { extensionsUsed?: string[] }): boolean {
  return json.extensionsUsed?.includes('KHR_texture_basisu') ?? false;
}

export function usesMeshopt(json: { extensionsUsed?: string[] }): boolean {
  const used = json.extensionsUsed ?? [];
  return used.includes('EXT_meshopt_compression') || used.includes('KHR_meshopt_compression');
}

export interface ModelLoader {
  loader: GLTFLoader;
  /** Stops the KTX2 workers, if any. Call when the 3D view goes away (Part 13.4 rule 3). */
  dispose: () => void;
}

export async function createModelLoader(renderer: WebGLRenderer, buffer: ArrayBuffer): Promise<ModelLoader> {
  const json = readGltfJson(buffer);
  const loader = new GLTFLoader();
  let dispose = () => {};
  if (usesMeshopt(json)) {
    const { MeshoptDecoder } = await import('three/examples/jsm/libs/meshopt_decoder.module.js');
    loader.setMeshoptDecoder(MeshoptDecoder);
  }
  if (usesKtx2(json)) {
    const { KTX2Loader } = await import('three/examples/jsm/loaders/KTX2Loader.js');
    const ktx2 = new KTX2Loader().detectSupport(renderer);
    loader.setKTX2Loader(ktx2);
    dispose = () => ktx2.dispose();
  }
  return { loader, dispose };
}

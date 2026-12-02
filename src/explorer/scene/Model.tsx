/**
 * The only component that reads the .glb structure (rule book Part 6.4).
 * Decodes the downloaded file, checks that every mesh node matches a part in
 * the JSON and the other way round (Part 6.3 step 3), and shows the model.
 * Any mismatch stops here with the Error state: never a half-working object.
 */
import { useThree } from '@react-three/fiber';
import { useCallback, useEffect, useState } from 'react';
import { Box3, type Object3D } from 'three';
import { createModelLoader } from '../lib/decoders.ts';
import { yieldToMain } from '../lib/yield.ts';
import { disposeObject } from '../lib/dispose.ts';
import { describeMismatch, isPerfectMatch, matchParts, PartMapError, type GltfNodeInfo } from '../lib/part-map.ts';
import { useExplorerStore } from '../store-context.ts';
import type { ExplorerData } from '../types.ts';
import { CameraRig } from './CameraRig.tsx';

interface Props {
  data: ExplorerData;
  buffer: ArrayBuffer;
  /** Poster capture: no smooth camera moves. */
  instant?: boolean;
}

interface Loaded {
  root: Object3D;
  /** Part id -> the node that is that part. Used by selection and the tools. */
  parts: Map<string, Object3D>;
  bounds: Box3;
}

export function Model({ data, buffer, instant = false }: Props) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  const store = useExplorerStore();
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    let cancelled = false;
    let root: Object3D | null = null;
    let disposeLoader = () => {};

    // Each heavy step in its own task (Part 13.1): decode, check, compile shaders.
    createModelLoader(gl, buffer)
      .then(async ({ loader, dispose }) => {
        disposeLoader = dispose;
        await yieldToMain();
        return loader.parseAsync(buffer, '');
      })
      .then(async (gltf) => {
        root = gltf.scene;
        if (cancelled) return;
        const partIds = data.parts.map((p) => p.id);
        // The raw glTF JSON, so the rule is exactly the one in scripts/check-model.ts.
        const json = gltf.parser.json as { nodes?: GltfNodeInfo[] };
        const match = matchParts(json.nodes ?? [], partIds);
        if (!isPerfectMatch(match)) throw new PartMapError(describeMismatch(match));

        const parts = new Map<string, Object3D>();
        for (const id of partIds) {
          const node = gltf.scene.getObjectByName(id);
          if (!node) throw new PartMapError([`part "${id}" could not be found in the loaded scene`]);
          parts.set(id, node);
        }
        await yieldToMain();
        // Compile the shaders before the first frame; where the browser supports
        // KHR_parallel_shader_compile this does not block the page.
        await gl.compileAsync(gltf.scene, camera, scene);
        await yieldToMain();
        if (cancelled) return;
        setLoaded({ root: gltf.scene, parts, bounds: new Box3().setFromObject(gltf.scene) });
        invalidate();
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        // Fail loudly (Part 6.3): the full list goes to the console for the builder.
        console.error(error);
        store.getState().fail(error instanceof PartMapError ? 'parts' : 'load');
      });

    return () => {
      cancelled = true;
      disposeLoader();
      if (root) disposeObject(root);
    };
  }, [buffer, camera, data, gl, invalidate, scene, store]);

  const onFitted = useCallback(() => {
    const state = store.getState();
    state.setReady();
    state.announce(`3D model ready: ${data.title}.`);
  }, [data.title, store]);

  if (!loaded) return null;
  return (
    <>
      <primitive object={loaded.root} />
      <CameraRig bounds={loaded.bounds} start={data.camera} onFitted={onFitted} instant={instant} />
    </>
  );
}

/**
 * The 3D canvas (rule book Part 6.3): downloads the model with progress,
 * renders on demand, handles a lost WebGL context, and turns key presses on
 * the canvas into camera commands (Part 4.3, 14.3).
 */
import { Canvas } from '@react-three/fiber';
import { useEffect, useState, type KeyboardEvent } from 'react';
import { NeutralToneMapping } from 'three';
import { keyToCameraCommand } from '../lib/camera-limits.ts';
import { fetchModel } from '../lib/fetch-model.ts';
import { maxPixelRatio } from '../lib/webgl.ts';
import { useExplorerStore } from '../store-context.ts';
import type { ExplorerData } from '../types.ts';
import { Model } from './Model.tsx';
import { Stage } from './Stage.tsx';

interface Props {
  data: ExplorerData;
  /** Poster capture (Part 8.9): fixed pixel ratio, readable pixels, no smooth moves. */
  capture?: boolean;
}

export const KEYS_HELP_ID = 'explorer-keys-help';

export function Viewer({ data, capture = false }: Props) {
  const store = useExplorerStore();
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    fetchModel(data.model.url, data.model.bytes, (loaded, total) => store.getState().setProgress(loaded, total), abort.signal)
      .then((result) => {
        store.getState().setPreparing();
        setBuffer(result);
      })
      .catch((error: unknown) => {
        if (abort.signal.aborted) return;
        console.error(error);
        store.getState().fail('load');
      });
    return () => abort.abort();
  }, [data, store]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const command = keyToCameraCommand(event.key, event.shiftKey);
    if (!command) return;
    event.preventDefault();
    store.getState().sendCamera(command);
  };

  return (
    <div
      className="explorer__canvas"
      // Part 14.3: the canvas can be focused and says what it is and how to use it.
      tabIndex={0}
      role="application"
      aria-label={`3D model: ${data.title}. Use the arrow keys to turn it, plus and minus to zoom.`}
      aria-describedby={KEYS_HELP_ID}
      onKeyDown={onKeyDown}
    >
      <Canvas
        frameloop="demand"
        dpr={capture ? 1 : [1, maxPixelRatio()]}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: capture }}
        camera={{ fov: 35, position: data.camera.position }}
        onCreated={({ gl }) => {
          gl.toneMapping = NeutralToneMapping; // Part 5.6: neutral tone map for every object
          // Part 13.4 rule 4: a lost context shows the Error state, never a frozen canvas.
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            store.getState().fail('context-lost');
          });
        }}
      >
        <Stage />
        {buffer && <Model data={data} buffer={buffer} instant={capture} />}
      </Canvas>
    </div>
  );
}

/**
 * Light (rule book Part 5.6). Temporary: three.js's RoomEnvironment, made in
 * code, until the Poly Haven 1k studio map is added with its licence record.
 * Plus one soft key light. No real-time shadows.
 */
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { PMREMGenerator, type Texture } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function Stage() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    let envMap: Texture | null = null;
    // Its own task, after the canvas is set up: making the map renders the room many times.
    const timer = setTimeout(() => {
      const pmrem = new PMREMGenerator(gl);
      const room = new RoomEnvironment();
      envMap = pmrem.fromScene(room, 0.04).texture;
      room.dispose();
      pmrem.dispose();
      scene.environment = envMap;
      invalidate();
    }, 0);
    return () => {
      clearTimeout(timer);
      scene.environment = null;
      envMap?.dispose();
    };
  }, [gl, scene, invalidate]);

  return <directionalLight position={[3, 5, 4]} intensity={1.2} />;
}

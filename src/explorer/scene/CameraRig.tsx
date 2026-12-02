/**
 * Camera (rule book Parts 4.2, 4.3, 5.4): CameraControls with the zoom and
 * floor limits, the start view fitted with 10% padding, and the keyboard and
 * toolbar commands from the store.
 */
import { CameraControls, CameraControlsImpl } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { MathUtils, type Box3, type PerspectiveCamera } from 'three';
import { cameraLimits, fitView, KEY_PAN_FACTOR, KEY_ROTATE_DEG, type CameraCommand } from '../lib/camera-limits.ts';
import { prefersReducedMotion } from '../lib/webgl.ts';
import { useExplorerStore } from '../store-context.ts';
import type { Vec3 } from '../types.ts';

interface Props {
  bounds: Box3;
  start: { position: Vec3; target: Vec3 };
  /** Called once, when the start view is in place. */
  onFitted: () => void;
  /** Poster capture: no smooth moves. */
  instant?: boolean;
}

const { ACTION } = CameraControlsImpl;

export function CameraRig({ bounds, start, onFitted, instant = false }: Props) {
  const ref = useRef<CameraControlsImpl>(null);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  const store = useExplorerStore();
  const box = useMemo(() => ({ min: bounds.min.toArray(), max: bounds.max.toArray() }), [bounds]);
  const limits = useMemo(() => cameraLimits(box), [box]);

  useEffect(() => {
    const controls = ref.current;
    if (!controls) return;
    // Part 5.4: with reduced motion on, the camera jumps instead of flying.
    const smooth = () => !instant && !prefersReducedMotion();

    camera.near = limits.near;
    camera.far = limits.far;
    camera.updateProjectionMatrix();
    controls.minDistance = limits.minDistance;
    controls.maxDistance = limits.maxDistance;
    controls.maxPolarAngle = limits.maxPolarAngle;
    controls.setBoundary(bounds);
    controls.dollyToCursor = false; // zoom distance is measured from the target (Part 4.3)

    const fitStartView = async (animate: boolean) => {
      // The canvas may have changed size since the last fit, so work it out each time.
      const view = fitView(box, start, camera.fov, camera.aspect);
      await controls.setLookAt(...view.position, ...view.target, animate);
    };

    const run = (command: CameraCommand) => {
      const animate = smooth();
      if (command.kind === 'rotate') {
        const step = KEY_ROTATE_DEG * MathUtils.DEG2RAD;
        void controls.rotate(-command.dx * step, -command.dy * step, animate);
      } else if (command.kind === 'pan') {
        const step = KEY_PAN_FACTOR * limits.size;
        void controls.truck(-command.dx * step, -command.dy * step, animate);
      } else if (command.kind === 'zoom') {
        void controls.dollyTo(controls.distance * command.factor, animate);
      } else {
        void fitStartView(animate);
      }
      invalidate();
    };

    let cancelled = false;
    // The first fit is a jump: the poster is still showing, and the model fades in already framed.
    void fitStartView(false).then(() => {
      if (cancelled) return;
      invalidate();
      onFitted();
    });

    const unsubscribe = store.subscribe((state, previous) => {
      if (state.camera && state.camera !== previous.camera) run(state.camera.command);
    });

    // Part 4.3: Shift + drag pans with the mouse.
    const setLeftButton = (event: KeyboardEvent) => {
      controls.mouseButtons.left = event.shiftKey ? ACTION.TRUCK : ACTION.ROTATE;
    };
    const resetLeftButton = () => {
      controls.mouseButtons.left = ACTION.ROTATE;
    };
    window.addEventListener('keydown', setLeftButton);
    window.addEventListener('keyup', setLeftButton);
    window.addEventListener('blur', resetLeftButton);

    return () => {
      cancelled = true;
      unsubscribe();
      window.removeEventListener('keydown', setLeftButton);
      window.removeEventListener('keyup', setLeftButton);
      window.removeEventListener('blur', resetLeftButton);
    };
  }, [bounds, box, camera, instant, invalidate, limits, onFitted, start, store]);

  return <CameraControls ref={ref} makeDefault />;
}

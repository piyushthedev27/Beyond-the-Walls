import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Line, LineBasicMaterial } from 'three';
import { runtime } from '../game/runtime';
export function GrappleCable({ side = 'left' }: { side?: 'left' | 'right' }) {
  const line = useMemo(() => {
    const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(new Float32Array(6), 3));
    const object = new Line(geometry, new LineBasicMaterial({ color: side === 'left' ? '#e5bf6c' : '#67ddf2' })); object.frustumCulled = false; return object;
  }, [side]);
  useEffect(() => () => { line.geometry.dispose(); line.material.dispose(); }, [line]);
  useFrame(() => {
    const sim = runtime.simulation, hook = side === 'left' ? sim?.hook : sim?.hookRight;
    line.visible = !!hook?.anchor && (hook.attached || hook.state === 'LAUNCHING' || hook.state === 'TRAVELING');
    if (!sim || !hook || !line.visible) return;
    const end = hook.attached ? hook.anchor!.point : hook.tip;
    const attr = line.geometry.getAttribute('position') as BufferAttribute;
    const a = runtime.phase === 'PLAYING' ? runtime.clock.alpha : 1;
    attr.setXYZ(0, (side === 'left' ? -0.12 : 0.12) + sim.previous.x + (sim.position.x - sim.previous.x) * a, sim.previous.y + (sim.position.y - sim.previous.y) * a, sim.previous.z + (sim.position.z - sim.previous.z) * a);
    attr.setXYZ(1, end.x, end.y, end.z); attr.needsUpdate = true;
  });
  return <primitive object={line} />;
}


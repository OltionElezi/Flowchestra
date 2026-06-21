/**
 * A room as a colored cube with a floating label. Interaction model:
 *   • quick tap            → select the room (opens the info sidebar)   [any role]
 *   • press-and-hold 450ms → "lift" the room, then drag to move it      [admin]
 *   • drag on empty space  → orbit the camera (handled by OrbitControls)
 *
 * The drag fix: OrbitControls uses NATIVE canvas listeners that R3F's stopPropagation
 * can't stop, so we disable controls the instant a cube is pressed (admin) and re-enable
 * on release. Dragging updates the mesh position imperatively (no per-move React render).
 */
import { useEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { CELL, GREY, cubeHeight, worldX, worldZ, type Room3D } from './layout';

const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const HOLD_MS = 450;   // press-and-hold before a room is pickable
const TAP_MS = 250;    // up within this (and barely moved) = a tap → select
const TAP_PX = 6;
const DRAG_PX = 8;
const LIFT = 0.6;
const tmpV3 = new THREE.Vector3();
const tmpV2 = new THREE.Vector2();

interface Props {
  room: Room3D & { posX: number; posZ: number };
  canEdit: boolean;
  accent: string;
  selected: boolean;
  onSelect: (id: string) => void;
  onMove: (id: string, posX: number, posZ: number) => void;
}

export function RoomCube({ room, canEdit, accent, selected, onSelect, onMove }: Props) {
  const { camera, raycaster, gl, controls } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const posRef = useRef({ posX: room.posX, posZ: room.posZ });
  const cleanupRef = useRef<() => void>(() => {});
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const h = cubeHeight(room.capacity);
  const w = (room.sizeW ?? 2) * (CELL * 0.45);
  const d = (room.sizeD ?? 2) * (CELL * 0.45);
  const color = room.color ?? GREY;
  const ctrl = controls as unknown as { enabled: boolean } | null;

  // Place from props whenever not actively dragging (initial, post-persist, generate).
  useEffect(() => {
    if (dragging) return;
    posRef.current = { posX: room.posX, posZ: room.posZ };
    groupRef.current?.position.set(worldX(room.posX), h / 2, worldZ(room.posZ));
  }, [room.posX, room.posZ, h, dragging]);
  useEffect(() => () => cleanupRef.current(), []);

  const moveToPointer = (ev: PointerEvent) => {
    const r = gl.domElement.getBoundingClientRect();
    tmpV2.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(tmpV2, camera);
    if (raycaster.ray.intersectPlane(GROUND, tmpV3)) {
      const posX = Math.round(tmpV3.x / CELL), posZ = Math.round(tmpV3.z / CELL);
      posRef.current = { posX, posZ };
      groupRef.current?.position.set(worldX(posX), h / 2 + LIFT, worldZ(posZ));
    }
  };

  const onPointerDown = (e: { stopPropagation: () => void; clientX: number; clientY: number; pointerId: number }) => {
    e.stopPropagation();
    if (canEdit && ctrl) ctrl.enabled = false; // block camera orbit while interacting a cube
    try { gl.domElement.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const startX = e.clientX, startY = e.clientY, t0 = Date.now();
    let phase: 'pending' | 'moving' = 'pending';
    const timer = canEdit ? window.setTimeout(() => { phase = 'moving'; setDragging(true); }, HOLD_MS) : 0;

    const move = (ev: PointerEvent) => {
      if (phase === 'pending') {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > DRAG_PX) window.clearTimeout(timer);
        return;
      }
      moveToPointer(ev);
    };
    const up = (ev: PointerEvent) => {
      const dt = Date.now() - t0;
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (phase === 'moving') {
        setDragging(false);
        groupRef.current?.position.setY(h / 2);
        const p = posRef.current;
        if (p.posX !== room.posX || p.posZ !== room.posZ) onMove(room.id, p.posX, p.posZ);
      } else if (dt < TAP_MS && dist < TAP_PX) {
        onSelect(room.id);
      }
      if (ctrl) ctrl.enabled = true;
      finish();
    };
    const finish = () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      try { gl.domElement.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    };
    cleanupRef.current = finish;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const lit = dragging || selected;
  return (
    <group ref={groupRef}>
      <mesh
        onPointerDown={onPointerDown}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); gl.domElement.style.cursor = canEdit ? 'grab' : 'pointer'; }}
        onPointerOut={() => { setHovered(false); gl.domElement.style.cursor = 'auto'; }}
      >
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.05}
          emissive={lit ? accent : hovered ? color : '#000000'} emissiveIntensity={dragging ? 0.6 : selected ? 0.4 : hovered ? 0.15 : 0} />
      </mesh>
      <Html center distanceFactor={26} position={[0, h / 2 + 1.1, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{
          whiteSpace: 'nowrap', background: 'var(--surface-card)', border: `1px solid ${lit ? accent : 'var(--border-subtle)'}`,
          borderRadius: 6, padding: '3px 8px', boxShadow: 'var(--shadow-sm)', textAlign: 'center', fontFamily: 'var(--font-sans)',
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-strong)' }}>{room.tenantName ?? room.name}</div>
          <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>{room.name} · {room.capacity} pax</div>
        </div>
      </Html>
    </group>
  );
}

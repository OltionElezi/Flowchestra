/**
 * 3D scene for one floor: orbitable camera, a floor plate, and the floor's rooms as
 * draggable cubes. Lazy-loaded (three is heavy) so it only ships when Building mounts.
 */
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { FloorPlate } from './FloorPlate';
import { RoomCube } from './RoomCube';
import { resolvePositions, type Room3D } from './layout';

interface Props {
  rooms: Room3D[];
  canEdit: boolean;
  accent: string;
  selectedRoomId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, posX: number, posZ: number) => void;
}

export default function Scene3D({ rooms, canEdit, accent, selectedRoomId, onSelect, onMove }: Props) {
  const placed = resolvePositions(rooms);
  return (
    <Canvas camera={{ position: [18, 16, 18], fov: 45 }} dpr={[1, 2]} shadows={false} style={{ background: 'var(--surface-canvas)' }}>
      <ambientLight intensity={0.75} />
      <directionalLight position={[12, 22, 8]} intensity={0.75} />
      <FloorPlate accent={accent} />
      {placed.map((r) => (
        <RoomCube key={r.id} room={r} canEdit={canEdit} accent={accent} selected={selectedRoomId === r.id} onSelect={onSelect} onMove={onMove} />
      ))}
      <OrbitControls
        makeDefault
        enableDamping
        target={[0, 1, 0]}
        minDistance={8}
        maxDistance={70}
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI / 2.05}
      />
    </Canvas>
  );
}

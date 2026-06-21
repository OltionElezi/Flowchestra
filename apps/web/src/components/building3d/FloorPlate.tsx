/** The floor's ground plate + a faint grid. Also the visual base the cubes sit on. */
export function FloorPlate({ size = 60, accent }: { size?: number; accent: string }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow={false}>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color="#eef1f4" roughness={1} />
      </mesh>
      <gridHelper args={[size, size / 3, accent, '#d7dce2']} position={[0, 0, 0]} />
    </group>
  );
}

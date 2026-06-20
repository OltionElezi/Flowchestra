/**
 * Seed — intentionally EMPTY. Flowchestra ships with no demo data: a real building is
 * created via self-serve registration (POST /onboarding/register, first user = admin),
 * then floors, rooms, warehouses and inventory are entered through the app. Tests
 * self-register their own buildings, so nothing is seeded here.
 */
async function main() {
  console.log('→ Seed is empty by design. Register a building at the app to start.');
  console.log('  (Self-serve: the first registered user becomes the building admin.)');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

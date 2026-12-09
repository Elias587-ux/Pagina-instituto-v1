// Drops the throwaway e2e database so every run starts from a known state.
// Refuses to touch anything whose name does not end in "_test".
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;

async function main() {
  if (!uri) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const name = mongoose.connection.name;
  if (!name.endsWith('_test')) throw new Error(`Refusing to drop "${name}": not a *_test database`);
  await mongoose.connection.dropDatabase();
  console.info(`[e2e] Dropped database ${name}`);
}

main()
  .catch((err) => {
    console.error('[e2e]', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

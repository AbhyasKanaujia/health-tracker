import 'dotenv/config';
import { createApp } from './app.js';
import { connectDb } from './db.js';
import { createEntryRepository } from './repositories/entryRepository.js';
import { createEventBus } from './eventBus.js';

const { MONGODB_URI, MONGODB_DB = 'health_tracker', PORT = 4000 } = process.env;
if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Copy server/.env.example to server/.env and fill it in.');
  process.exit(1);
}

await connectDb(MONGODB_URI, MONGODB_DB);
const app = createApp({ entryRepository: createEntryRepository(), eventBus: createEventBus() });
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));

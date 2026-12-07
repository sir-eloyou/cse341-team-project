import { afterAll, beforeAll, beforeEach, inject } from 'vitest';
import { closeDb, connectToDb, getDb } from '../src/db/connect.js';
import { initializeDatabase } from '../src/db/initialize.js';
import User from '../src/models/schemas/users.js';
import Role from '../src/models/schemas/roles.js';
import bcrypt from "bcrypt";
import trip from '../src/models/schemas/trips.js';



const connectionString = inject('MONGODB_TEST_URI');

beforeAll(async () => {
  await connectToDb({
    connectionString,
    databaseName: 'kizuna-rail-test'
  });



  

  
});

beforeEach(async () => {
  const db = getDb();
  await db.dropDatabase();
  await initializeDatabase(db);
  await trip.createIndexes();
  const admin = await Role.findOne({name: "admin"})

  if (!admin) throw new Error('Default role not found');

  const passwordHash = await bcrypt.hash(process.env.ADMIN_TEST_PASSWORD, 12);
  await User.create({
    name : 'admin test',
    email : 'admin@test.com',
    passwordHash,
    role: admin._id
  });
});

afterAll(async () => {
  await closeDb();
});

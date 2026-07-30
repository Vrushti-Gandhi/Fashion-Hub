const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const dotenv = require('dotenv');
dotenv.config();

async function test() {
  try {
    console.log('Testing MongoMemoryServer fallback...');
    const mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    console.log('Memory Server URI:', uri);
    const conn = await mongoose.connect(uri);
    console.log('SUCCESSfully connected to Memory DB! Host:', conn.connection.host);
    process.exit(0);
  } catch (err) {
    console.error('ERROR:', err.message);
    process.exit(1);
  }
}
test();

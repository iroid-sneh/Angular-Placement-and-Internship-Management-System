require('dotenv').config();
const mongoose = require('mongoose');

async function fixAllIndexes() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/placement_db-angular';
    console.log('Connecting to:', uri);
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    for (let col of collections) {
      console.log(`Checking indexes for collection: ${col.name}`);
      const indexes = await db.collection(col.name).indexes();
      console.log(JSON.stringify(indexes, null, 2));
      
      // If collection has an email index but email is not in schema, it might cause issues
      // Especially if it's unique and contains duplicates (like multiple nulls)
      const emailIdx = indexes.find(idx => idx.name === 'email_1' || (idx.key && idx.key.email));
      if (emailIdx && col.name !== 'users') { // Keep users email index as it's required
        console.log(`Dropping email index ${emailIdx.name} from ${col.name} collection...`);
        await db.collection(col.name).dropIndex(emailIdx.name);
        console.log('Index dropped successfully');
      }
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixAllIndexes();

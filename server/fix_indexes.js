require('dotenv').config();
const mongoose = require('mongoose');

async function fixIndexes() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/placement_db-angular';
    console.log('Connecting to:', uri);
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    for (let col of collections) {
      if (col.name === 'students') {
        const indexes = await db.collection('students').indexes();
        console.log('Indexes for students:', JSON.stringify(indexes, null, 2));
        
        const hasEmailIndex = indexes.some(idx => idx.name === 'email_1' || (idx.key && idx.key.email));
        if (hasEmailIndex) {
          const idxToDrop = indexes.find(idx => idx.name === 'email_1' || (idx.key && idx.key.email)).name;
          console.log(`Dropping index ${idxToDrop} from students collection...`);
          await db.collection('students').dropIndex(idxToDrop);
          console.log('Index dropped successfully');
        } else {
          console.log('No email index found in students collection.');
        }
      }
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixIndexes();

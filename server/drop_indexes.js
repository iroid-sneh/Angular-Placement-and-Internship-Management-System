require('dotenv').config();
const mongoose = require('mongoose');

async function dropCompanyIndexes() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/placement_db-angular';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    try {
      console.log('Dropping all indexes from companies collection...');
      await db.collection('companies').dropIndexes();
      console.log('All indexes dropped from companies successfully');
    } catch (e) {
      console.log('No indexes to drop or collection doesn\'t exist in companies yet.');
    }

    try {
      console.log('Dropping all indexes from students collection just in case...');
      await db.collection('students').dropIndexes();
      console.log('All indexes dropped from students successfully');
    } catch (e) {
      console.log('No indexes to drop in students.');
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

dropCompanyIndexes();

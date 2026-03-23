const bcrypt = require('bcryptjs');

async function test() {
  try {
    console.log('Testing bcryptjs...');
    const salt = await bcrypt.genSalt(10);
    console.log('Salt generated:', salt);
    const hash = await bcrypt.hash('123456', salt);
    console.log('Hash generated:', hash);
    const match = await bcrypt.compare('123456', hash);
    console.log('Match result:', match);
  } catch (error) {
    console.error('Bcrypt error:', error);
  }
}

test();

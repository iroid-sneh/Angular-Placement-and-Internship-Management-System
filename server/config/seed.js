const bcrypt = require('bcryptjs');
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@gmail.com', role: 'admin' });

    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin@123', salt);

      await User.create({
        email: 'admin@gmail.com',
        password: hashedPassword,
        role: 'admin',
      });

      console.log('Default admin seeded successfully');
    } else {
      console.log('Admin already exists, skipping seed');
    }
  } catch (error) {
    console.error('Error seeding admin:', error.message);
  }
};

module.exports = seedAdmin;

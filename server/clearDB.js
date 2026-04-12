const mongoose = require('mongoose');
const User = require('./models/User');
const Complaint = require('./models/Complaint');

const MONGODB_URI = 'mongodb://localhost:27017/road_damage_db';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('🔗 Connected to MongoDB');
    
    // Delete all users
    const userResult = await User.deleteMany({});
    console.log(`✅ Deleted ${userResult.deletedCount} users`);
    
    // Delete all complaints
    const complaintResult = await Complaint.deleteMany({});
    console.log(`✅ Deleted ${complaintResult.deletedCount} complaints`);
    
    console.log('🎉 Database cleared successfully!');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err);
    process.exit(1);
  });

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Atlas ke liye ye options recommended hain
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    
    // Common errors ka solution print karo
    if (error.message.includes('ENOTFOUND')) {
      console.error('💡 Check: Is your cluster address correct in .env?');
    }
    if (error.message.includes('authentication')) {
      console.error('💡 Check: Username/Password correct hai .env mein?');
    }
    if (error.message.includes('IP')) {
      console.error('💡 Check: Atlas Network Access mein IP whitelist karo');
    }
    if (error.message.includes('ETIMEOUT')) {
      console.error('💡 Check: Internet connection & Atlas Network Access (0.0.0.0/0)');
    }
    
    process.exit(1);
  }
};

module.exports = connectDB;
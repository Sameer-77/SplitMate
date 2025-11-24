import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

console.log('\n🔍 Verbose MongoDB Connection Test\n');
console.log('='.repeat(70));

const uri = process.env.MONGODB_URI;

console.log('\n📋 Connection Details:');
console.log(`   URI Format: ${uri.substring(0, 30)}...`);
console.log(`   Protocol: ${uri.startsWith('mongodb+srv://') ? '✅ mongodb+srv://' : '❌ Wrong protocol'}`);

console.log('\n⏱️  Attempting connection (15 second timeout)...');
console.log('   This will show detailed error information if it fails.\n');

const startTime = Date.now();

mongoose
  .connect(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    retryWrites: true,
    w: 'majority'
  })
  .then(() => {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log('✅ SUCCESS! Connected to MongoDB!\n');
    console.log('📊 Connection Info:');
    console.log(`   Database: ${mongoose.connection.db.databaseName}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    console.log(`   Connection Time: ${elapsed}s`);
    console.log(`   Ready State: Connected\n`);
    console.log('🎉 Your MongoDB connection is working!');
    console.log('   You can now start your server with: npm run dev\n');
    process.exit(0);
  })
  .catch((error) => {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    console.error(`\n❌ CONNECTION FAILED (after ${elapsed}s)\n`);
    console.error('='.repeat(70));
    console.error('\n🔴 Error Type:', error.name);
    console.error('🔴 Error Message:', error.message);
    
    if (error.message.includes('whitelist')) {
      console.error('\n' + '='.repeat(70));
      console.error('🚨 IP WHITELIST ISSUE CONFIRMED\n');
      console.error('Your IP address is NOT whitelisted in MongoDB Atlas.\n');
      console.error('📍 Your Current IP: 157.48.162.168\n');
      console.error('✅ FIX THIS NOW:\n');
      console.error('1. Open: https://cloud.mongodb.com/v2#/security/network/list');
      console.error('2. Click "Add IP Address"');
      console.error('3. Click "Allow Access from Anywhere"');
      console.error('4. Click "Confirm"');
      console.error('5. WAIT 5 MINUTES (changes take time to propagate)');
      console.error('6. Verify status shows "Active" (green checkmark)');
      console.error('7. Run this test again\n');
    }
    
    if (error.message.includes('authentication')) {
      console.error('\n🚨 AUTHENTICATION ERROR\n');
      console.error('Check your username and password in the connection string.\n');
    }
    
    if (error.message.includes('timeout')) {
      console.error('\n🚨 CONNECTION TIMEOUT\n');
      console.error('Possible causes:');
      console.error('- Cluster is paused (check MongoDB Atlas)');
      console.error('- Network/firewall blocking connection');
      console.error('- IP whitelist not active yet (wait longer)\n');
    }
    
    console.error('='.repeat(70));
    console.error('\n💡 Quick Links:');
    console.error('   Network Access: https://cloud.mongodb.com/v2#/security/network/list');
    console.error('   Clusters: https://cloud.mongodb.com/v2#/clusters');
    console.error('   Database Users: https://cloud.mongodb.com/v2#/security/database/users\n');
    
    process.exit(1);
  });


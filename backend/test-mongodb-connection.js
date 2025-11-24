import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

console.log('🔍 MongoDB Connection Diagnostic Tool\n');
console.log('='.repeat(60));

// Check if MONGODB_URI exists
if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI is not set in .env file');
  process.exit(1);
}

const uri = process.env.MONGODB_URI;

// Analyze connection string (without exposing password)
console.log('\n📋 Connection String Analysis:');
const uriMatch = uri.match(/^mongodb\+srv:\/\/([^:]+):([^@]+)@([^/]+)\/([^?]+)/);
if (uriMatch) {
  const [, username, password, cluster, database] = uriMatch;
  console.log(`  ✅ Format: Correct`);
  console.log(`  ✅ Username: ${username}`);
  console.log(`  ✅ Password: ${'*'.repeat(password.length)} (${password.length} chars)`);
  console.log(`  ✅ Cluster: ${cluster}`);
  console.log(`  ✅ Database: ${database}`);
  
  // Check for special characters in password
  const specialChars = password.match(/[@#%&+=\/?]/g);
  if (specialChars) {
    console.log(`  ⚠️  WARNING: Password contains special characters: ${specialChars.join(', ')}`);
    console.log(`     These need to be URL-encoded!`);
  } else {
    console.log(`  ✅ Password: No special characters detected`);
  }
} else {
  console.log(`  ❌ Format: Incorrect or could not parse`);
}

// Check for common issues
console.log('\n🔍 Checking for common issues:');
if (uri.includes('"')) {
  console.log('  ❌ ERROR: Connection string has quotes - remove them!');
} else {
  console.log('  ✅ No quotes in connection string');
}

if (uri.includes(' ')) {
  console.log('  ❌ ERROR: Connection string has spaces - remove them!');
} else {
  console.log('  ✅ No spaces in connection string');
}

// Test connection
console.log('\n🔌 Attempting MongoDB connection...');
console.log('   (This may take 10-15 seconds)\n');

mongoose
  .connect(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
  })
  .then(() => {
    console.log('✅ SUCCESS! Connected to MongoDB!');
    console.log('\n📊 Connection Details:');
    console.log(`   Database: ${mongoose.connection.db.databaseName}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    console.log(`   Ready State: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Not Connected'}`);
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ CONNECTION FAILED\n');
    console.error('Error Details:');
    console.error(`   Type: ${error.name}`);
    console.error(`   Message: ${error.message}\n`);
    
    // Provide specific guidance based on error
    if (error.message.includes('whitelist') || error.message.includes('ENOTFOUND')) {
      console.error('🔴 IP WHITELIST ISSUE DETECTED\n');
      console.error('Action Required:');
      console.error('1. Go to: https://cloud.mongodb.com/v2#/security/network/list');
      console.error('2. Click "Add IP Address"');
      console.error('3. Click "Allow Access from Anywhere"');
      console.error('4. Wait 3-5 minutes for changes to take effect');
      console.error('5. Run this test again\n');
    }
    
    if (error.message.includes('authentication') || error.message.includes('bad auth')) {
      console.error('🔴 AUTHENTICATION ISSUE DETECTED\n');
      console.error('Action Required:');
      console.error('1. Verify username and password in connection string');
      console.error('2. Check Database Access in MongoDB Atlas');
      console.error('3. If password has special characters, URL-encode them');
      console.error('4. Consider creating a new user with simple password\n');
    }
    
    if (error.message.includes('timeout')) {
      console.error('🔴 CONNECTION TIMEOUT\n');
      console.error('Possible causes:');
      console.error('1. Cluster is paused - Resume it in MongoDB Atlas');
      console.error('2. Network/firewall blocking connection');
      console.error('3. IP whitelist not active yet (wait longer)');
      console.error('4. MongoDB Atlas service issues\n');
    }
    
    console.error('💡 Next Steps:');
    console.error('   1. Verify IP is whitelisted: https://cloud.mongodb.com/v2#/security/network/list');
    console.error('   2. Check cluster status: https://cloud.mongodb.com/v2#/clusters');
    console.error('   3. Verify database user: https://cloud.mongodb.com/v2#/security/database/users');
    console.error('   4. Get fresh connection string from Atlas Connect button\n');
    
    process.exit(1);
  });


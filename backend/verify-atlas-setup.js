import dotenv from 'dotenv';
import https from 'https';

dotenv.config();

console.log('🔍 MongoDB Atlas Setup Verification\n');
console.log('='.repeat(60));

// Get current IP
console.log('\n📡 Checking your current IP address...');
try {
  const ipResponse = await fetch('https://api.ipify.org');
  const currentIP = await ipResponse.text();
  console.log(`   Your Current IP: ${currentIP}`);
  console.log(`   ⚠️  Make sure THIS IP is whitelisted in MongoDB Atlas\n`);
} catch (error) {
  console.log('   Could not fetch IP address\n');
}

// Check connection string
if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in .env file');
  process.exit(1);
}

const uri = process.env.MONGODB_URI;
const uriMatch = uri.match(/mongodb\+srv:\/\/([^:]+):([^@]+)@([^/]+)/);

if (!uriMatch) {
  console.error('❌ Invalid connection string format');
  process.exit(1);
}

const [, username, , cluster] = uriMatch;

console.log('📋 Your MongoDB Atlas Details:');
console.log(`   Username: ${username}`);
console.log(`   Cluster: ${cluster}`);
console.log(`   Database: splitwise\n`);

console.log('✅ Action Items:\n');
console.log('1. Go to MongoDB Atlas Network Access:');
console.log('   https://cloud.mongodb.com/v2#/security/network/list\n');
console.log('2. Check if you see ONE of these in the list:');
console.log('   - 0.0.0.0/0 (Allow Access from Anywhere)');
console.log('   - Your current IP address (shown above)\n');
console.log('3. If NOT in the list:');
console.log('   - Click "Add IP Address"');
console.log('   - Click "Allow Access from Anywhere"');
console.log('   - Click "Confirm"');
console.log('   - Wait 3-5 minutes\n');
console.log('4. Verify status is "Active" (green checkmark), not "Pending"\n');
console.log('5. Check cluster status:');
console.log('   https://cloud.mongodb.com/v2#/clusters');
console.log('   - Should be "Running", not "Paused"\n');
console.log('6. After making changes, wait 3-5 minutes, then test:');
console.log('   node test-mongodb-connection.js\n');


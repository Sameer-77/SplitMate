import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

console.log('🔍 OpenAI API Connection Test\n');
console.log('='.repeat(60));

// Check if API key exists
if (!process.env.OPENAI_API_KEY) {
  console.error('❌ OPENAI_API_KEY is not set in .env file');
  console.error('\nTo fix:');
  console.error('1. Open backend/.env file');
  console.error('2. Add: OPENAI_API_KEY=sk-your-api-key-here');
  console.error('3. Get your API key from: https://platform.openai.com/api-keys\n');
  process.exit(1);
}

const apiKey = process.env.OPENAI_API_KEY;

// Check API key format
console.log('📋 API Key Check:');
if (apiKey.startsWith('sk-')) {
  console.log('  ✅ API Key format looks correct (starts with sk-)');
  console.log(`  ✅ API Key length: ${apiKey.length} characters`);
  console.log(`  ✅ API Key preview: ${apiKey.substring(0, 7)}...${apiKey.substring(apiKey.length - 4)}\n`);
} else {
  console.log('  ⚠️  API Key format might be incorrect (should start with sk-)');
  console.log(`  ⚠️  API Key preview: ${apiKey.substring(0, 10)}...\n`);
}

// Test OpenAI connection
console.log('🔌 Testing OpenAI API connection...');
console.log('   (This may take 10-15 seconds)\n');

try {
  const openai = new OpenAI({
    apiKey: apiKey,
  });

  // Make a simple test API call
  const startTime = Date.now();
  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo', // Using cheaper model for testing
    messages: [
      {
        role: 'user',
        content: 'Say "Hello, OpenAI API is working!" in one sentence.',
      },
    ],
    max_tokens: 20,
  });

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  
  console.log('✅ SUCCESS! OpenAI API is working!\n');
  console.log('📊 Response Details:');
  console.log(`   Model: ${response.model}`);
  console.log(`   Response: ${response.choices[0].message.content}`);
  console.log(`   Tokens used: ${response.usage.total_tokens}`);
  console.log(`   Response time: ${elapsed}s\n`);
  console.log('🎉 Your OpenAI API is configured correctly!');
  console.log('   AI features should work now.\n');
  
  process.exit(0);
} catch (error) {
  console.error('❌ OPENAI API TEST FAILED\n');
  console.error('='.repeat(60));
  console.error('\n🔴 Error Details:');
  console.error(`   Error Type: ${error.constructor.name}`);
  console.error(`   Error Message: ${error.message}\n`);
  
  if (error.status) {
    console.error(`   HTTP Status: ${error.status}`);
  }
  
  if (error.response) {
    console.error(`   API Response:`, error.response);
  }
  
  // Provide specific guidance based on error
  if (error.message.includes('Invalid API key') || error.message.includes('401')) {
    console.error('\n🚨 INVALID API KEY\n');
    console.error('Your OpenAI API key is invalid or incorrect.\n');
    console.error('✅ To fix:');
    console.error('1. Go to: https://platform.openai.com/api-keys');
    console.error('2. Create a new API key or copy an existing one');
    console.error('3. Update backend/.env file:');
    console.error('   OPENAI_API_KEY=sk-your-new-api-key-here');
    console.error('4. Restart your backend server\n');
  } else if (error.message.includes('insufficient_quota') || error.message.includes('429')) {
    console.error('\n🚨 INSUFFICIENT QUOTA / RATE LIMIT\n');
    console.error('Your OpenAI account has insufficient credits or hit rate limits.\n');
    console.error('✅ To fix:');
    console.error('1. Go to: https://platform.openai.com/account/billing');
    console.error('2. Add credits to your account');
    console.error('3. Check usage limits\n');
  } else if (error.message.includes('model') || error.message.includes('gpt-4')) {
    console.error('\n🚨 MODEL ACCESS ISSUE\n');
    console.error('You might not have access to the requested model (gpt-4).\n');
    console.error('✅ To fix:');
    console.error('1. Check if you have access to gpt-4 in your OpenAI account');
    console.error('2. Or update the code to use gpt-3.5-turbo instead');
    console.error('3. Check: https://platform.openai.com/account/limits\n');
  } else if (error.message.includes('network') || error.message.includes('timeout')) {
    console.error('\n🚨 NETWORK CONNECTION ISSUE\n');
    console.error('Could not connect to OpenAI API.\n');
    console.error('✅ To fix:');
    console.error('1. Check your internet connection');
    console.error('2. Check if OpenAI API is down: https://status.openai.com/');
    console.error('3. Try again in a few minutes\n');
  } else {
    console.error('\n💡 General Troubleshooting:');
    console.error('1. Verify API key is correct in backend/.env');
    console.error('2. Check OpenAI account status: https://platform.openai.com/account');
    console.error('3. Check API usage: https://platform.openai.com/usage');
    console.error('4. Check OpenAI status: https://status.openai.com/\n');
  }
  
  console.error('='.repeat(60));
  process.exit(1);
}


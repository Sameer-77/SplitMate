import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

console.log('🔍 Testing OpenAI Model Access\n');
console.log('='.repeat(60));

if (!process.env.OPENAI_API_KEY) {
  console.error('❌ OPENAI_API_KEY not set in .env');
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// List of models to test
const modelsToTest = [
  'gpt-4',
  'gpt-4-turbo',
  'gpt-4o',
  'gpt-4o-mini',
  'gpt-3.5-turbo',
];

console.log('Testing model access...\n');

const results = {};

for (const model of modelsToTest) {
  try {
    console.log(`Testing ${model}...`);
    const response = await openai.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'user',
          content: 'Say "OK"',
        },
      ],
      max_tokens: 5,
    });
    
    results[model] = {
      status: '✅ Available',
      response: response.choices[0].message.content,
    };
    console.log(`  ✅ ${model} - Available\n`);
  } catch (error) {
    if (error.status === 404 || error.message?.includes('not found')) {
      results[model] = {
        status: '❌ Not found',
        error: 'Model not found',
      };
      console.log(`  ❌ ${model} - Not found\n`);
    } else if (error.status === 403 || error.message?.includes('access')) {
      results[model] = {
        status: '❌ No access',
        error: error.message,
      };
      console.log(`  ❌ ${model} - No access\n`);
    } else {
      results[model] = {
        status: '❌ Error',
        error: error.message,
      };
      console.log(`  ❌ ${model} - Error: ${error.message}\n`);
    }
  }
}

console.log('\n' + '='.repeat(60));
console.log('\n📊 Model Access Summary:\n');

for (const [model, result] of Object.entries(results)) {
  console.log(`${result.status} ${model}`);
  if (result.error) {
    console.log(`   ${result.error}`);
  }
}

console.log('\n' + '='.repeat(60));

// Recommend best available model
const availableModels = Object.entries(results)
  .filter(([_, result]) => result.status.includes('✅'))
  .map(([model, _]) => model);

if (availableModels.length > 0) {
  console.log('\n✅ Available Models:');
  availableModels.forEach(model => console.log(`   - ${model}`));
  
  // Recommend the best one
  let recommended = 'gpt-3.5-turbo';
  if (availableModels.includes('gpt-4o')) {
    recommended = 'gpt-4o';
  } else if (availableModels.includes('gpt-4-turbo')) {
    recommended = 'gpt-4-turbo';
  } else if (availableModels.includes('gpt-4')) {
    recommended = 'gpt-4';
  } else if (availableModels.includes('gpt-4o-mini')) {
    recommended = 'gpt-4o-mini';
  } else if (availableModels.includes('gpt-3.5-turbo')) {
    recommended = 'gpt-3.5-turbo';
  }
  
  console.log(`\n💡 Recommended Model: ${recommended}`);
  console.log(`\nTo use this model, update backend/services/aiService.js`);
  console.log(`Replace 'gpt-4' with '${recommended}'\n`);
} else {
  console.log('\n❌ No models are available!');
  console.log('Check your API key and account status.\n');
}

process.exit(0);


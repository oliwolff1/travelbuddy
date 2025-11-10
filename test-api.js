// Quick test to verify Anthropic API key and available models
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');

// Read API key from .env.local
const envContent = fs.readFileSync('.env.local', 'utf8');
const apiKeyMatch = envContent.match(/ANTHROPIC_API_KEY=(.+)/);
const apiKey = apiKeyMatch ? apiKeyMatch[1].trim() : null;

const anthropic = new Anthropic({
  apiKey: apiKey,
});

async function testAPI() {
  try {
    console.log('Testing Anthropic API...');
    console.log('API Key:', process.env.ANTHROPIC_API_KEY ? 'Found (starts with: ' + process.env.ANTHROPIC_API_KEY.substring(0, 15) + '...)' : 'NOT FOUND');

    // Try a simple message
    const message = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 100,
      messages: [{
        role: 'user',
        content: 'Say hello'
      }]
    });

    console.log('\n✅ SUCCESS! API key works.');
    console.log('Model used:', 'claude-3-haiku-20240307');
    console.log('Response:', message.content[0].text);
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('Status:', error.status);
    console.error('Error details:', JSON.stringify(error.error, null, 2));
  }
}

testAPI();

// Check what Claude is actually returning
require('dotenv').config({ path: '.env.local' });
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

async function testClaudeResponse() {
  console.log('🧪 Testing Claude response format...\n');

  const message = await anthropic.messages.create({
    model: 'claude-3-haiku-20240307',
    max_tokens: 2000,
    messages: [
      {
        role: 'user',
        content: `Based on your knowledge, suggest 3 highly-rated restaurants in Paris. Budget: $.

Please provide detailed information about each restaurant including:
- Restaurant name
- Cuisine type
- Price range (using $ symbols)
- Neighborhood/area
- A brief 1-sentence description
- Website URL (if available)
- Image URL (provide a direct link to a photo if you know one, format: Image: https://...)

Format the response as a structured numbered list with clear sections for each restaurant. Focus on real, well-known establishments.`,
      },
    ],
  });

  let responseText = '';
  for (const block of message.content) {
    if (block.type === 'text') {
      responseText += block.text;
    }
  }

  console.log('📄 Claude Response:');
  console.log('═'.repeat(80));
  console.log(responseText);
  console.log('═'.repeat(80));
}

testClaudeResponse().catch(console.error);

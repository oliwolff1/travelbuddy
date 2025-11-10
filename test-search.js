// Quick test of the restaurant search API
const fetch = require('node-fetch');

async function testSearch() {
  console.log('🧪 Testing restaurant search API...\n');

  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [],
        preferences: {
          city: 'Paris',
          budget: '$',
          meals: ['lunch'],
          vibe: 'local'
        },
        stage: 'searching'
      })
    });

    const data = await response.json();

    if (response.ok) {
      console.log('✅ API Response received successfully!');
      console.log(`📊 Stage: ${data.stage}`);
      console.log(`🍽️  Restaurants found: ${data.restaurants?.length || 0}`);

      if (data.restaurants && data.restaurants.length > 0) {
        console.log('\n📸 Image URL check:');
        data.restaurants.slice(0, 3).forEach((r, i) => {
          console.log(`  ${i + 1}. ${r.name}`);
          console.log(`     Image: ${r.imageUrl || 'MISSING'}`);
          console.log(`     Website: ${r.website || 'MISSING'}`);
        });
      }
    } else {
      console.log('❌ API Error:', data.error || 'Unknown error');
    }
  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }
}

testSearch();

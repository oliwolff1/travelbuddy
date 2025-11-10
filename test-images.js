// Test image URLs with Unsplash
const fetch = require('node-fetch');

async function testImages() {
  console.log('🧪 Testing Unsplash images...\n');

  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [],
        preferences: {
          city: 'Tokyo', // Different city to bypass cache
          budget: '$$',
          meals: ['dinner'],
          vibe: 'popular'
        },
        stage: 'searching'
      })
    });

    const data = await response.json();

    if (response.ok && data.restaurants) {
      console.log('✅ Got', data.restaurants.length, 'restaurants\n');
      console.log('📸 Image URLs (should be Unsplash):');
      data.restaurants.slice(0, 5).forEach((r, i) => {
        console.log(`\n${i + 1}. ${r.name}`);
        console.log(`   ${r.imageUrl}`);
        console.log(`   Is Unsplash: ${r.imageUrl.includes('unsplash') ? '✅' : '❌'}`);
      });
    } else {
      console.log('❌ Error:', data.error);
    }
  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }
}

testImages();

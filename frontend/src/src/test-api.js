// تست ساده API ها
const API_BASE_URL = 'http://localhost:8000/api';

async function testAPIs() {
  console.log('🧪 شروع تست API ها...\n');
  
  const tests = [
    {
      name: 'Auth API',
      url: `${API_BASE_URL}/auth/`,
      method: 'GET'
    },
    {
      name: 'Designs API',
      url: `${API_BASE_URL}/designs/`,
      method: 'GET'
    },
    {
      name: 'Templates API',
      url: `${API_BASE_URL}/templates/`,
      method: 'GET'
    },
    {
      name: 'Orders API',
      url: `${API_BASE_URL}/orders/`,
      method: 'GET'
    },
    {
      name: 'Workshop API',
      url: `${API_BASE_URL}/workshop/`,
      method: 'GET'
    },
    {
      name: 'Sizes API',
      url: `${API_BASE_URL}/templates/sizes/`,
      method: 'GET'
    }
  ];
  
  for (const test of tests) {
    try {
      console.log(`🔍 تست ${test.name}...`);
      const response = await fetch(test.url, {
        method: test.method,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (response.ok) {
        console.log(`✅ ${test.name}: ${response.status} - OK`);
      } else {
        console.log(`❌ ${test.name}: ${response.status} - ${response.statusText}`);
      }
    } catch (error) {
      console.log(`💥 ${test.name}: خطا - ${error.message}`);
    }
  }
  
  console.log('\n🏁 تست API ها تمام شد!');
}

// اجرای تست
testAPIs();

// تست API های احراز هویت
const API_BASE_URL = 'http://localhost:8000/api';

async function testAuthAPIs() {
  console.log('🔐 شروع تست API های احراز هویت...\n');
  
  const tests = [
    {
      name: 'Auth Login',
      url: `${API_BASE_URL}/auth/login/`,
      method: 'POST',
      data: {
        username: 'admin',
        password: 'admin123'
      }
    },
    {
      name: 'Auth Users',
      url: `${API_BASE_URL}/auth/users/`,
      method: 'GET'
    },
    {
      name: 'Auth Roles',
      url: `${API_BASE_URL}/auth/roles/`,
      method: 'GET'
    }
  ];
  
  for (const test of tests) {
    try {
      console.log(`🔍 تست ${test.name}...`);
      
      const options = {
        method: test.method,
        headers: {
          'Content-Type': 'application/json',
        }
      };
      
      if (test.data) {
        options.body = JSON.stringify(test.data);
      }
      
      const response = await fetch(test.url, options);
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ ${test.name}: ${response.status} - OK`);
        if (test.name === 'Auth Login' && data.access) {
          console.log(`   🔑 Token دریافت شد: ${data.access.substring(0, 20)}...`);
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.log(`❌ ${test.name}: ${response.status} - ${response.statusText}`);
        if (errorData.detail) {
          console.log(`   📝 جزئیات: ${errorData.detail}`);
        }
      }
    } catch (error) {
      console.log(`💥 ${test.name}: خطا - ${error.message}`);
    }
  }
  
  console.log('\n🏁 تست API های احراز هویت تمام شد!');
}

// اجرای تست
testAuthAPIs();

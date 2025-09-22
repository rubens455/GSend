// Test script to verify Twilio configuration
// Run this with: node test-twilio.js

require('dotenv').config({ path: '.env.local' });

console.log('🔍 Testing Twilio Configuration...\n');

// Check required environment variables
const requiredVars = [
  'TWILIO_ACCOUNT_SID',
  'TWILIO_AUTH_TOKEN', 
  'TWILIO_PHONE_NUMBER',
  'BASE_URL'
];

console.log('📋 Environment Variables Check:');
requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    console.log(`✅ ${varName}: ${varName.includes('TOKEN') ? '***' + value.slice(-4) : value}`);
  } else {
    console.log(`❌ ${varName}: MISSING`);
  }
});

console.log('\n🔧 To fix missing variables:');
console.log('1. Create a .env.local file in your project root');
console.log('2. Add the missing environment variables');
console.log('3. Restart your development server');

console.log('\n📝 Example .env.local content:');
console.log('TWILIO_ACCOUNT_SID=your_account_sid_here');
console.log('TWILIO_AUTH_TOKEN=your_auth_token_here');
console.log('TWILIO_PHONE_NUMBER=+1234567890');
console.log('BASE_URL=http://localhost:3000');
console.log('SUPABASE_DB_URL=your_database_url_here');

console.log('\n💡 You can get your Twilio credentials from:');
console.log('https://console.twilio.com/');


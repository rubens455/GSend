// Simple Twilio test - run with: node test-twilio-simple.js

require('dotenv').config({ path: '.env.local' });

console.log('🔍 Testing Twilio Configuration...\n');

// Check environment variables
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

console.log('📋 Environment Variables:');
console.log('TWILIO_ACCOUNT_SID:', accountSid ? 'SET' : 'MISSING');
console.log('TWILIO_AUTH_TOKEN:', authToken ? 'SET' : 'MISSING');
console.log('TWILIO_PHONE_NUMBER:', fromNumber || 'MISSING');

if (!accountSid || !authToken || !fromNumber) {
  console.log('\n❌ Missing required environment variables!');
  console.log('Create a .env.local file with:');
  console.log('TWILIO_ACCOUNT_SID=your_account_sid');
  console.log('TWILIO_AUTH_TOKEN=your_auth_token');
  console.log('TWILIO_PHONE_NUMBER=+1234567890');
  process.exit(1);
}

console.log('\n✅ All environment variables are set!');
console.log('Now try adding a contact - the SMS should work.');


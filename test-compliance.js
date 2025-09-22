// Test script to verify compliance service
// Run this with: node test-compliance.js

require('dotenv').config({ path: '.env.local' });

console.log('🔍 Testing Compliance Service...\n');

// Check environment variables
console.log('📋 Environment Variables:');
console.log('BASE_URL:', process.env.BASE_URL || 'MISSING');
console.log('TWILIO_ACCOUNT_SID:', process.env.TWILIO_ACCOUNT_SID ? 'SET' : 'MISSING');
console.log('TWILIO_AUTH_TOKEN:', process.env.TWILIO_AUTH_TOKEN ? 'SET' : 'MISSING');
console.log('TWILIO_PHONE_NUMBER:', process.env.TWILIO_PHONE_NUMBER || 'MISSING');

// Test phone number formatting
function formatPhoneNumber(phoneNumber) {
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  if (cleaned.length === 10) {
    return `+1${cleaned}`;
  }
  
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+${cleaned}`;
  }
  
  if (phoneNumber.startsWith('+')) {
    return phoneNumber;
  }
  
  return `+1${cleaned}`;
}

console.log('\n📱 Phone Number Formatting Test:');
const testNumbers = ['5551234567', '15551234567', '+15551234567', '(555) 123-4567'];
testNumbers.forEach(num => {
  console.log(`${num} -> ${formatPhoneNumber(num)}`);
});

console.log('\n🔧 To fix issues:');
console.log('1. Ensure .env.local exists with all required variables');
console.log('2. Restart your development server');
console.log('3. Check console logs when adding a contact');


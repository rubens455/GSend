import { sendSMS } from './twilio';
import { formatPhoneNumber } from '../utils/phone';

export interface ComplianceMessage {
  contactId: number;
  phoneNumber: string;
  firstName?: string;
  lastName?: string;
  message: string;
  token?: string;
}

export async function sendComplianceRequest(contact: {
  id: number;
  phoneNumber: string;
  firstName?: string;
  lastName?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('🔍 Compliance service: Starting compliance request for contact:', contact);
    
    const name = contact.firstName || contact.lastName || 'there';
    const firstName = contact.firstName || 'there';
    
    // Create a compliance message
    const message = `Hi ${firstName}! You've been added to our SMS list. To receive messages, please reply YES to confirm your consent. Reply STOP to unsubscribe. Standard message rates apply.`;
    
    console.log('📝 Compliance service: Generated message:', message);
    console.log('📱 Compliance service: Sending to phone number:', contact.phoneNumber);
    
    // Send the compliance request
    const smsResponse = await sendSMS(
      contact.phoneNumber,
      message,
      `${process.env.BASE_URL}/api/webhooks/twilio`
    );

    console.log('📨 Compliance service: SMS response received:', smsResponse);

    if (smsResponse.status === 'failed') {
      console.error('❌ Compliance service: SMS failed:', smsResponse.errorMessage);
      return {
        success: false,
        error: smsResponse.errorMessage || 'Failed to send compliance request'
      };
    }

    console.log('✅ Compliance service: SMS sent successfully');
    return { success: true };
  } catch (error: any) {
    console.error('💥 Compliance service: Error sending compliance request:', error);
    return {
      success: false,
      error: error.message || 'Unknown error sending compliance request'
    };
  }
}

export function generateComplianceMessage(contact: {
  firstName?: string;
  lastName?: string;
}): string {
  const name = contact.firstName || contact.lastName || 'there';
  const firstName = contact.firstName || 'there';
  
  return `Hi ${firstName}! You've been added to our SMS list. To receive messages, please reply YES to confirm your consent. Reply STOP to unsubscribe. Standard message rates apply.`;
}

export function parseComplianceResponse(message: string): 'yes' | 'no' | 'stop' | 'unknown' {
  const normalized = message.toLowerCase().trim();
  
  if (normalized === 'yes' || normalized === 'y') {
    return 'yes';
  }
  
  if (normalized === 'no' || normalized === 'n') {
    return 'no';
  }
  
  if (normalized === 'stop' || normalized === 'unsubscribe') {
    return 'stop';
  }
  
  return 'unknown';
} 
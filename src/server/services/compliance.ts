import { sendSMS } from './twilio';
import { db } from '@/shared/drizzle';
import { messages } from '@/shared/schema';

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
    console.log('🔍 Compliance service: Contact ID:', contact.id);
    console.log('🔍 Compliance service: Phone Number:', contact.phoneNumber);
    console.log('🔍 Compliance service: First Name:', contact.firstName);
    console.log('🔍 Compliance service: Last Name:', contact.lastName);
    
    const name = contact.firstName || contact.lastName || 'there';
    const firstName = contact.firstName || 'there';
    
    // Create a compliance message
    const message = `Hi ${firstName}! You've been added to our SMS list. To receive messages, please reply YES to confirm your consent. Reply STOP to unsubscribe. Standard message rates apply.`;
    
    console.log('📝 Compliance service: Generated message:', message);
    console.log('📱 Compliance service: Sending to phone number:', contact.phoneNumber);
    
    // Note: BASE_URL not needed for development without webhooks
    // Twilio doesn't support localhost URLs for webhooks
    console.log('ℹ️  Development mode: No webhook URL (localhost not supported by Twilio)');

    // Send the compliance request (without webhook for development)
    console.log('📤 Compliance service: About to call sendSMS with:');
    console.log('  - Phone:', contact.phoneNumber);
    console.log('  - Message:', message);
    console.log('  - Note: No webhook URL for development (localhost not supported by Twilio)');
    
    const smsResponse = await sendSMS(
      contact.phoneNumber,
      message
      // Removed webhook URL for development
    );

    console.log('📨 Compliance service: SMS response received:', smsResponse);

    if (smsResponse.status === 'failed') {
      console.error('❌ Compliance service: SMS failed:', smsResponse.errorMessage);
      return {
        success: false,
        error: smsResponse.errorMessage || 'Failed to send compliance request'
      };
    }

    // Save the compliance message to the database
    try {
      console.log('💾 Saving compliance message to database...');
      
      // Save the compliance message with null campaignId
      const inserted = await db.insert(messages).values({
        campaignId: null, // No campaign for compliance messages
        contactId: contact.id,
        phoneNumber: contact.phoneNumber,
        content: message,
        status: 'sent',
        sentAt: new Date(),
        createdAt: new Date(),
        twilioSid: smsResponse.sid,
      }).returning();
      
      console.log('✅ Compliance message saved to database:', inserted[0]);
    } catch (dbError: any) {
      console.error('❌ Failed to save compliance message to database:', dbError);
      console.error('❌ Database error details:', dbError.message);
      // Don't fail the SMS sending if database save fails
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
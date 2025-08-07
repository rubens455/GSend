import { NextRequest, NextResponse } from "next/server";
import { db } from "@/shared/drizzle";
import { contacts, messages } from "@/shared/schema";
import { eq } from "drizzle-orm";
import { parseComplianceResponse } from "@/server/services/compliance";
import { sendSMS } from "@/server/services/twilio";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const from = formData.get('From') as string;
    const body = formData.get('Body') as string;
    const messageSid = formData.get('MessageSid') as string;

    if (!from || !body) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    console.log(`Twilio webhook received: From ${from}, Body: ${body}`);

    // Find the contact by phone number
    const contact = await db
      .select()
      .from(contacts)
      .where(eq(contacts.phoneNumber, from))
      .limit(1);

    if (contact.length === 0) {
      console.log(`Contact not found for phone number: ${from}`);
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    const foundContact = contact[0];
    const response = parseComplianceResponse(body);

    let replyMessage = "";
    let shouldUpdateContact = false;
    let updateData: any = {};

    switch (response) {
      case 'yes':
        // Mark as compliant and opted in
        updateData = {
          isOptedIn: true,
          optInDate: new Date(),
          optInSource: 'sms_response',
          complianceStatus: 'compliant',
        };
        replyMessage = "Thank you! You're now subscribed to our SMS messages. You'll receive updates about our products and services.";
        shouldUpdateContact = true;
        break;

      case 'stop':
        // Mark as unsubscribed
        updateData = {
          isUnsubscribed: true,
          unsubscribedAt: new Date(),
          complianceStatus: 'non_compliant',
        };
        replyMessage = "You've been unsubscribed from our SMS messages. You won't receive any more messages from us.";
        shouldUpdateContact = true;
        break;

      case 'no':
        // Mark as non-compliant
        updateData = {
          complianceStatus: 'non_compliant',
        };
        replyMessage = "You won't receive any more messages from us. Thank you for your response.";
        shouldUpdateContact = true;
        break;

      default:
        // Unknown response - send a reminder
        replyMessage = "Please reply YES to confirm your subscription and receive our messages, or reply STOP to unsubscribe. Standard message rates apply.";
        break;
    }

    // Update contact if needed
    if (shouldUpdateContact) {
      await db
        .update(contacts)
        .set(updateData)
        .where(eq(contacts.id, foundContact.id));
    }

    // Send reply message
    if (replyMessage) {
      try {
        await sendSMS(from, replyMessage);
        console.log(`Compliance reply sent to ${from}: ${replyMessage}`);
      } catch (error) {
        console.error(`Failed to send compliance reply to ${from}:`, error);
      }
    }

    // Log the incoming message
    await db.insert(messages).values({
      campaignId: 0, // No campaign for compliance messages
      contactId: foundContact.id,
      phoneNumber: from,
      content: body,
      status: 'received',
      twilioSid: messageSid,
      sentAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Twilio webhook error:', error);
    return NextResponse.json(
      { error: "Failed to process webhook" },
      { status: 500 }
    );
  }
} 
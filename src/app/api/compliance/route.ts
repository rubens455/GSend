import { NextRequest, NextResponse } from "next/server";
import { db } from "@/shared/drizzle";
import { contacts } from "@/shared/schema";
import { eq, and } from "drizzle-orm";
import { parseComplianceResponse } from "@/server/services/compliance";

export async function POST(req: NextRequest) {
  try {
    const { phoneNumber, message } = await req.json();
    
    if (!phoneNumber || !message) {
      return NextResponse.json(
        { error: "Phone number and message are required" },
        { status: 400 }
      );
    }

    // Find the contact by phone number
    const contact = await db
      .select()
      .from(contacts)
      .where(eq(contacts.phoneNumber, phoneNumber))
      .limit(1);

    if (contact.length === 0) {
      return NextResponse.json(
        { error: "Contact not found" },
        { status: 404 }
      );
    }

    const foundContact = contact[0];
    const response = parseComplianceResponse(message);

    switch (response) {
      case 'yes':
        // Mark as compliant and opted in
        await db
          .update(contacts)
          .set({
            isOptedIn: true,
            optInDate: new Date(),
            optInSource: 'sms_response',
            complianceStatus: 'compliant',
          })
          .where(eq(contacts.id, foundContact.id));

        return NextResponse.json({
          success: true,
          message: "Thank you! You're now subscribed to our SMS messages.",
        });

      case 'stop':
        // Mark as unsubscribed
        await db
          .update(contacts)
          .set({
            isUnsubscribed: true,
            unsubscribedAt: new Date(),
            complianceStatus: 'non_compliant',
          })
          .where(eq(contacts.id, foundContact.id));

        return NextResponse.json({
          success: true,
          message: "You've been unsubscribed from our SMS messages.",
        });

      case 'no':
        // Mark as non-compliant
        await db
          .update(contacts)
          .set({
            complianceStatus: 'non_compliant',
          })
          .where(eq(contacts.id, foundContact.id));

        return NextResponse.json({
          success: true,
          message: "You won't receive any more messages from us.",
        });

      default:
        // Unknown response - send a reminder
        return NextResponse.json({
          success: true,
          message: "Please reply YES to confirm your subscription or STOP to unsubscribe.",
        });
    }
  } catch (error: any) {
    console.error('Compliance response error:', error);
    return NextResponse.json(
      { error: "Failed to process compliance response" },
      { status: 500 }
    );
  }
} 
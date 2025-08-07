import { NextRequest, NextResponse } from "next/server";
import { db } from "@/shared/drizzle";
import { contacts } from "@/shared/schema";
import { eq } from "drizzle-orm";
import { sendComplianceRequest } from "../../../server/services/compliance";

export async function GET(req: NextRequest) {
  // Fetch all contacts from the database
  const allContacts = await db.select().from(contacts);
  return NextResponse.json(allContacts);
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    console.log('Contact creation request received:', data);
    
    // Insert new contact into the database
    const inserted = await db.insert(contacts).values({
      ...data,
      userId: 1, // Hardcoded user ID like in old code
    }).returning();
    
    const newContact = inserted[0];
    console.log('Contact created successfully:', newContact);
    
    // Send compliance request SMS
    console.log('Attempting to send compliance SMS to:', newContact.phoneNumber);
    try {
      await sendComplianceRequest({
        id: newContact.id,
        phoneNumber: newContact.phoneNumber,
        firstName: newContact.firstName,
        lastName: newContact.lastName,
      });
      console.log(`✅ Compliance SMS sent successfully to ${newContact.phoneNumber}`);
    } catch (complianceError: any) {
      console.error(`❌ Failed to send compliance SMS to ${newContact.phoneNumber}:`, complianceError);
      // Don't fail the contact creation if compliance SMS fails
    }
    
    return NextResponse.json(newContact, { status: 201 });
  } catch (error: any) {
    console.error('Contact creation error:', error);
    // Check if it's a duplicate phone number error
    if (error.code === '23505' && error.constraint_name === 'unique_phone_per_user') {
      return NextResponse.json(
        { error: 'A contact with this phone number already exists' },
        { status: 409 }
      );
    }
    
    // Handle other database errors
    console.error('Contact creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create contact' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Contact ID is required' }, { status: 400 });
  }

  try {
    const deleted = await db.delete(contacts).where(eq(contacts.id, parseInt(id))).returning();
    
    if (deleted.length === 0) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 });
  }
} 

export async function PUT(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Contact ID is required' }, { status: 400 });
  }
  const data = await req.json();
  try {
    const updated = await db.update(contacts)
      .set(data)
      .where(eq(contacts.id, parseInt(id)))
      .returning();
    if (updated.length === 0) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }
    return NextResponse.json(updated[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 });
  }
} 
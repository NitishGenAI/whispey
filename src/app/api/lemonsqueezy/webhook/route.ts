import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const webhookSecret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET!;

export async function POST(req: NextRequest) {
  if (!webhookSecret) {
    return NextResponse.json({ error: 'Webhook secret is not configured.' }, { status: 500 });
  }

  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-signature');

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature.' }, { status: 400 });
    }

    // Verify the signature
    const hmac = crypto.createHmac('sha256', webhookSecret);
    const digest = Buffer.from(hmac.update(rawBody).digest('hex'), 'utf8');
    const signatureBuffer = Buffer.from(signature, 'utf8');

    if (!crypto.timingSafeEqual(digest, signatureBuffer)) {
      return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const { event_name: eventName, data } = payload;

    if (eventName === 'subscription_payment_success') {
      const customerId = data.attributes.customer_id;
      const variantId = data.attributes.variant_id;

      // Determine credits to add based on variant ID
      let creditsToAdd = 0;
      // TODO: User should replace these with their actual variant IDs from Lemon Squeezy
      if (variantId === 'VARIANT_ID_100') {
        creditsToAdd = 100;
      } else if (variantId === 'VARIANT_ID_200') {
        creditsToAdd = 200;
      } else if (variantId === 'VARIANT_ID_500') {
        creditsToAdd = 500;
      }

      if (creditsToAdd > 0) {
        // Find the user by their Lemon Squeezy customer ID
        const { data: userCredit, error: findError } = await supabase
          .from('user_credits')
          .select('*')
          .eq('lemonsqueezy_customer_id', customerId)
          .single();

        if (findError || !userCredit) {
          console.error('User not found for customer ID:', customerId);
          return NextResponse.json({ error: 'User not found.' }, { status: 404 });
        }

        // Update the user's credit balance
        const newBalance = userCredit.credit_balance + creditsToAdd;
        const { error: updateError } = await supabase
          .from('user_credits')
          .update({ credit_balance: newBalance })
          .eq('id', userCredit.id);

        if (updateError) {
          console.error('Error updating credit balance:', updateError);
          return NextResponse.json({ error: 'Failed to update credit balance.' }, { status: 500 });
        }

        console.log(`Successfully added ${creditsToAdd} credits to user ${userCredit.user_id}.`);
      }
    }

    return NextResponse.json({ message: 'Webhook received.' }, { status: 200 });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { lemonsqueezy } from '@/lib/lemonsqueezy';
import { createClerkClient } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  // You can find this in the Clerk Dashboard -> Webhooks -> choose the webhook
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error('Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local');
  }

  // Get the headers
  const headerPayload = headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret.
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error occured', {
      status: 400
    });
  }

  const { id } = evt.data;
  const eventType = evt.type;

  console.log(`Webhook with an ID of ${id} and type of ${eventType}`);

  if (eventType === 'user.created') {
    const { id: clerk_id, email_addresses, first_name, last_name } = evt.data;
    const email = email_addresses[0]?.email_address;
    const name = `${first_name} ${last_name}`.trim();

    if (!email) {
        return new Response('Error: No email address found for the new user.', {
            status: 400
        });
    }

    try {
        // Create a customer in Lemon Squeezy
        const customer = await lemonsqueezy.createCustomer({
            name,
            email,
        });

        const lemonsqueezyCustomerId = customer.data.data.attributes.customer_id;

        // Save the user and customer ID to our database
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!;
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { error } = await supabase
            .from('user_credits')
            .insert({
                user_id: clerk_id,
                lemonsqueezy_customer_id: lemonsqueezyCustomerId,
                credit_balance: 2 // Default credits
            });

        if (error) {
            console.error('Error saving user to database:', error);
            return new Response('Error saving user to database', { status: 500 });
        }

        console.log(`Successfully created Lemon Squeezy customer ${lemonsqueezyCustomerId} for user ${clerk_id}`);

    } catch (error) {
        console.error('Error creating Lemon Squeezy customer:', error);
        return new Response('Error creating customer', { status: 500 });
    }
  }

  return new Response('OK', { status: 200 });
}
import { NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { lemonSqueezy } from '@/lib/lemonsqueezy'

export async function GET() {
  try {
    const { userId } = auth()
    if (!userId) {
      return new Response('Unauthorized', { status: 401 })
    }

    const user = await currentUser()
    if (!user) {
      return new Response('User not found.', { status: 404 })
    }

    const primaryEmail = user.primaryEmailAddress?.emailAddress
    if (!primaryEmail) {
      return new Response('User primary email not found.', { status: 404 })
    }

    // Find the customer on Lemon Squeezy
    const customers = await lemonSqueezy.listCustomers({ filter: { email: primaryEmail } })
    const customer = customers.data?.[0]

    if (!customer) {
      // This is a valid scenario where a user exists in our DB but not in Lemon Squeezy.
      // In this case, we can redirect them to the pricing page or handle as needed.
      // For now, we'll return an error, but a redirect to `/pricing` might be better UX.
      return new Response('Customer not found in billing system.', { status: 404 })
    }

    // Get the customer portal URL
    const portal = await lemonSqueezy.getCustomerPortalUrl({ customerId: customer.id })

    if (!portal.url) {
        return new Response('Could not retrieve billing portal URL.', { status: 500 })
    }

    return NextResponse.json({ url: portal.url })
  } catch (error) {
    console.error('[LEMONSQUEEZY_PORTAL_ERROR]', error)
    return new Response('Internal Server Error', { status: 500 })
  }
}
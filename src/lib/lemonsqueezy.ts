import { LemonSqueezy } from '@lemonsqueezy/lemonsqueezy.js'

if (!process.env.LEMONSQUEEZY_API_KEY) {
  throw new Error('LEMONSQUEEZY_API_KEY is not set')
}

export const lemonSqueezy = new LemonSqueezy(process.env.LEMONSQUEEZY_API_KEY)
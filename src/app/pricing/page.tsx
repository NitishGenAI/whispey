import { CheckCircle } from 'lucide-react';

const pricingPlans = [
  {
    name: 'Starter',
    price: 100,
    credits: 100,
    features: [
      'Access to all basic features',
      '100 credits per month',
      'Email support',
    ],
    checkout_url: `https://${process.env.LEMONSQUEEZY_STORE_ID}.lemonsqueezy.com/checkout/buy/${process.env.LEMONSQUEEZY_VARIANT_ID_STARTER}`,
  },
  {
    name: 'Pro',
    price: 200,
    credits: 200,
    features: [
      'Access to all pro features',
      '200 credits per month',
      'Priority email support',
      'Access to beta features',
    ],
    checkout_url: `https://${process.env.LEMONSQUEEZY_STORE_ID}.lemonsqueezy.com/checkout/buy/${process.env.LEMONSQUEEZY_VARIANT_ID_PRO}`,
  },
  {
    name: 'Enterprise',
    price: 500,
    credits: 500,
    features: [
      'Access to all features',
      '500 credits per month',
      'Dedicated support',
      'Custom integrations',
    ],
    checkout_url: `https://${process.env.LEMONSQUEEZY_STORE_ID}.lemonsqueezy.com/checkout/buy/${process.env.LEMONSQUEEZY_VARIANT_ID_ENTERPRISE}`,
  },
];

export default function PricingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Pricing Plans</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mt-2">
          Choose the plan that's right for you.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
        {pricingPlans.map((plan) => (
          <div
            key={plan.name}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 flex flex-col"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{plan.name}</h2>
            <p className="text-4xl font-extrabold text-gray-900 dark:text-white my-4">
              ${plan.price}
              <span className="text-base font-medium text-gray-500 dark:text-gray-400">/mo</span>
            </p>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
              Includes {plan.credits} credits per month.
            </p>
            <ul className="space-y-4 mb-8">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center">
                  <CheckCircle className="h-6 w-6 text-green-500 mr-2" />
                  <span className="text-gray-600 dark:text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>
            <a
              href={plan.checkout_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto w-full text-center bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Subscribe
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
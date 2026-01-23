import Stripe from 'stripe';

const secretKey = process.env.STRIPE_SECRET_KEY || '';

if (!secretKey && process.env.NODE_ENV === 'production' && typeof window === 'undefined') {
  console.warn('STRIPE_SECRET_KEY is missing');
}

export const stripe = new Stripe(secretKey, {
  apiVersion: '2025-12-15.clover' as any,
  typescript: true,
});

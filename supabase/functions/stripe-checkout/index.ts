import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import Stripe from 'npm:stripe@17.7.0';
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  appInfo: { name: 'BradConnect', version: '1.0.0' },
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const { price_id, success_url, cancel_url } = await req.json();

    if (typeof price_id !== 'string' || !price_id) {
      return json({ error: 'Missing or invalid price_id' }, 400);
    }
    if (typeof success_url !== 'string' || !success_url) {
      return json({ error: 'Missing success_url' }, 400);
    }
    if (typeof cancel_url !== 'string' || !cancel_url) {
      return json({ error: 'Missing cancel_url' }, 400);
    }

    // Verify the price_id belongs to the same Stripe account as the secret key
    try {
      const price = await stripe.prices.retrieve(price_id);
      if (!price || !price.active) {
        return json({ error: 'The configured price is not active in Stripe' }, 400);
      }
    } catch (err) {
      console.error('Price verification failed:', err);
      return json({ error: 'Invalid price_id — does not belong to this Stripe account' }, 400);
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return json({ error: 'Missing Authorization header' }, 401);
    }
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: getUserError } = await supabase.auth.getUser(token);
    if (getUserError || !user) {
      return json({ error: 'Unauthorized' }, 401);
    }

    const { data: existing, error: fetchError } = await supabase
      .from('stripe_customers')
      .select('customer_id')
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .maybeSingle();
    if (fetchError) {
      console.error('Failed to fetch customer:', fetchError);
      return json({ error: 'Failed to fetch customer information' }, 500);
    }

    let customerId = existing?.customer_id;

    if (!customerId) {
      const newCustomer = await stripe.customers.create({
        email: user.email ?? undefined,
        metadata: { userId: user.id },
      });

      const { error: insertError } = await supabase.from('stripe_customers').insert({
        user_id: user.id,
        customer_id: newCustomer.id,
      });
      if (insertError) {
        console.error('Failed to persist customer mapping:', insertError);
        try { await stripe.customers.del(newCustomer.id); } catch (e) {
          console.error('Cleanup failed:', e);
        }
        return json({ error: 'Failed to create customer mapping' }, 500);
      }
      customerId = newCustomer.id;
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: price_id, quantity: 1 }],
      mode: 'subscription',
      success_url,
      cancel_url,
    });

    return json({ url: session.url });
  } catch (error) {
    console.error('Checkout error:', error);
    return json({ error: (error as Error).message }, 500);
  }
});

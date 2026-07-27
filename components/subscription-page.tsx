'use client';

import { useEffect, useState } from 'react';
import {
  Loader2,
  CreditCard,
  Crown,
  Sparkles,
  ShieldCheck,
  MessageCircle,
  Package,
  Search,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

export type SubscriptionStatus = {
  status: string;
  current_period_end: number | null;
  cancel_at_period_end: boolean;
  payment_method_brand: string | null;
  payment_method_last4: string | null;
};

/**
 * Checks whether the currently logged-in user has an active Stripe subscription.
 * The subscription is tied to the user account and grants both buyer and seller
 * privileges — there is no separate buyer/seller subscription.
 */
export async function checkSubscriptionActive(): Promise<boolean> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return false;

  const { data: customer } = await supabase
    .from('stripe_customers')
    .select('customer_id')
    .eq('user_id', session.user.id)
    .is('deleted_at', null)
    .maybeSingle();

  if (!customer) return false;

  const { data: sub } = await supabase
    .from('stripe_subscriptions')
    .select('status')
    .eq('customer_id', customer.customer_id)
    .maybeSingle();

  return sub?.status === 'active' || sub?.status === 'trialing';
}

const STRIPE_PRICE_ID = 'price_1TwSEFBgkpPBhrGqHla4d8gT';

const FEATURES = [
  { icon: Search, text: 'Publication illimitée de recherches en tant qu\'acheteur' },
  { icon: Sparkles, text: 'Réponses illimitées aux demandes d\'achat en tant que vendeur' },
  { icon: MessageCircle, text: 'Messagerie directe avec les autres utilisateurs' },
  { icon: ShieldCheck, text: 'Mise en avant de vos offres dans les résultats' },
  { icon: Package, text: 'Photos et détails produits en illimité' },
];

export function SubscriptionPage({
  successUrl,
  cancelUrl,
  returnUrl,
}: {
  successUrl: string;
  cancelUrl: string;
  returnUrl: string;
}) {
  const [loading, setLoading] = useState<'idle' | 'checkout' | 'portal'>('idle');
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkSubscription();
  }, []);

  async function checkSubscription() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: customer } = await supabase
        .from('stripe_customers')
        .select('customer_id')
        .eq('user_id', session.user.id)
        .is('deleted_at', null)
        .maybeSingle();

      if (customer) {
        const { data: sub } = await supabase
          .from('stripe_subscriptions')
          .select('status, current_period_end, cancel_at_period_end, payment_method_brand, payment_method_last4')
          .eq('customer_id', customer.customer_id)
          .maybeSingle();

        if (sub) {
          setSubscription(sub as SubscriptionStatus);
        }
      }
    } catch (err) {
      console.error('Error checking subscription:', err);
    }
  }

  async function handleCheckout() {
    setLoading('checkout');
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError('Vous devez être connecté pour vous abonner.');
        setLoading('idle');
        return;
      }

      const { data, error: invokeError } = await supabase.functions.invoke('stripe-checkout', {
        body: {
          price_id: STRIPE_PRICE_ID,
          success_url: successUrl,
          cancel_url: cancelUrl,
          mode: 'subscription',
        },
      });

      if (invokeError) {
        setError(invokeError.message || 'Erreur de connexion au service de paiement');
        setLoading('idle');
        return;
      }

      if (data?.url) {
        window.location.href = data.url;
      } else {
        setError(data?.error || 'Erreur lors de la création de la session de paiement');
        setLoading('idle');
      }
    } catch (err: any) {
      setError(err.message || 'Erreur de connexion');
      setLoading('idle');
    }
  }

  async function handlePortal() {
    setLoading('portal');
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError('Vous devez être connecté pour gérer votre abonnement.');
        setLoading('idle');
        return;
      }

      const { data, error: invokeError } = await supabase.functions.invoke('stripe-portal', {
        body: { return_url: returnUrl },
      });

      if (invokeError) {
        setError(invokeError.message || 'Erreur de connexion au portail');
        setLoading('idle');
        return;
      }

      if (data?.url) {
        window.location.href = data.url;
      } else {
        setError(data?.error || "Erreur lors de l'ouverture du portail client");
        setLoading('idle');
      }
    } catch (err: any) {
      setError(err.message || 'Erreur de connexion');
      setLoading('idle');
    }
  }

  const isActive = subscription?.status === 'active' || subscription?.status === 'trialing';

  return (
    <div className="mx-auto max-w-3xl animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Abonnement</h1>
        <p className="mt-1 text-sm text-slate-500">
          Gérez votre abonnement BradConnect Premium
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 animate-fade-in">
          {error}
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm animate-slide-up">
        <div className="absolute right-0 top-0 h-32 w-32 -translate-y-12 translate-x-12 rounded-full bg-blue-50 blur-2xl" />
        <div className="relative p-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-500/30">
                <Crown className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">BradConnect Premium</h2>
                <p className="text-sm text-slate-500">
                  Un seul abonnement pour acheter et vendre
                </p>
              </div>
            </div>
            {isActive && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                Actif
              </span>
            )}
          </div>

          <div className="mt-6 flex items-baseline gap-1">
            <span className="text-4xl font-extrabold text-slate-900">4,99</span>
            <span className="text-lg font-semibold text-slate-500">€</span>
            <span className="text-sm text-slate-400">/ mois</span>
          </div>

          <div className="mt-6 space-y-3">
            {FEATURES.map((feature, i) => (
              <div
                key={i}
                className="flex items-center gap-3 text-sm text-slate-700"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                  <feature.icon className="h-3.5 w-3.5" />
                </div>
                {feature.text}
              </div>
            ))}
          </div>

          {isActive ? (
            <div className="mt-8 space-y-4">
              <div className="rounded-xl bg-slate-50 p-4 text-sm">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span className="text-slate-500">Statut</span>
                  <span className="font-semibold capitalize text-slate-900">
                    {subscription?.status === 'trialing' ? 'Essai' : 'Actif'}
                  </span>
                </div>
                {subscription?.current_period_end && (
                  <div className="flex items-center justify-between border-b border-slate-200 py-3">
                    <span className="text-slate-500">Renouvellement le</span>
                    <span className="font-semibold text-slate-900">
                      {new Date(subscription.current_period_end * 1000).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                )}
                {subscription?.payment_method_brand && (
                  <div className="flex items-center justify-between pt-3">
                    <span className="text-slate-500">Carte</span>
                    <span className="font-semibold capitalize text-slate-900">
                      {subscription.payment_method_brand} •••• {subscription.payment_method_last4}
                    </span>
                  </div>
                )}
                {subscription?.cancel_at_period_end && (
                  <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
                    Votre abonnement sera annulé à la fin de la période en cours.
                  </div>
                )}
              </div>

              <button
                onClick={handlePortal}
                disabled={loading === 'portal'}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 font-semibold text-white transition-all hover:bg-slate-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading === 'portal' ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <CreditCard className="h-5 w-5" />
                )}
                Gérer mon abonnement
              </button>
              <p className="text-center text-xs text-slate-400">
                Modifiez votre carte, consultez vos factures ou annulez via le portail Stripe.
              </p>
            </div>
          ) : (
            <div className="mt-8">
              <button
                onClick={handleCheckout}
                disabled={loading === 'checkout'}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading === 'checkout' ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <CreditCard className="h-5 w-5" />
                )}
                S'abonner — 4,99 €/mois
              </button>
              <p className="mt-3 text-center text-xs text-slate-400">
                Paiement sécurisé via Stripe. Annulez à tout moment.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

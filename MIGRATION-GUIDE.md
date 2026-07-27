# Guide de migration — BradConnect vers votre projet Supabase `bradconnect1`

Ce guide explique comment migrer entièrement BradConnect vers votre propre projet Supabase. Une fois terminé, l'application fonctionnera uniquement avec votre projet et vous aurez un accès complet au tableau de bord.

## Étape 1 — Récupérer les clés de votre projet

1. Ouvrez https://supabase.com/dashboard/project/nsqeuofdlzojprpqilwp
2. Allez dans **Project Settings → API**
3. Copiez ces trois valeurs :
   - **Project URL** (ex: `https://nsqeuofdlzojprpqilwp.supabase.co`)
   - **anon public key** (commence par `eyJ...`)
   - **service_role key** (commence par `eyJ...`, plus longue — gardez-la secrète)

## Étape 2 — Créer toutes les tables (base de données)

1. Dans le tableau de bord de votre projet, ouvrez **SQL Editor**
2. Cliquez **New query**
3. Ouvrez le fichier `bradconnect_full_schema.sql` à la racine de ce projet
4. Copiez tout son contenu et collez-le dans l'éditeur SQL
5. Cliquez **Run**

Cela crée en une seule fois :
- Toutes les tables (searches, vendors, profiles, buyer_requests, appointments, subscriptions, seller_responses, conversations, messages, notifications, braderies)
- Les tables Stripe (stripe_customers, stripe_subscriptions, stripe_orders)
- Toutes les politiques de sécurité (RLS)
- Tous les index, triggers, et enums
- Le bucket de stockage pour les photos
- L'inscription des tables au realtime

## Étape 3 — Déployer les Edge Functions

Les trois fonctions existent déjà dans le code (`supabase/functions/`). Pour les déployer sur votre projet :

### Option A — Via le tableau de bord Supabase
1. Allez dans **Edge Functions → Create a new function**
2. Pour chaque fonction (`stripe-checkout`, `stripe-portal`, `stripe-webhook`) :
   - Donnez le nom exact (ex: `stripe-checkout`)
   - Copiez le contenu du fichier `supabase/functions/<nom>/index.ts`
   - Cliquez **Deploy**
   - Pour `stripe-webhook` uniquement : désactivez **Verify JWT** (c'est un webhook Stripe public)

### Option B — Via la CLI Supabase (si installée localement)
```bash
supabase functions deploy stripe-checkout --project-ref nsqeuofdlzojprpqilwp
supabase functions deploy stripe-portal --project-ref nsqeuofdlzojprpqilwp
supabase functions deploy stripe-webhook --project-ref nsqeuofdlzojprpqilwp --no-verify-jwt
```

## Étape 4 — Configurer les secrets Stripe

1. Allez dans **Edge Functions → Secrets**
2. Ajoutez ces 4 secrets :

| Nom | Valeur |
|-----|--------|
| `SUPABASE_URL` | `https://nsqeuofdlzojprpqilwp.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | votre service_role key (de l'étape 1) |
| `STRIPE_SECRET_KEY` | votre clé secrète Stripe (`sk_live_...` ou `sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | votre secret de webhook Stripe (`whsec_...`) |

## Étape 5 — Configurer le webhook Stripe

1. Allez sur https://dashboard.stripe.com → **Developers → Webhooks**
2. Si vous avez déjà un endpoint pour l'ancien projet, mettez-le à jour ; sinon cliquez **Add endpoint**
3. URL du endpoint : `https://nsqeuofdlzojprpqilwp.supabase.co/functions/v1/stripe-webhook`
4. Événements à écouter :
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `payment_intent.succeeded`
5. Copiez le **Signing Secret** (`whsec_...`) et ajoutez-le comme secret `STRIPE_WEBHOOK_SECRET` (étape 4)

## Étape 6 — Mettre à jour les variables d'environnement

Ouvrez le fichier `.env` à la racine du projet et remplacez le contenu par :

```
VITE_SUPABASE_URL=https://nsqeuofdlzojprpqilwp.supabase.co
VITE_SUPABASE_ANON_KEY=votre-anon-key
NEXT_PUBLIC_SUPABASE_URL=https://nsqeuofdlzojprpqilwp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-anon-key
NEXT_PUBLIC_STRIPE_PRICE_ID=price_1TwSEFBgkpPBhrGqHla4d8gT
```

Remplacez `votre-anon-key` par la anon public key copiée à l'étape 1.

> **Note :** Le `NEXT_PUBLIC_STRIPE_PRICE_ID` reste le même (`price_1TwSEFBgkpPBhrGqHla4d8gT`) car il correspond à un produit dans votre compte Stripe, pas dans Supabase.

## Étape 7 — Configurer l'authentification

1. Dans votre projet Supabase, allez dans **Authentication → Providers**
2. Vérifiez que **Email** est activé
3. Allez dans **Authentication → URL Configuration**
4. **Site URL** : l'URL de votre app (ex: `http://localhost:3000` en dev)
5. Désactivez **Confirm email** si vous ne voulez pas que les utilisateurs doivent confirmer leur email

## Étape 8 — Vérifier

1. Relancez l'application
2. Créez un compte vendeur — un profil et un abonnement gratuit doivent être créés automatiquement
3. Soumettez une recherche acheteur — elle doit apparaître
4. Testez le paiement Stripe — la page d'abonnement doit rediriger vers Stripe Checkout

## Résumé de ce qui change

| Avant (Bolt) | Après (votre projet) |
|---|---|
| `tdwcghdldkztaiuhmxsn.supabase.co` | `nsqeuofdlzojprpqilwp.supabase.co` |
| Pas d'accès au tableau de bord | Accès complet |
| Secrets gérés par Bolt | Vous gérez vos propres secrets |
| Edge Functions déployées par Bolt | Vous les déployez vous-même |

Une fois ces étapes terminées, BradConnect fonctionne uniquement avec votre projet Supabase et vous avez un contrôle total.

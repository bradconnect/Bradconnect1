'use client';

import { useState, useEffect, useCallback, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Store,
  MapPin,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  LogIn,
  UserPlus,
  MessageCircle,
  Inbox,
  Mail,
  Euro,
  Calendar,
  LogOut,
  User,
  X,
  ChevronLeft,
  ChevronRight,
  Crown,
} from 'lucide-react';
// Note: LogIn/UserPlus/Store still used in MyResponsesScreen empty state and HomeScreen
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase, type Profile } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';
import { SignInScreen, SignUpScreen } from '@/components/auth-screens';
import { ChatPanel, getOrCreateConversation } from '@/components/chat-panel';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { NotificationBell } from '@/components/notification-bell';
import { SubscriptionPage, checkSubscriptionActive } from '@/components/subscription-page';

type View =
  | 'home'
  | 'search'
  | 'signin'
  | 'signup'
  | 'my-responses'
  | 'subscription';

type SearchDraft = {
  objectName: string;
  category: string;
  description: string;
  budget: string;
  city: string;
  eventDate: string;
  photoUrl: string;
};

const EMPTY_DRAFT: SearchDraft = {
  objectName: '',
  category: '',
  description: '',
  budget: '',
  city: '',
  eventDate: '',
  photoUrl: '',
};

const CATEGORIES = [
  'Vinyles & musique',
  'Mobilier',
  'Livres & BD',
  'Jouets & jeux',
  'Décoration',
  'Vêtements & mode',
  'Électroménager',
  'Informatique & high-tech',
  'Collection',
  'Autre',
];

/* -------------------------------------------------------------------------- */
/* Logo                                                                        */
/* -------------------------------------------------------------------------- */

function Logo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'h-10 w-10' : 'h-16 w-16';
  const icon = size === 'sm' ? 'h-5 w-5' : 'h-8 w-8';
  const text = size === 'sm' ? 'text-lg' : 'text-2xl';
  return (
    <div className="flex flex-col items-center">
      <span
        className={`flex ${dim} items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-400 text-white shadow-lg shadow-blue-600/30`}
      >
        <Search className={icon} strokeWidth={2.5} />
      </span>
      <h1 className={`mt-3 font-bold tracking-tight text-slate-900 ${text}`}>
        Brad<span className="text-blue-600">Connect</span>
      </h1>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Back button                                                                 */
/* -------------------------------------------------------------------------- */

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-blue-600"
    >
      <ArrowLeft className="h-4 w-4" />
      Retour
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Home screen                                                                  */
/* -------------------------------------------------------------------------- */

function HomeScreen({
  onNavigate,
  session,
  onLogout,
  subscriptionActive,
  subscriptionChecked,
}: {
  onNavigate: (v: View) => void;
  session: Session | null;
  onLogout: () => void;
  subscriptionActive: boolean;
  subscriptionChecked: boolean;
}) {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-16">
      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 top-20 h-64 w-64 rounded-full bg-blue-200/30 blur-3xl animate-blob" />
        <div className="absolute -right-20 bottom-20 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl animate-blob" style={{ animationDelay: '4s' }} />
      </div>

      <div className="relative z-10 flex flex-col items-center animate-fade-up">
        <Logo />
        <p className="mt-6 text-center text-xl font-medium leading-snug text-slate-700 text-balance">
          BradConnect — La plateforme qui connecte acheteurs et vendeurs de brocante
        </p>

        {session && (
          <div className="mt-6 flex items-center gap-3 rounded-full border border-slate-200 bg-white/80 px-4 py-2 shadow-sm backdrop-blur-sm animate-fade-in">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <User className="h-4 w-4" />
            </span>
            <span className="text-sm font-medium text-slate-700">
              Bonjour, {session.user.user_metadata?.first_name || 'utilisateur'}
            </span>
            <button
              onClick={onLogout}
              className="flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-red-500"
            >
              <LogOut className="h-3.5 w-3.5" />
              Déconnexion
            </button>
          </div>
        )}

        <div className="mt-12 flex w-full max-w-sm flex-col gap-4">
          <Button
            size="lg"
            className="h-14 rounded-2xl bg-blue-600 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0"
            onClick={() => onNavigate('search')}
          >
            <Search className="mr-2 h-5 w-5" />
            Je cherche un objet
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-14 rounded-2xl border-slate-300 bg-white text-base font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:-translate-y-0.5 active:translate-y-0"
            onClick={() => onNavigate('my-responses')}
          >
            <Inbox className="mr-2 h-5 w-5" />
            Mes réponses
          </Button>
          {session ? (
            <Link href="/seller/dashboard" className="w-full">
              <Button
                size="lg"
                variant="outline"
                className="h-14 w-full rounded-2xl border-slate-300 bg-white text-base font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:-translate-y-0.5 active:translate-y-0"
              >
                <Store className="mr-2 h-5 w-5" />
                Espace vendeur
              </Button>
            </Link>
          ) : (
            <Button
              size="lg"
              variant="outline"
              className="h-14 rounded-2xl border-slate-300 bg-white text-base font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:-translate-y-0.5 active:translate-y-0"
              onClick={() => onNavigate('signin')}
            >
              <Store className="mr-2 h-5 w-5" />
              Espace vendeur
            </Button>
          )}
          {session && subscriptionChecked && !subscriptionActive && (
            <Button
              size="lg"
              variant="outline"
              className="h-14 rounded-2xl border-amber-300 bg-amber-50 text-base font-semibold text-amber-700 transition-all hover:bg-amber-100 hover:-translate-y-0.5 active:translate-y-0"
              onClick={() => onNavigate('subscription')}
            >
              <Crown className="mr-2 h-5 w-5" />
              S'abonner — 4,99 €/mois
            </Button>
          )}
        </div>

        <Link href="/braderies">
          <Button
            variant="ghost"
            className="mt-8 h-12 rounded-xl text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
          >
            <MapPin className="mr-2 h-4 w-4" />
            Trouver une braderie
          </Button>
        </Link>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Search form screen                                                           */
/* -------------------------------------------------------------------------- */

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

function SearchScreen({
  onBack,
  onViewResponses,
  session,
  onAuthNeeded,
  subscriptionActive,
  subscriptionChecked,
  onGoToSubscription,
  draft,
  onDraftChange,
}: {
  onBack: () => void;
  onViewResponses: () => void;
  session: Session | null;
  onAuthNeeded: (mode: 'signin' | 'signup') => void;
  subscriptionActive: boolean;
  subscriptionChecked: boolean;
  onGoToSubscription: () => void;
  draft: SearchDraft;
  onDraftChange: (partial: Partial<SearchDraft>) => void;
}) {
  const [objectName, setObjectName] = useState(draft.objectName);
  const [category, setCategory] = useState(draft.category);
  const [description, setDescription] = useState(draft.description);
  const [budget, setBudget] = useState(draft.budget);
  const [city, setCity] = useState(draft.city);
  const [eventDate, setEventDate] = useState(draft.eventDate);
  const [photoUrl, setPhotoUrl] = useState(draft.photoUrl);
  const [state, setState] = useState<SubmitState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'submitting') return;

    if (!objectName.trim() || !category || !description.trim()) {
      setErrorMsg('Veuillez remplir tous les champs obligatoires.');
      setState('error');
      return;
    }

    const budgetValue = budget.trim()
      ? parseFloat(budget.replace(',', '.'))
      : null;
    if (budget.trim() && (budgetValue === null || isNaN(budgetValue))) {
      setErrorMsg('Le budget doit être un nombre valide.');
      setState('error');
      return;
    }

    setState('submitting');
    setErrorMsg('');

    if (!session) {
      setState('error');
      setErrorMsg('');
      onAuthNeeded('signin');
      return;
    }

    if (subscriptionChecked && !subscriptionActive) {
      setState('error');
      setErrorMsg('Un abonnement actif est requis pour publier une recherche.');
      return;
    }

    const { data, error } = await supabase.from('buyer_requests').insert({
      object_name: objectName.trim(),
      project_type: category,
      message: description.trim(),
      budget: budgetValue !== null ? String(budgetValue) : '',
      city: city.trim(),
      event_date: eventDate || null,
      photo_url: photoUrl.trim(),
      status: 'pending',
      buyer_id: session.user.id,
    }).select('id');

    if (error || !data || data.length === 0) {
      setErrorMsg(
        'Une erreur est survenue lors de la publication. Réessayez.'
      );
      setState('error');
      return;
    }

    const newId = data[0].id;
    void newId;
    setState('success');
  };

  if (state === 'success') {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center animate-fade-up">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h2 className="mt-6 text-2xl font-bold text-slate-900">
          Recherche publiée !
        </h2>
        <p className="mt-3 max-w-xs text-slate-600">
          Les vendeurs inscrits à la braderie seront notifiés. Vous recevrez
          une réponse dès qu&apos;un vendeur possédera cet objet.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3">
          <Button
            className="h-12 rounded-xl bg-blue-600 px-8 text-white transition-all hover:bg-blue-700 hover:-translate-y-0.5 active:translate-y-0"
            onClick={onViewResponses}
          >
            <MessageCircle className="mr-2 h-5 w-5" />
            Voir mes réponses
          </Button>
          <Button
            variant="ghost"
            className="h-10 text-sm font-medium text-slate-500 transition-colors hover:text-slate-700"
            onClick={onBack}
          >
            Retour à l&apos;accueil
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
      <BackButton onClick={onBack} />

      <div className="mt-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Je cherche un objet
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Décrivez ce que vous recherchez. Les vendeurs pourront vous répondre
          s&apos;ils ont l&apos;objet.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex w-full max-w-sm flex-col gap-5 self-center">
        <div className="flex flex-col gap-2">
          <Label htmlFor="objectName">Nom de l&apos;objet</Label>
          <Input
            id="objectName"
            placeholder="Ex : Vieux vinyle Edith Piaf"
            value={objectName}
            onChange={(e) => {
              setObjectName(e.target.value);
              onDraftChange({ objectName: e.target.value });
            }}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="category">Catégorie</Label>
          <Select
            value={category}
            onValueChange={(v) => {
              setCategory(v);
              onDraftChange({ category: v });
            }}
            disabled={state === 'submitting'}
          >
            <SelectTrigger id="category">
              <SelectValue placeholder="Choisir une catégorie" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Donnez le plus de détails possible : état, époque, marque…"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              onDraftChange({ description: e.target.value });
            }}
            disabled={state === 'submitting'}
            className="min-h-[100px]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="budget">
            Budget <span className="font-normal text-slate-400">(optionnel)</span>
          </Label>
          <div className="relative">
            <Input
              id="budget"
              type="text"
              inputMode="decimal"
              placeholder="Ex : 50"
              value={budget}
              onChange={(e) => {
                setBudget(e.target.value);
                onDraftChange({ budget: e.target.value });
              }}
              disabled={state === 'submitting'}
              className="pr-8"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              €
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="city">
            Ville de la braderie <span className="font-normal text-slate-400">(optionnel)</span>
          </Label>
          <Input
            id="city"
            placeholder="Ex : Lyon"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              onDraftChange({ city: e.target.value });
            }}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="eventDate">
            Date de l&apos;événement <span className="font-normal text-slate-400">(optionnel)</span>
          </Label>
          <Input
            id="eventDate"
            type="date"
            value={eventDate}
            onChange={(e) => {
              setEventDate(e.target.value);
              onDraftChange({ eventDate: e.target.value });
            }}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="photoUrl">
            Lien photo <span className="font-normal text-slate-400">(optionnel)</span>
          </Label>
          <Input
            id="photoUrl"
            type="url"
            placeholder="https://…"
            value={photoUrl}
            onChange={(e) => {
              setPhotoUrl(e.target.value);
              onDraftChange({ photoUrl: e.target.value });
            }}
            disabled={state === 'submitting'}
          />
        </div>

        {state === 'error' && errorMsg && (
          <p className="animate-slide-up rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorMsg}
          </p>
        )}

        {session && subscriptionChecked && !subscriptionActive && (
          <div className="animate-fade-in rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <Crown className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-amber-800">
                  Abonnement requis
                </p>
                <p className="mt-1 text-sm text-amber-700">
                  Vous avez besoin d'un abonnement actif (4,99 €/mois) pour
                  publier une recherche.
                </p>
                <button
                  onClick={onGoToSubscription}
                  className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
                >
                  <Crown className="h-4 w-4" />
                  S'abonner maintenant
                </button>
              </div>
            </div>
          </div>
        )}

        {!session && (
          <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-700">
            <User className="h-4 w-4 shrink-0" />
            <span>
              Vous devrez vous connecter ou créer un compte pour publier votre
              recherche.
            </span>
          </div>
        )}

        <Button
          type="submit"
          disabled={state === 'submitting'}
          className="h-14 rounded-2xl bg-blue-600 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0"
        >
          {state === 'submitting' ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Publication…
            </>
          ) : (
            'Publier ma recherche'
          )}
        </Button>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* My responses screen (buyer)                                                 */
/* -------------------------------------------------------------------------- */

type BuyerSearch = {
  id: string;
  object_name: string;
  city: string;
  created_at: string;
  status: string;
};

type SellerResponse = {
  id: string;
  request_id: string;
  seller_id: string;
  price: number | null;
  message: string;
  photo_urls: string[];
  created_at: string;
  seller_name?: string;
};

function MyResponsesScreen({
  onBack,
  session,
  onAuthNeeded,
}: {
  onBack: () => void;
  session: Session | null;
  onAuthNeeded: (mode: 'signin' | 'signup') => void;
}) {
  const [searches, setSearches] = useState<BuyerSearch[]>([]);
  const [responses, setResponses] = useState<Record<string, SellerResponse[]>>({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeChat, setActiveChat] = useState<{
    conversationId: string;
    sellerName: string;
    contextLabel: string;
    searchId: string;
  } | null>(null);
  const [contactingId, setContactingId] = useState<string | null>(null);
  const [foundDialog, setFoundDialog] = useState<BuyerSearch | null>(null);
  const [markingFound, setMarkingFound] = useState(false);

  const handleContact = async (resp: SellerResponse, search: BuyerSearch) => {
    if (!session) return;
    setContactingId(resp.id);
    const convId = await getOrCreateConversation({
      buyerId: session.user.id,
      sellerId: resp.seller_id,
      requestId: resp.request_id,
      responseId: resp.id,
    });
    setContactingId(null);
    if (!convId) {
      setErrorMsg('Impossible de créer la conversation. Réessayez.');
      return;
    }
    setActiveChat({
      conversationId: convId,
      sellerName: resp.seller_name || 'Le vendeur',
      contextLabel: search.object_name || 'Objet non précisé',
      searchId: search.id,
    });
  };

  const handleMarkFound = async () => {
    if (!foundDialog || !session) return;
    setMarkingFound(true);
    const { error } = await supabase
      .from('buyer_requests')
      .update({ status: 'found' })
      .eq('id', foundDialog.id)
      .eq('buyer_id', session.user.id);
    setMarkingFound(false);
    if (error) {
      setErrorMsg('Impossible de marquer la recherche comme trouvée. Réessayez.');
    } else {
      setSearches((prev) =>
        prev.map((s) => (s.id === foundDialog.id ? { ...s, status: 'found' } : s))
      );
    }
    setFoundDialog(null);
  };

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function load() {
      const { data: searchData, error: searchError } = await supabase
        .from('buyer_requests')
        .select('id, object_name, city, created_at, status')
        .eq('buyer_id', session!.user.id)
        .order('created_at', { ascending: false });

      if (cancelled) return;

      if (searchError) {
        setErrorMsg('Erreur lors du chargement de vos recherches.');
        setLoading(false);
        return;
      }

      const validSearches = (searchData ?? []) as BuyerSearch[];
      setSearches(validSearches);

      if (validSearches.length === 0) {
        setLoading(false);
        return;
      }

      const { data: respData, error: respError } = await supabase
        .from('seller_responses')
        .select('id, request_id, seller_id, price, message, photo_urls, created_at')
        .in('request_id', validSearches.map((s) => s.id))
        .order('created_at', { ascending: false });

      if (cancelled) return;

      if (respError) {
        setErrorMsg('Erreur lors du chargement des réponses.');
        setLoading(false);
        return;
      }

      const sellerIds = [...new Set(
        (respData ?? []).map((r) => (r as SellerResponse).seller_id)
      )];
      const { data: sellerProfiles } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .in('id', sellerIds);

      if (cancelled) return;

      const sellerMap = new Map<string, string>();
      for (const p of sellerProfiles ?? []) {
        const name = [p.first_name, p.last_name].filter(Boolean).join(' ') || 'Vendeur';
        sellerMap.set(p.id, name);
      }

      const grouped: Record<string, SellerResponse[]> = {};
      for (const r of (respData ?? []) as SellerResponse[]) {
        if (!grouped[r.request_id]) grouped[r.request_id] = [];
        grouped[r.request_id].push({ ...r, seller_name: sellerMap.get(r.seller_id) || 'Vendeur' });
      }
      setResponses(grouped);
      setLoading(false);
    }

    load();

    channel = supabase
      .channel('buyer_responses_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'seller_responses' },
        () => load()
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'buyer_requests', filter: `buyer_id=eq.${session!.user.id}` },
        () => load()
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'buyer_requests', filter: `buyer_id=eq.${session!.user.id}` },
        () => load()
      )
      .subscribe();

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [session]);

  if (!session) {
    return (
      <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
        <BackButton onClick={onBack} />
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
            <User className="h-8 w-8 text-blue-400" />
          </div>
          <p className="mt-4 text-base font-medium text-slate-600">
            Connectez-vous pour voir vos réponses
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Vos recherches et les réponses des vendeurs sont liées à votre
            compte.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button
              className="h-12 rounded-xl bg-blue-600 px-8 text-white transition-all hover:bg-blue-700 hover:-translate-y-0.5 active:translate-y-0"
              onClick={() => onAuthNeeded('signin')}
            >
              <LogIn className="mr-2 h-5 w-5" />
              Se connecter
            </Button>
            <Button
              variant="outline"
              className="h-12 rounded-xl px-8 transition-all hover:-translate-y-0.5 active:translate-y-0"
              onClick={() => onAuthNeeded('signup')}
            >
              <UserPlus className="mr-2 h-5 w-5" />
              Créer un compte
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-8">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-slate-400">Chargement de vos réponses…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
      <BackButton onClick={onBack} />

      <div className="mt-6 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Mes réponses
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Retrouvez vos recherches et les réponses des vendeurs.
          </p>
        </div>
        {session && (
          <NotificationBell userId={session.user.id} />
        )}
      </div>

      {errorMsg && (
        <p className="mt-6 animate-slide-up rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {errorMsg}
        </p>
      )}

      {!errorMsg && searches.length === 0 && (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <Inbox className="h-8 w-8 text-slate-400" />
          </div>
          <p className="mt-4 text-base font-medium text-slate-600">
            Aucune recherche pour le moment
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Publiez une recherche pour recevoir des réponses des vendeurs.
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-6">
        {searches.map((search, searchIndex) => {
          const searchResponses = responses[search.id] ?? [];
          return (
            <div
              key={search.id}
              style={{ animationDelay: `${searchIndex * 60}ms` }}
              className="animate-slide-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {search.object_name || 'Objet non précisé'}
                  </h3>
                  {search.city && (
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {search.city}
                    </p>
                  )}
                </div>
                <Badge
                  variant={search.status === 'responded' ? 'default' : 'secondary'}
                  className={
                    search.status === 'found'
                      ? 'bg-emerald-500 text-white'
                      : search.status === 'responded'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                  }
                >
                  {search.status === 'found'
                    ? 'Objet trouvé'
                    : search.status === 'responded'
                      ? 'Répondue'
                      : 'En attente'}
                </Badge>
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Publiée le{' '}
                {new Date(search.created_at).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>

              {searchResponses.length === 0 ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-400">
                  <Inbox className="h-4 w-4" />
                  Pas encore de réponse
                </div>
              ) : (
                <div className="mt-4 flex flex-col gap-4">
                  {searchResponses.map((resp) => (
                    <ResponseCard
                      key={resp.id}
                      response={resp}
                      onContact={() => handleContact(resp, search)}
                      contacting={contactingId === resp.id}
                      locked={search.status === 'found'}
                    />
                  ))}
                </div>
              )}

              {search.status === 'found' ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Cet objet a été trouvé. La recherche est fermée.
                </div>
              ) : searchResponses.length > 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                  onClick={() => setFoundDialog(search)}
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Objet trouvé
                </Button>
              ) : null}
            </div>
          );
        })}
      </div>

      {activeChat && session && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white animate-fade-in">
          <ChatPanel
            conversationId={activeChat.conversationId}
            currentUserId={session.user.id}
            otherPersonName={activeChat.sellerName}
            contextLabel={activeChat.contextLabel}
            onBack={() => setActiveChat(null)}
            locked={
              searches.find((s) => s.id === activeChat.searchId)?.status === 'found'
            }
          />
        </div>
      )}

      <AlertDialog
        open={foundDialog !== null}
        onOpenChange={(open) => {
          if (!open) setFoundDialog(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer que vous avez trouvé votre objet ?</AlertDialogTitle>
            <AlertDialogDescription>
              Votre recherche sera fermée et ne sera plus visible par les vendeurs.
              Vous ne pourrez plus recevoir de nouvelles réponses ni de nouveaux messages
              liés à cette recherche.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={markingFound}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleMarkFound}
              disabled={markingFound}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {markingFound ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="mr-2 h-4 w-4" />
              )}
              Confirmer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ResponseCard({
  response,
  onContact,
  contacting,
  locked,
}: {
  response: SellerResponse;
  onContact: () => void;
  contacting: boolean;
  locked?: boolean;
}) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const photoUrls = response.photo_urls;

  const closeLightbox = useCallback(() => setLightbox(null), []);

  const showPrev = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setLightbox((prev) =>
        prev === null ? null : (prev - 1 + photoUrls.length) % photoUrls.length
      );
    },
    [photoUrls.length]
  );

  const showNext = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setLightbox((prev) =>
        prev === null ? null : (prev + 1) % photoUrls.length
      );
    },
    [photoUrls.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowLeft')
        setLightbox((p) => (p === null ? null : (p - 1 + photoUrls.length) % photoUrls.length));
      if (e.key === 'ArrowRight')
        setLightbox((p) => (p === null ? null : (p + 1) % photoUrls.length));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightbox, photoUrls.length]);

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
      {/* Photos */}
      {response.photo_urls.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {response.photo_urls.map((url, i) => (
            <button
              key={i}
              onClick={() => setLightbox(i)}
              className="h-20 w-20 overflow-hidden rounded-lg border border-slate-200 transition-transform hover:scale-105"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Photo ${i + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Seller name + date */}
      <div className="flex items-center justify-between gap-2">
        {response.seller_name && (
          <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <Store className="h-4 w-4 text-blue-500" />
            {response.seller_name}
          </span>
        )}
        <span className="flex items-center gap-1 text-xs text-slate-400">
          <Calendar className="h-3.5 w-3.5" />
          {new Date(response.created_at).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      </div>

      {/* Price */}
      {response.price !== null && (
        <span className="mt-2 flex items-center gap-1 text-lg font-bold text-blue-600">
          <Euro className="h-4 w-4" />
          {response.price.toLocaleString('fr-FR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      )}

      {/* Message */}
      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
        {response.message}
      </p>

      {/* Contact button */}
      {!locked && (
        <Button
          variant="outline"
          size="sm"
          className="mt-3 w-full border-blue-200 text-blue-600 hover:bg-blue-50"
          onClick={onContact}
          disabled={contacting}
        >
          {contacting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Mail className="mr-2 h-4 w-4" />
          )}
          Contacter le vendeur
        </Button>
      )}

      {/* Lightbox */}
      {lightbox !== null && photoUrls[lightbox] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          {photoUrls.length > 1 && (
            <>
              <button
                onClick={showPrev}
                className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={showNext}
                className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrls[lightbox]}
            alt={`Photo ${lightbox + 1}`}
            className="max-h-[90dvh] max-w-[90vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {photoUrls.length > 1 && (
            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white">
              {lightbox + 1} / {photoUrls.length}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                        */
/* -------------------------------------------------------------------------- */

export default function Home() {
  const router = useRouter();
  const [view, setView] = useState<View>('home');
  const [checking, setChecking] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [subscriptionActive, setSubscriptionActive] = useState(false);
  const [subscriptionChecked, setSubscriptionChecked] = useState(false);
  const [searchDraft, setSearchDraft] = useState<SearchDraft>(EMPTY_DRAFT);

  const updateDraft = useCallback(
    (partial: Partial<SearchDraft>) =>
      setSearchDraft((prev) => ({ ...prev, ...partial })),
    []
  );

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        setSession(session);
        const active = await checkSubscriptionActive();
        setSubscriptionActive(active);
        setSubscriptionChecked(true);
      }
      setChecking(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session) {
          setSession(session);
          setSubscriptionChecked(false);
          const active = await checkSubscriptionActive();
          setSubscriptionActive(active);
          setSubscriptionChecked(true);
        } else {
          setSession(null);
          setSubscriptionActive(false);
          setSubscriptionChecked(false);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setView('home');
  };

  if (checking) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-gradient-to-b from-sky-50 to-white">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </main>
    );
  }

  return (
    <main className="flex min-h-[100dvh] flex-col bg-gradient-to-b from-sky-50 to-white">
      {view === 'home' && (
        <HomeScreen
          onNavigate={setView}
          session={session}
          onLogout={handleLogout}
          subscriptionActive={subscriptionActive}
          subscriptionChecked={subscriptionChecked}
        />
      )}
      {view === 'search' && (
        <SearchScreen
          onBack={() => setView('home')}
          onViewResponses={() => setView('my-responses')}
          session={session}
          onAuthNeeded={(mode) =>
            setView(mode === 'signin' ? 'signin' : 'signup')
          }
          subscriptionActive={subscriptionActive}
          subscriptionChecked={subscriptionChecked}
          onGoToSubscription={() => setView('subscription')}
          draft={searchDraft}
          onDraftChange={updateDraft}
        />
      )}
      {view === 'signin' && (
        <SignInScreen
          onBack={() => setView('home')}
          onSignUp={() => setView('signup')}
          onSuccess={() => setView('search')}
        />
      )}
      {view === 'signup' && (
        <SignUpScreen
          onBack={() => setView('home')}
          onSuccess={() => setView('search')}
        />
      )}
      {view === 'my-responses' && (
        <MyResponsesScreen
          onBack={() => setView('home')}
          session={session}
          onAuthNeeded={(mode) =>
            setView(mode === 'signin' ? 'signin' : 'signup')
          }
        />
      )}
      {view === 'subscription' && (
        <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
          <BackButton onClick={() => setView('home')} />
          <div className="mt-6">
            <SubscriptionPage
              successUrl={`${window.location.origin}/`}
              cancelUrl={`${window.location.origin}/`}
              returnUrl={`${window.location.origin}/`}
            />
          </div>
        </div>
      )}
    </main>
  );
}

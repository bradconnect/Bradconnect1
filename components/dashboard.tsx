'use client';

import { useEffect, useState, useRef } from 'react';
import {
  Inbox,
  LogOut,
  Store,
  Menu,
  X,
  Loader2,
  MapPin,
  Calendar,
  Package,
  Image as ImageIcon,
  CheckCircle2,
  Upload,
  Send,
  Trash2,
  Euro,
  MessageCircle,
  ArrowLeft,
  CreditCard,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { supabase, type Profile } from '@/lib/supabase';
import { ChatPanel, getOrCreateConversation } from '@/components/chat-panel';
import { NotificationBell } from '@/components/notification-bell';
import { SubscriptionPage } from '@/components/subscription-page';

type BuyerRequest = {
  id: string;
  object_name: string;
  photo_url: string | null;
  city: string;
  event_date: string | null;
  status: 'pending' | 'responded' | 'closed' | 'found';
  seller_id: string | null;
  buyer_id: string | null;
  created_at: string;
};

/* -------------------------------------------------------------------------- */
/* Main dashboard                                                              */
/* -------------------------------------------------------------------------- */

export function SellerDashboard({ onSignOut }: { onSignOut: () => void }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'requests' | 'messages' | 'subscription'>('requests');
  const [subscriptionActive, setSubscriptionActive] = useState(false);
  const [subscriptionChecked, setSubscriptionChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || cancelled) {
        setLoading(false);
        setSubscriptionChecked(true);
        return;
      }

      // Fetch profile and subscription status in parallel
      const [profileResult, subResult] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle(),
        (async () => {
          const { data: customer } = await supabase
            .from('stripe_customers')
            .select('customer_id')
            .eq('user_id', user.id)
            .is('deleted_at', null)
            .maybeSingle();
          if (!customer) return false;
          const { data: sub } = await supabase
            .from('stripe_subscriptions')
            .select('status')
            .eq('customer_id', customer.customer_id)
            .maybeSingle();
          return sub?.status === 'active' || sub?.status === 'trialing';
        })(),
      ]);

      if (cancelled) return;

      if (profileResult.data) {
        setProfile(profileResult.data as Profile);
      } else if (!profileResult.error) {
        const firstName =
          (user.user_metadata?.first_name as string) || '';
        const lastName = (user.user_metadata?.last_name as string) || '';
        const { data: created } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            first_name: firstName,
            last_name: lastName,
          })
          .select()
          .maybeSingle();
        if (!cancelled && created) setProfile(created as Profile);
      }

      const isActive = await subResult;
      if (!cancelled) {
        setSubscriptionActive(isActive);
        setSubscriptionChecked(true);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    onSignOut();
  };

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-slate-400">Chargement…</p>
        </div>
      </div>
    );
  }

  const firstName = profile?.first_name || '';
  const greeting = firstName ? `Bonjour, ${firstName}` : 'Bonjour';

  return (
    <div className="flex min-h-[100dvh] bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 transition-transform md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-sky-400 text-white">
              <Store className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <span className="text-base font-bold text-white">BradConnect</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-400 hover:text-white md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
          <button
            onClick={() => setActiveView('requests')}
            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
              activeView === 'requests'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Inbox className="h-[18px] w-[18px]" />
            Recherches des acheteurs
          </button>
          <button
            onClick={() => setActiveView('messages')}
            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
              activeView === 'messages'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <MessageCircle className="h-[18px] w-[18px]" />
            Messages
          </button>
          <button
            onClick={() => setActiveView('subscription')}
            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
              activeView === 'subscription'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <CreditCard className="h-[18px] w-[18px]" />
            Abonnement
          </button>
        </nav>

        <div className="border-t border-slate-800 p-3">
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4 shadow-sm md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-slate-600 md:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h2 className="text-xl font-bold text-slate-900">{greeting}</h2>
          </div>
          {profile && <NotificationBell userId={profile.id} />}
        </header>

        <main className="flex-1 overflow-auto p-6 md:p-8">
          {activeView === 'requests' ? (
            <BuyerRequestsPage
              subscriptionActive={subscriptionActive}
              subscriptionChecked={subscriptionChecked}
              onGoToSubscription={() => setActiveView('subscription')}
            />
          ) : activeView === 'messages' ? (
            <SellerMessagesPage />
          ) : (
            <SubscriptionPage
              role="seller"
              successUrl={`${window.location.origin}/seller/dashboard`}
              cancelUrl={`${window.location.origin}/seller/dashboard`}
              returnUrl={`${window.location.origin}/seller/dashboard`}
            />
          )}
        </main>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Buyer Requests page                                                          */
/* -------------------------------------------------------------------------- */

function BuyerRequestsPage({
  subscriptionActive,
  subscriptionChecked,
  onGoToSubscription,
}: {
  subscriptionActive: boolean;
  subscriptionChecked: boolean;
  onGoToSubscription: () => void;
}) {
  const [requests, setRequests] = useState<BuyerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'responded'>('all');

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;

    async function load() {
      const { data, error } = await supabase
        .from('buyer_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) console.error('Error fetching requests:', error);
      if (!cancelled) {
        setRequests((data ?? []) as BuyerRequest[]);
        setLoading(false);
      }
    }

    load();

    channel = supabase
      .channel('buyer_requests_changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'buyer_requests' },
        () => load()
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'buyer_requests' },
        () => load()
      )
      .subscribe();

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  const [respondingTo, setRespondingTo] = useState<BuyerRequest | null>(null);

  const handleResponded = (reqId: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === reqId ? { ...r, status: 'responded' as const } : r
      )
    );
    setRespondingTo(null);
  };

  const filtered =
    filter === 'all' ? requests : requests.filter((r) => r.status === filter);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-slate-400">Chargement des recherches…</p>
        </div>
      </div>
    );
  }

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const respondedCount = requests.filter((r) => r.status === 'responded').length;

  return (
    <div className="mx-auto max-w-4xl animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900">
        Recherches des acheteurs
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Consultez les objets recherchés par les visiteurs et répondez-leur
      </p>

      {subscriptionChecked && !subscriptionActive && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 animate-fade-in">
          <div className="flex items-center gap-2 text-sm text-amber-800">
            <Lock className="h-4 w-4 shrink-0" />
            <span>
              Votre abonnement est inactif. Réactivez-le pour répondre aux demandes.
            </span>
          </div>
          <Button
            size="sm"
            onClick={onGoToSubscription}
            className="shrink-0 bg-amber-600 hover:bg-amber-700"
          >
            S'abonner
          </Button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        <Card>
          <CardContent className="pt-5">
            <p className="text-2xl font-bold text-blue-600">{requests.length}</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">
              Total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-2xl font-bold text-amber-500">{pendingCount}</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">
              En attente
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-2xl font-bold text-emerald-500">
              {respondedCount}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">
              Répondues
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex gap-2">
        {(['all', 'pending', 'responded'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {f === 'all' ? 'Toutes' : f === 'pending' ? 'En attente' : 'Répondues'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center animate-fade-in">
          <Inbox className="h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">
            Aucune recherche dans cette catégorie
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((req, index) => (
            <div
              key={req.id}
              style={{ animationDelay: `${index * 50}ms` }}
              className="animate-slide-up"
            >
              <RequestCard
                request={req}
                onRespond={() => setRespondingTo(req)}
                subscriptionActive={subscriptionActive}
                onGoToSubscription={onGoToSubscription}
              />
            </div>
          ))}
        </div>
      )}

      <RespondDialog
        request={respondingTo}
        onClose={() => setRespondingTo(null)}
        onSent={handleResponded}
      />
    </div>
  );
}

function RequestCard({
  request,
  onRespond,
  subscriptionActive,
  onGoToSubscription,
}: {
  request: BuyerRequest;
  onRespond: () => void;
  subscriptionActive: boolean;
  onGoToSubscription: () => void;
}) {
  const date = new Date(request.created_at);
  const dateStr = date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  const eventDate = request.event_date
    ? new Date(request.event_date).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  const hasPhoto = request.photo_url && request.photo_url.trim() !== '';

  return (
    <Card className="overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      {/* Optional photo */}
      {hasPhoto ? (
        <div className="relative h-40 w-full overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={request.photo_url!}
            alt={request.object_name || 'Objet recherché'}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div className="flex h-32 items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
          <ImageIcon className="h-8 w-8 text-slate-300" />
        </div>
      )}

      <CardContent className="pt-5">
        {/* Object name */}
        <div className="flex items-start gap-2">
          <Package className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
          <h3 className="font-bold leading-tight text-slate-900">
            {request.object_name || 'Objet non précisé'}
          </h3>
        </div>

        {/* Status badge */}
        <div className="mt-3">
          <Badge
            variant="secondary"
            className={
              request.status === 'pending'
                ? 'bg-amber-50 text-amber-700'
                : 'bg-emerald-50 text-emerald-700'
            }
          >
            {request.status === 'pending' ? 'En attente' : 'Répondue'}
          </Badge>
        </div>

        {/* City + event date */}
        <div className="mt-4 flex flex-col gap-2 text-sm text-slate-600">
          {request.city && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400" />
              <span>{request.city}</span>
            </div>
          )}
          {eventDate && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>{eventDate}</span>
            </div>
          )}
        </div>

        {/* Posted date */}
        <p className="mt-3 text-xs text-slate-400">
          Publié le {dateStr}
        </p>

        {/* Respond button */}
        {subscriptionActive ? (
          <Button
            className="mt-4 w-full transition-all hover:-translate-y-0.5 active:translate-y-0"
            variant={request.status === 'responded' ? 'secondary' : 'default'}
            onClick={onRespond}
            disabled={request.status === 'responded'}
          >
            {request.status === 'responded' ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Répondu
              </>
            ) : (
              'Répondre'
            )}
          </Button>
        ) : (
          <Button
            className="mt-4 w-full"
            variant="outline"
            onClick={onGoToSubscription}
          >
            <Lock className="mr-2 h-4 w-4" />
            Abonnement requis
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Respond dialog                                                              */
/* -------------------------------------------------------------------------- */

type PhotoPreview = {
  file: File;
  url: string;
};

function RespondDialog({
  request,
  onClose,
  onSent,
}: {
  request: BuyerRequest | null;
  onClose: () => void;
  onSent: (reqId: string) => void;
}) {
  const [price, setPrice] = useState('');
  const [message, setMessage] = useState('');
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (request) {
      setPrice('');
      setMessage('');
      setPhotos([]);
      setSending(false);
      setErrorMsg('');
    }
  }, [request]);

  useEffect(() => {
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!request) return null;

  const MAX_PHOTOS = 3;

  const handleAddPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const remaining = MAX_PHOTOS - photos.length;
    const toAdd = files.slice(0, remaining);
    const previews = toAdd.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...previews]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSend = async () => {
    if (!message.trim()) {
      setErrorMsg('Veuillez écrire un message.');
      return;
    }

    const priceValue = price.trim()
      ? parseFloat(price.replace(',', '.'))
      : null;
    if (price.trim() && (priceValue === null || isNaN(priceValue))) {
      setErrorMsg('Le prix doit être un nombre valide.');
      return;
    }

    setSending(true);
    setErrorMsg('');

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setErrorMsg('Vous devez être connecté pour répondre.');
      setSending(false);
      return;
    }

    let photoUrls: string[] = [];

    if (photos.length > 0) {
      const uploaded: string[] = [];
      for (const photo of photos) {
        const ext = photo.file.name.split('.').pop() || 'jpg';
        const fileName = `${user.id}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('response-photos')
          .upload(fileName, photo.file);
        if (uploadError) {
          setErrorMsg('Erreur lors du téléversement des photos. Réessayez.');
          setSending(false);
          return;
        }
        const { data: publicUrlData } = supabase.storage
          .from('response-photos')
          .getPublicUrl(fileName);
        uploaded.push(publicUrlData.publicUrl);
      }
      photoUrls = uploaded;
    }

    const { data: insertedResponse, error: insertError } = await supabase
      .from('seller_responses')
      .insert({
        request_id: request.id,
        seller_id: user.id,
        price: priceValue,
        message: message.trim(),
        photo_urls: photoUrls,
      })
      .select('id')
      .maybeSingle();

    if (insertError || !insertedResponse) {
      setErrorMsg("Une erreur est survenue lors de l'envoi. Réessayez.");
      setSending(false);
      return;
    }

    const { error: updateError } = await supabase
      .from('buyer_requests')
      .update({ status: 'responded', seller_id: user.id })
      .eq('id', request.id)
      .eq('status', 'pending');

    if (updateError) {
      setErrorMsg('Réponse envoyée mais mise à jour du statut échouée.');
      setSending(false);
      return;
    }

    // Create a conversation so buyer and seller can chat immediately
    if (request.buyer_id) {
      await getOrCreateConversation({
        buyerId: request.buyer_id,
        sellerId: user.id,
        requestId: request.id,
        responseId: insertedResponse.id,
      });
    }

    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setSending(false);
    onSent(request.id);
  };

  return (
    <Dialog open={!!request} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Répondre à la recherche</DialogTitle>
          <DialogDescription>
            Répondez à « {request.object_name || 'Objet non précisé'} »
            {request.city ? ` — ${request.city}` : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5">
          {/* Photos */}
          <div className="flex flex-col gap-2">
            <Label>
              Photos {photos.length > 0 && `(${photos.length}/${MAX_PHOTOS})`}
            </Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleAddPhotos}
              className="hidden"
            />
            {photos.length < MAX_PHOTOS ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={sending}
                className="flex h-28 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-sm font-medium text-slate-500 transition-colors hover:border-blue-400 hover:text-blue-600 disabled:opacity-50"
              >
                <Upload className="h-5 w-5" />
                Ajouter des photos
                {photos.length > 0 && (
                  <span className="text-xs text-slate-400">
                    ({MAX_PHOTOS - photos.length} restante{MAX_PHOTOS - photos.length > 1 ? 's' : ''})
                  </span>
                )}
              </button>
            ) : (
              <div className="flex h-28 w-full items-center justify-center gap-2 rounded-xl border-2 border-solid border-slate-200 bg-slate-50 text-sm font-medium text-slate-400">
                <ImageIcon className="h-5 w-5" />
                Maximum 3 photos atteint
              </div>
            )}
            {photos.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {photos.map((photo, index) => (
                  <div
                    key={index}
                    className="group relative h-20 w-20 overflow-hidden rounded-lg border border-slate-200"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={`Photo ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(index)}
                      disabled={sending}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 disabled:opacity-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Price */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="price">
              Prix <span className="font-normal text-slate-400">(optionnel)</span>
            </Label>
            <div className="relative">
              <Euro className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="price"
                type="number"
                inputMode="decimal"
                step="0.01"
                placeholder="0,00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={sending}
                className="pl-9"
              />
            </div>
          </div>

          {/* Message */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="message">
              Message <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="message"
              placeholder="Décrivez l'objet que vous proposez, son état, la disponibilité…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={sending}
              rows={4}
            />
          </div>

          {errorMsg && (
            <p className="animate-slide-up rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {errorMsg}
            </p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={sending}
            className="transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            Annuler
          </Button>
          <Button
            onClick={handleSend}
            disabled={sending}
            className="transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            {sending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Envoi…
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Envoyer ma réponse
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* Seller messages page                                                        */
/* -------------------------------------------------------------------------- */

type SellerConversation = {
  id: string;
  buyer_id: string;
  request_id: string;
  updated_at: string;
  buyer_name: string;
  search_name: string;
  search_status: string;
};

function SellerMessagesPage() {
  const [conversations, setConversations] = useState<SellerConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [activeConversationMeta, setActiveConversationMeta] = useState<{
    buyerName: string;
    searchName: string;
    searchStatus: string;
  } | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || cancelled) {
        if (!cancelled) {
          setErrorMsg('Vous devez être connecté.');
          setLoading(false);
        }
        return;
      }
      setCurrentUserId(user.id);

      const { data: convData, error: convError } = await supabase
        .from('conversations')
        .select('id, buyer_id, request_id, updated_at')
        .eq('seller_id', user.id)
        .order('updated_at', { ascending: false });

      if (cancelled) return;

      if (convError) {
        setErrorMsg('Erreur lors du chargement des messages.');
        setLoading(false);
        return;
      }

      const convs = (convData ?? []) as Omit<SellerConversation, 'buyer_name' | 'search_name'>[];

      if (convs.length === 0) {
        setLoading(false);
        return;
      }

      const buyerIds = [...new Set(convs.map((c) => c.buyer_id))];
      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .in('id', buyerIds);

      if (cancelled) return;

      const profileMap = new Map<string, string>();
      for (const p of profileData ?? []) {
        const name = [p.first_name, p.last_name].filter(Boolean).join(' ') || 'Acheteur';
        profileMap.set(p.id, name);
      }

      const requestIds = [...new Set(convs.map((c) => c.request_id))];
      const { data: requestData } = await supabase
        .from('buyer_requests')
        .select('id, object_name, status')
        .in('id', requestIds);

      if (cancelled) return;

      const requestMap = new Map<string, { name: string; status: string }>();
      for (const r of requestData ?? []) {
        requestMap.set(r.id, {
          name: r.object_name || 'Objet non précisé',
          status: r.status,
        });
      }

      const enriched: SellerConversation[] = convs.map((c) => ({
        ...c,
        buyer_name: profileMap.get(c.buyer_id) || 'Acheteur',
        search_name: requestMap.get(c.request_id)?.name || 'Objet non précisé',
        search_status: requestMap.get(c.request_id)?.status || 'pending',
      }));

      setConversations(enriched);
      setLoading(false);

      channel = supabase
        .channel('seller_conversations')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'conversations', filter: `seller_id=eq.${user.id}` },
          () => {
            supabase
              .from('conversations')
              .select('id, buyer_id, request_id, updated_at')
              .eq('seller_id', user.id)
              .order('updated_at', { ascending: false })
              .then(({ data }) => {
                if (!data) return;
                const updated = data as Omit<SellerConversation, 'buyer_name' | 'search_name'>[];
                setConversations((prev) =>
                  updated.map((c) => {
                    const existing = prev.find((p) => p.id === c.id);
                    return existing
                      ? { ...c, buyer_name: existing.buyer_name, search_name: existing.search_name, search_status: existing.search_status }
                      : {
                          ...c,
                          buyer_name: profileMap.get(c.buyer_id) || 'Acheteur',
                          search_name: requestMap.get(c.request_id)?.name || 'Objet non précisé',
                          search_status: requestMap.get(c.request_id)?.status || 'pending',
                        };
                  })
                );
              });
          }
        )
        .subscribe();
    }

    load();

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-slate-400">Chargement des messages…</p>
        </div>
      </div>
    );
  }

  if (activeConversationId && activeConversationMeta && currentUserId) {
    return (
      <div className="flex h-[calc(100dvh-2rem)] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
        <ChatPanel
          conversationId={activeConversationId}
          currentUserId={currentUserId}
          otherPersonName={activeConversationMeta.buyerName}
          contextLabel={activeConversationMeta.searchName}
          onBack={() => {
            setActiveConversationId(null);
            setActiveConversationMeta(null);
          }}
          locked={activeConversationMeta.searchStatus === 'found'}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Messages
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Vos conversations avec les acheteurs.
        </p>
      </div>

      {errorMsg && (
        <p className="animate-slide-up rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {errorMsg}
        </p>
      )}

      {!errorMsg && conversations.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <MessageCircle className="h-8 w-8 text-slate-400" />
          </div>
          <p className="mt-4 text-base font-medium text-slate-600">
            Aucun message pour le moment
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Les conversations avec les acheteurs apparaîtront ici.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {conversations.map((conv, index) => (
          <button
            key={conv.id}
            style={{ animationDelay: `${index * 40}ms` }}
            onClick={() => {
              setActiveConversationId(conv.id);
              setActiveConversationMeta({
                buyerName: conv.buyer_name,
                searchName: conv.search_name,
                searchStatus: conv.search_status,
              });
            }}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 text-left transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/50 hover:shadow-sm animate-slide-up"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="flex flex-1 flex-col">
              <span className="font-semibold text-slate-900">
                {conv.buyer_name}
              </span>
              <span className="text-sm text-slate-500">
                Recherche : {conv.search_name}
              </span>
            </div>
            <span className="text-xs text-slate-400">
              {new Date(conv.updated_at).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'short',
              })}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}


'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/lib/supabase';

type AuthState = 'idle' | 'submitting' | 'error';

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
/* Sign-up screen                                                              */
/* -------------------------------------------------------------------------- */

export function SignUpScreen({
  onBack,
}: {
  onBack: () => void;
}) {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [state, setState] = useState<AuthState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'submitting') return;

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setErrorMsg('Veuillez remplir tous les champs obligatoires.');
      setState('error');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Le mot de passe doit contenir au moins 6 caractères.');
      setState('error');
      return;
    }
    if (password !== confirm) {
      setErrorMsg('Les mots de passe ne correspondent pas.');
      setState('error');
      return;
    }
    if (!accepted) {
      setErrorMsg("Veuillez accepter les conditions d'utilisation.");
      setState('error');
      return;
    }

    setState('submitting');
    setErrorMsg('');

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          role: 'seller',
        },
      },
    });

    if (error) {
      if (error.message.toLowerCase().includes('already')) {
        setErrorMsg('Un compte existe déjà avec cet e-mail.');
      } else {
        setErrorMsg(
          'Une erreur est survenue lors de la création du compte. Réessayez.'
        );
      }
      setState('error');
      return;
    }

    router.replace('/seller/dashboard');
  };

  return (
    <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
      <BackButton onClick={onBack} />

      <div className="mt-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Créer un compte vendeur
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Inscrivez-vous pour répondre aux recherches et organiser vos
          rendez-vous à la braderie.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 flex w-full max-w-sm flex-col gap-5 self-center"
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="firstName">Prénom</Label>
            <Input
              id="firstName"
              placeholder="Marie"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              disabled={state === 'submitting'}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="lastName">Nom</Label>
            <Input
              id="lastName"
              placeholder="Dubois"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              disabled={state === 'submitting'}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            placeholder="marie.dubois@email.fr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Mot de passe</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="confirm">Confirmer le mot de passe</Label>
          <Input
            id="confirm"
            type="password"
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex items-start gap-3">
          <Checkbox
            id="terms"
            checked={accepted}
            onCheckedChange={(v) => setAccepted(v === true)}
            disabled={state === 'submitting'}
            className="mt-0.5"
          />
          <Label
            htmlFor="terms"
            className="text-sm font-normal leading-snug text-slate-600"
          >
            J&apos;accepte les conditions d&apos;utilisation de BradConnect
          </Label>
        </div>

        {state === 'error' && (
          <p className="animate-slide-up rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorMsg}
          </p>
        )}

        <Button
          type="submit"
          disabled={state === 'submitting'}
          className="h-14 rounded-2xl bg-blue-600 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0"
        >
          {state === 'submitting' ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Création…
            </>
          ) : (
            'Créer mon compte'
          )}
        </Button>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Sign-in screen                                                              */
/* -------------------------------------------------------------------------- */

export function SignInScreen({
  onBack,
}: {
  onBack: () => void;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [state, setState] = useState<AuthState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'submitting') return;

    if (!email.trim() || !password) {
      setErrorMsg('Veuillez saisir votre e-mail et votre mot de passe.');
      setState('error');
      return;
    }

    setState('submitting');
    setErrorMsg('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setErrorMsg('E-mail ou mot de passe incorrect.');
      setState('error');
      return;
    }

    const role = data.user?.user_metadata?.role;
    if (role === 'buyer') {
      await supabase.auth.signOut();
      setErrorMsg(
        'Ce compte est un compte acheteur. Utilisez la connexion acheteur.'
      );
      setState('error');
      return;
    }

    router.replace('/seller/dashboard');
  };

  return (
    <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
      <BackButton onClick={onBack} />

      <div className="mt-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Se connecter
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Accédez à votre espace vendeur pour répondre aux recherches.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 flex w-full max-w-sm flex-col gap-5 self-center"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="signin-email">E-mail</Label>
          <Input
            id="signin-email"
            type="email"
            placeholder="marie.dubois@email.fr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="signin-password">Mot de passe</Label>
          <Input
            id="signin-password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        {state === 'error' && (
          <p className="animate-slide-up rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorMsg}
          </p>
        )}

        <Button
          type="submit"
          disabled={state === 'submitting'}
          className="h-14 rounded-2xl bg-blue-600 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0"
        >
          {state === 'submitting' ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Connexion…
            </>
          ) : (
            'Se connecter'
          )}
        </Button>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Buyer auth screens                                                           */
/* -------------------------------------------------------------------------- */

export function BuyerSignInScreen({
  onBack,
  onSuccess,
}: {
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [state, setState] = useState<AuthState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'submitting') return;

    if (!email.trim() || !password) {
      setErrorMsg('Veuillez remplir tous les champs.');
      setState('error');
      return;
    }

    setState('submitting');
    setErrorMsg('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setErrorMsg('E-mail ou mot de passe incorrect.');
      setState('error');
      return;
    }

    const role = data.user?.user_metadata?.role;
    if (role === 'seller') {
      await supabase.auth.signOut();
      setErrorMsg(
        'Ce compte est un compte vendeur. Utilisez la connexion vendeur.'
      );
      setState('error');
      return;
    }

    onSuccess();
  };

  return (
    <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
      <BackButton onClick={onBack} />

      <div className="mt-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Connexion acheteur
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Connectez-vous pour retrouver vos recherches et les réponses des
          vendeurs.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 flex w-full max-w-sm flex-col gap-5 self-center"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="buyer-signin-email">E-mail</Label>
          <Input
            id="buyer-signin-email"
            type="email"
            placeholder="marie.dubois@email.fr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="buyer-signin-password">Mot de passe</Label>
          <Input
            id="buyer-signin-password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        {state === 'error' && (
          <p className="animate-slide-up rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorMsg}
          </p>
        )}

        <Button
          type="submit"
          disabled={state === 'submitting'}
          className="h-14 rounded-2xl bg-blue-600 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0"
        >
          {state === 'submitting' ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Connexion…
            </>
          ) : (
            'Se connecter'
          )}
        </Button>
      </form>
    </div>
  );
}

export function BuyerSignUpScreen({
  onBack,
  onSuccess,
}: {
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [state, setState] = useState<AuthState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'submitting') return;

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setErrorMsg('Veuillez remplir tous les champs obligatoires.');
      setState('error');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Le mot de passe doit contenir au moins 6 caractères.');
      setState('error');
      return;
    }
    if (password !== confirm) {
      setErrorMsg('Les mots de passe ne correspondent pas.');
      setState('error');
      return;
    }
    if (!accepted) {
      setErrorMsg("Veuillez accepter les conditions d'utilisation.");
      setState('error');
      return;
    }

    setState('submitting');
    setErrorMsg('');

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          role: 'buyer',
        },
      },
    });

    if (error) {
      if (error.message.toLowerCase().includes('already')) {
        setErrorMsg('Un compte existe déjà avec cet e-mail.');
      } else {
        setErrorMsg(
          'Une erreur est survenue lors de la création du compte. Réessayez.'
        );
      }
      setState('error');
      return;
    }

    onSuccess();
  };

  return (
    <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
      <BackButton onClick={onBack} />

      <div className="mt-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Créer un compte acheteur
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Créez votre compte pour publier vos recherches et suivre les
          réponses des vendeurs.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 flex w-full max-w-sm flex-col gap-5 self-center"
      >
        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="buyer-signup-firstname">Prénom</Label>
            <Input
              id="buyer-signup-firstname"
              placeholder="Marie"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              disabled={state === 'submitting'}
            />
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="buyer-signup-lastname">Nom</Label>
            <Input
              id="buyer-signup-lastname"
              placeholder="Dubois"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              disabled={state === 'submitting'}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="buyer-signup-email">E-mail</Label>
          <Input
            id="buyer-signup-email"
            type="email"
            placeholder="marie.dubois@email.fr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="buyer-signup-password">Mot de passe</Label>
          <Input
            id="buyer-signup-password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="buyer-signup-confirm">
            Confirmer le mot de passe
          </Label>
          <Input
            id="buyer-signup-confirm"
            type="password"
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={state === 'submitting'}
          />
        </div>

        <div className="flex items-start gap-3">
          <Checkbox
            id="buyer-terms"
            checked={accepted}
            onCheckedChange={(v) => setAccepted(v === true)}
            disabled={state === 'submitting'}
            className="mt-0.5"
          />
          <Label
            htmlFor="buyer-terms"
            className="text-sm font-normal leading-snug text-slate-600"
          >
            J&apos;accepte les conditions d&apos;utilisation et la politique
            de confidentialité.
          </Label>
        </div>

        {state === 'error' && (
          <p className="animate-slide-up rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorMsg}
          </p>
        )}

        <Button
          type="submit"
          disabled={state === 'submitting'}
          className="h-14 rounded-2xl bg-blue-600 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0"
        >
          {state === 'submitting' ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Création…
            </>
          ) : (
            'Créer mon compte'
          )}
        </Button>
      </form>
    </div>
  );
}

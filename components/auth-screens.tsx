'use client';

import { useState, FormEvent } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/lib/supabase';

type AuthState = 'idle' | 'submitting' | 'error';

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

export function SignUpScreen({
  onBack,
  onSuccess,
}: {
  onBack: () => void;
  onSuccess?: () => void;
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

    if (onSuccess) {
      onSuccess();
    }
  };

  return (
    <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
      <BackButton onClick={onBack} />

      <div className="mt-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Créer un compte
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Un seul compte pour acheter et vendre sur BradConnect. Publiez vos
          recherches et répondez à celles des autres.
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

export function SignInScreen({
  onBack,
  onSuccess,
  onSignUp,
}: {
  onBack: () => void;
  onSuccess?: () => void;
  onSignUp: () => void;
}) {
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

    if (onSuccess) {
      onSuccess();
    }
  };

  return (
    <div className="flex flex-1 flex-col px-6 py-8 animate-fade-in">
      <BackButton onClick={onBack} />

      <div className="mt-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Se connecter
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Accédez à votre espace BradConnect pour acheter et vendre.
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

        <p className="text-center text-sm text-slate-500">
          Pas encore de compte ?{' '}
          <button
            type="button"
            onClick={onSignUp}
            className="font-semibold text-blue-600 transition-colors hover:text-blue-700"
          >
            Créer un compte
          </button>
        </p>
      </form>
    </div>
  );
}

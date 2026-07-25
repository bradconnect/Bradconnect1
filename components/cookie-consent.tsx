'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, Check, X, Settings, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const STORAGE_KEY = 'bradconnect_cookie_consent';
const STORAGE_VALUE_KEY = 'bradconnect_cookie_consent_value';

type ConsentValue = 'accepted' | 'rejected' | 'custom';

type CookiePreferences = {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
};

const DEFAULT_PREFS: CookiePreferences = {
  essential: true,
  analytics: false,
  marketing: false,
};

function loadStoredConsent(): ConsentValue | null {
  if (typeof window === 'undefined') return null;
  try {
    return (localStorage.getItem(STORAGE_KEY) as ConsentValue) || null;
  } catch {
    return null;
  }
}

function loadStoredPrefs(): CookiePreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(STORAGE_VALUE_KEY);
    if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return DEFAULT_PREFS;
}

function saveConsent(value: ConsentValue, prefs: CookiePreferences) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
    localStorage.setItem(STORAGE_VALUE_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore */
  }
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [prefs, setPrefs] = useState<CookiePreferences>(DEFAULT_PREFS);

  useEffect(() => {
    const stored = loadStoredConsent();
    if (!stored) {
      const timer = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  function handleAccept() {
    const allAccepted: CookiePreferences = {
      essential: true,
      analytics: true,
      marketing: true,
    };
    saveConsent('accepted', allAccepted);
    setVisible(false);
  }

  function handleReject() {
    saveConsent('rejected', DEFAULT_PREFS);
    setVisible(false);
  }

  function handleCustomSave() {
    saveConsent('custom', prefs);
    setShowCustomize(false);
    setVisible(false);
  }

  function openCustomize() {
    setPrefs(loadStoredPrefs());
    setShowCustomize(true);
  }

  if (!visible) return null;

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-[60] animate-slide-up px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Cookie className="h-6 w-6" />
            </div>

            <div className="flex-1">
              <h2 className="text-sm font-bold text-slate-900">
                Cookies &amp; confidentialité
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                BradConnect utilise des cookies pour assurer le bon
                fonctionnement du site et améliorer votre expérience. Vous
                pouvez choisir d&apos;accepter ou de refuser les cookies non
                essentiels.{' '}
                <Link
                  href="/legal/cookies"
                  className="font-medium text-blue-600 underline-offset-2 hover:underline"
                >
                  En savoir plus
                </Link>
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Button
                  onClick={handleAccept}
                  size="sm"
                  className="h-9 bg-blue-600 hover:bg-blue-700"
                >
                  <Check className="mr-1.5 h-4 w-4" />
                  Accepter
                </Button>
                <Button
                  onClick={handleReject}
                  size="sm"
                  variant="outline"
                  className="h-9 border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  <X className="mr-1.5 h-4 w-4" />
                  Refuser
                </Button>
                <Button
                  onClick={openCustomize}
                  size="sm"
                  variant="ghost"
                  className="h-9 text-slate-600 hover:bg-slate-100"
                >
                  <Settings className="mr-1.5 h-4 w-4" />
                  Personnaliser
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showCustomize} onOpenChange={setShowCustomize}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
              Personnaliser les cookies
            </DialogTitle>
            <DialogDescription>
              Choisissez les catégories de cookies que vous acceptez. Les
              cookies essentiels sont toujours activés pour le bon
              fonctionnement du site.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <CookieToggle
              id="essential"
              label="Cookies essentiels"
              description="Nécessaires au fonctionnement du site (authentification, sécurité)."
              checked
              disabled
            />
            <CookieToggle
              id="analytics"
              label="Cookies d'analyse"
              description="Nous aident à comprendre comment vous utilisez le site pour l'améliorer."
              checked={prefs.analytics}
              onCheckedChange={(v) => setPrefs((p) => ({ ...p, analytics: v }))}
            />
            <CookieToggle
              id="marketing"
              label="Cookies marketing"
              description="Permettent de proposer du contenu et des offres pertinentes."
              checked={prefs.marketing}
              onCheckedChange={(v) => setPrefs((p) => ({ ...p, marketing: v }))}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowCustomize(false)}
              className="h-9"
            >
              Annuler
            </Button>
            <Button
              onClick={handleCustomSave}
              className="h-9 bg-blue-600 hover:bg-blue-700"
            >
              Enregistrer mes choix
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CookieToggle({
  id,
  label,
  description,
  checked,
  disabled,
  onCheckedChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange?: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3">
      <div className="flex-1">
        <Label htmlFor={id} className="text-sm font-semibold text-slate-900">
          {label}
        </Label>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      </div>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
        className="mt-0.5 shrink-0"
      />
    </div>
  );
}

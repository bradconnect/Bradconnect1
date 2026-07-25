'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  Navigation,
  Store,
  ArrowLeft,
  Loader2,
  CalendarDays,
  X,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';

type Braderie = {
  id: string;
  name: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  city: string;
  postal_code: string | null;
  department: string | null;
  address: string | null;
  description: string | null;
};

const MONTHS_FR = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

const DAYS_FR = [
  'dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi',
];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  return `${DAYS_FR[d.getDay()]} ${d.getDate()} ${MONTHS_FR[d.getMonth()]} ${d.getFullYear()}`;
}

function formatTime(time: string | null): string {
  if (!time) return '';
  return time.slice(0, 5);
}

function buildMapsUrl(b: Braderie): string {
  const query = [b.name, b.address, b.postal_code, b.city].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default function BraderiesPage() {
  const [braderies, setBraderies] = useState<Braderie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchBraderies() {
      const { data, error } = await supabase
        .from('braderies')
        .select('*')
        .gte('event_date', new Date().toISOString().slice(0, 10))
        .order('event_date', { ascending: true });

      if (error) {
        setError(true);
      } else {
        setBraderies((data as Braderie[]) ?? []);
      }
      setLoading(false);
    }
    fetchBraderies();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return braderies;
    return braderies.filter((b) => {
      return (
        b.city?.toLowerCase().includes(q) ||
        b.postal_code?.toLowerCase().includes(q) ||
        b.department?.toLowerCase().includes(q) ||
        b.name?.toLowerCase().includes(q)
      );
    });
  }, [braderies, search]);

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 top-20 h-64 w-64 rounded-full bg-blue-200/30 blur-3xl animate-blob" />
        <div className="absolute -right-20 bottom-20 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl animate-blob" style={{ animationDelay: '4s' }} />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-6 py-10 animate-fade-in">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à l&apos;accueil
        </Link>

        <div className="mt-6">
          <div className="h-px w-12 rounded-full bg-blue-500 mb-5" />
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Trouver une braderie
          </h1>
          <p className="mt-3 text-base text-slate-500">
            Découvrez les braderies, brocantes et vide-greniers à venir près de
            chez vous.
          </p>
        </div>

        {/* Search bar */}
        <div className="relative mt-8">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            placeholder="Ville, département ou code postal…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 rounded-xl border-slate-300 pl-12 text-base"
          />
        </div>

        {/* Content */}
        <div className="mt-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p className="mt-4 text-sm">Chargement des événements…</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                <X className="h-7 w-7" />
              </span>
              <p className="mt-4 text-sm text-red-600">
                Une erreur est survenue lors du chargement. Réessayez.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-up">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-400">
                <CalendarDays className="h-8 w-8" />
              </span>
              <p className="mt-6 text-lg font-semibold text-slate-700">
                Aucune braderie disponible pour le moment.
              </p>
              <p className="mt-2 max-w-sm text-sm text-slate-500">
                Revenez bientôt ! De nouveaux événements seront ajoutés
                régulièrement.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((b) => (
                <div
                  key={b.id}
                  className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-blue-200 hover:shadow-md hover:-translate-y-0.5 animate-fade-up"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-slate-900">
                      {b.name}
                    </h3>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Store className="h-4.5 w-4.5" />
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Calendar className="h-4 w-4 shrink-0 text-blue-500" />
                      <span className="capitalize">{formatDate(b.event_date)}</span>
                    </div>
                    {(b.start_time || b.end_time) && (
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock className="h-4 w-4 shrink-0 text-blue-500" />
                        <span>
                          {b.start_time ? formatTime(b.start_time) : '—'}
                          {' – '}
                          {b.end_time ? formatTime(b.end_time) : '—'}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin className="h-4 w-4 shrink-0 text-blue-500" />
                      <span>
                        {b.city}
                        {b.postal_code ? `, ${b.postal_code}` : ''}
                      </span>
                    </div>
                    {b.address && (
                      <p className="text-sm text-slate-500">{b.address}</p>
                    )}
                  </div>

                  {b.description && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-500">
                      {b.description}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-2 pt-1">
                    <a
                      href={buildMapsUrl(b)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                    >
                      <Navigation className="h-4 w-4" />
                      Ouvrir dans Google Maps
                    </a>
                    {b.department && (
                      <Badge variant="secondary" className="ml-auto">
                        {b.department}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

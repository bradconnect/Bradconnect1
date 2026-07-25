import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function LegalPageHeader({
  title,
  subtitle,
  lastUpdated,
}: {
  title: string;
  subtitle?: string;
  lastUpdated: string;
}) {
  return (
    <header className="mb-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à l'accueil
      </Link>
      <div className="h-px w-12 rounded-full bg-blue-500 mb-6" />
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-3 text-base text-slate-500">{subtitle}</p>
      )}
      <p className="mt-4 text-sm text-slate-400">
        Dernière mise à jour : {lastUpdated}
      </p>
    </header>
  );
}

export function LegalSection({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        <span className="mr-2 text-blue-600">{number}</span>
        {title}
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-slate-600">
        {children}
      </div>
    </section>
  );
}

export function LegalSubSection({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="ml-4 border-l-2 border-slate-100 pl-4">
      {title && (
        <h3 className="mb-2 text-sm font-semibold text-slate-700">{title}</h3>
      )}
      <div className="space-y-2 text-sm leading-relaxed text-slate-600">
        {children}
      </div>
    </div>
  );
}

export function LegalPlaceholder({ label }: { label: string }) {
  return (
    <span className="rounded-md bg-amber-50 px-1.5 py-0.5 font-medium text-amber-700 ring-1 ring-amber-200">
      [À compléter : {label}]
    </span>
  );
}



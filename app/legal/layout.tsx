import type { ReactNode } from 'react';

export default function LegalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#f0f6ff_0%,_#f8fafc_50%,_#ffffff_100%)]">
      <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
        {children}
      </div>
    </div>
  );
}

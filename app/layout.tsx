import './globals.css';
import type { Metadata } from 'next';
import { SiteFooter } from '@/components/site-footer';
import { CookieConsent } from '@/components/cookie-consent';

export const metadata: Metadata = {
  title: 'BradConnect — Ne cherchez plus, trouvez.',
  description:
    "BradConnect connecte les visiteurs et les vendeurs des braderies, brocantes et vide-greniers. Publiez ce que vous recherchez avant l'événement, recevez des réponses des vendeurs et retrouvez-vous le jour J.",
  openGraph: {
    title: 'BradConnect — Ne cherchez plus, trouvez.',
    description:
      "Publiez vos recherches avant la braderie, échangez avec les vendeurs et trouvez l'objet de vos rêves.",
    locale: 'fr_FR',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <div className="flex min-h-screen flex-col">
          {children}
          <SiteFooter />
        </div>
        <CookieConsent />
      </body>
    </html>
  );
}

import {
  LegalPageHeader,
  LegalSection,
  LegalSubSection,
  LegalPlaceholder,
} from '@/components/legal-page';

export const metadata = {
  title: 'Politique de cookies — BradConnect',
  description: 'Politique relative à lutilisation des cookies sur BradConnect.',
};

export default function CookiesPage() {
  return (
    <>
      <LegalPageHeader
        title="Politique de cookies"
        subtitle="Information sur l'utilisation des cookies et technologies similaires."
        lastUpdated="24 juillet 2026"
      />

      <LegalSection number="Article 1" title="Préambule">
        <p>
          Cette politique a pour objet d'informer les Utilisateurs sur
          l'utilisation des cookies par la plateforme BradConnect, éditée par{' '}
          <LegalPlaceholder label="raison sociale de l'éditeur" />.
        </p>
      </LegalSection>

      <LegalSection number="Article 2" title="Qu'est-ce qu'un cookie ?">
        <p>
          Un cookie est un petit fichier déposé sur le terminal de l'Utilisateur
          lors de la visite d'un site. Il permet de mémoriser des informations
          relatives à la navigation et d'offrir certaines fonctionnalités.
        </p>
      </LegalSection>

      <LegalSection number="Article 3" title="Cookies utilisés">
        <LegalSubSection title="Cookies strictement nécessaires">
          <p>
            Ces cookies sont indispensables au fonctionnement de la plateforme
            (authentification, session de connexion, sécurité). Ils ne
            nécessitent pas de consentement.
          </p>
        </LegalSubSection>
        <LegalSubSection title="Cookies de mesure d'audience">
          <p>
            Ces cookies permettent d'établir des statistiques de fréquentation
            et d'utilisation de la plateforme, dans le but d'améliorer son
            contenu et son ergonomie. Ils nécessitent le consentement de
            l'Utilisateur, sauf s'ils sont strictement anonymisés.
          </p>
        </LegalSubSection>
        <LegalSubSection title="Cookies tiers">
          <p>
            La plateforme peut recourir à des cookies tiers (par exemple pour
            le paiement via Stripe). Ces cookies sont soumis aux politiques de
            confidentialité de leurs éditeurs respectifs.
          </p>
        </LegalSubSection>
      </LegalSection>

      <LegalSection number="Article 4" title="Durée de conservation">
        <p>
          Les cookies sont conservés pour une durée maximale de 13 mois, à
          compter de leur dépôt. Le consentement recueilli est valable pour la
          même durée.
        </p>
      </LegalSection>

      <LegalSection number="Article 5" title="Gestion des cookies">
        <p>
          L'Utilisateur peut à tout moment configurer son navigateur pour
          accepter, refuser ou supprimer les cookies. Les réglages se trouvent
          généralement dans le menu « Options » ou « Préférences » du
          navigateur.
        </p>
        <p>
          Le refus des cookies strictement nécessaires peut altérer le
          fonctionnement de la plateforme.
        </p>
        <p>
          Liens utiles selon votre navigateur :
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Chrome :{' '}
            <a
              href="https://support.google.com/chrome/answer/95647"
              className="text-blue-600 underline hover:text-blue-700"
              target="_blank"
              rel="noopener noreferrer"
            >
              support.google.com/chrome
            </a>
          </li>
          <li>
            Firefox :{' '}
            <a
              href="https://support.mozilla.org/fr/kb/cookies-informations-sauvees-par-sites-web"
              className="text-blue-600 underline hover:text-blue-700"
              target="_blank"
              rel="noopener noreferrer"
            >
              support.mozilla.org
            </a>
          </li>
          <li>
            Safari :{' '}
            <a
              href="https://support.apple.com/fr-fr/guide/safari/sfri11471/mac"
              className="text-blue-600 underline hover:text-blue-700"
              target="_blank"
              rel="noopener noreferrer"
            >
              support.apple.com
            </a>
          </li>
        </ul>
      </LegalSection>

      <LegalSection number="Article 6" title="Contact">
        <p>
          Pour toute question relative à cette politique :{' '}
          <LegalPlaceholder label="adresse e-mail de contact" />
        </p>
      </LegalSection>
    </>
  );
}

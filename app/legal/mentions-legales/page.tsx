import {
  LegalPageHeader,
  LegalSection,
  LegalSubSection,
  LegalPlaceholder,
} from '@/components/legal-page';

export const metadata = {
  title: 'Mentions légales — BradConnect',
  description: 'Mentions légales de la plateforme BradConnect.',
};

export default function MentionsLegalesPage() {
  return (
    <>
      <LegalPageHeader
        title="Mentions légales"
        lastUpdated="24 juillet 2026"
      />

      <LegalSection number="Article 1" title="Éditeur de la plateforme">
        <p>
          La plateforme BradConnect est éditée par :
        </p>
        <ul className="list-none space-y-1 pl-0">
          <li>Raison sociale : <LegalPlaceholder label="raison sociale" /></li>
          <li>Forme juridique : <LegalPlaceholder label="forme juridique" /></li>
          <li>Capital social : <LegalPlaceholder label="capital social" /></li>
          <li>Siège social : <LegalPlaceholder label="adresse du siège social" /></li>
          <li>RCS / SIRET : <LegalPlaceholder label="numéro SIRET" /></li>
          <li>TVA intracommunautaire : <LegalPlaceholder label="numéro de TVA intracommunautaire" /></li>
          <li>
            Directeur ou responsable de la publication :{' '}
            <LegalPlaceholder label="nom du responsable de la publication" />
          </li>
          <li>
            Adresse e-mail : <LegalPlaceholder label="adresse e-mail de contact" />
          </li>
        </ul>
      </LegalSection>

      <LegalSection number="Article 2" title="Hébergeur">
        <p>
          La plateforme est hébergée par :
        </p>
        <ul className="list-none space-y-1 pl-0">
          <li>
            Raison sociale de l'hébergeur :{' '}
            <LegalPlaceholder label="raison sociale de l'hébergeur" />
          </li>
          <li>
            Adresse : <LegalPlaceholder label="adresse de l'hébergeur" />
          </li>
          <li>
            Contact : <LegalPlaceholder label="adresse e-mail ou téléphone de l'hébergeur" />
          </li>
        </ul>
      </LegalSection>

      <LegalSection number="Article 3" title="Prestataire de paiement">
        <p>
          Les paiements sont traités par Stripe, Inc. (355 O'Connor Street, 10th
          Floor, San Francisco, CA 94104, États-Unis). Les données bancaires ne
          transitent pas par les serveurs de l'Éditeur.
        </p>
      </LegalSection>

      <LegalSection number="Article 4" title="Propriété intellectuelle">
        <p>
          L'ensemble des éléments de la plateforme (textes, graphismes, logo,
          marque, design, structure) est la propriété de l'Éditeur, sauf
          mention contraire. Toute reproduction, représentation ou diffusion,
          totale ou partielle, sans autorisation préalable, est interdite.
        </p>
      </LegalSection>

      <LegalSection number="Article 5" title="Responsabilité">
        <p>
          L'Éditeur s'efforce de fournir une plateforme accessible et
          fonctionnelle. Il ne saurait être tenu responsable des erreurs,
          indisponibilités temporaires, ou des contenus et comportements des
          Utilisateurs. Les transactions et échanges entre Utilisateurs
          relèvent de leur seule responsabilité.
        </p>
      </LegalSection>

      <LegalSection number="Article 6" title="Liens vers d'autres sites">
        <p>
          La plateforme peut contenir des liens vers des sites tiers. L'Éditeur
          n'exerce aucun contrôle sur ces sites et décline toute responsabilité
          quant à leur contenu.
        </p>
      </LegalSection>

      <LegalSection number="Article 7" title="Droit applicable">
        <p>
          Les présentes mentions légales sont soumises au droit français. Les
          juridictions françaises sont compétentes pour connaître des litiges
          éventuels.
        </p>
      </LegalSection>

      <LegalSection number="Article 8" title="Médiation de la consommation">
        <p>
          Conformément à l'article L612-1 du Code de la consommation, le
          consommateur peut recourir gratuitement à un médiateur de la
          consommation en vue de la résolution amiable d'un litige.
        </p>
      </LegalSection>
    </>
  );
}

import {
  LegalPageHeader,
  LegalSection,
  LegalSubSection,
  LegalPlaceholder,
} from '@/components/legal-page';

export const metadata = {
  title: 'Politique de confidentialité — BradConnect',
  description: 'Politique de protection des données personnelles (RGPD).',
};

export default function ConfidentialitePage() {
  return (
    <>
      <LegalPageHeader
        title="Politique de confidentialité"
        subtitle="Protection des données personnelles conformément au RGPD."
        lastUpdated="24 juillet 2026"
      />

      <LegalSection number="Article 1" title="Responsable du traitement">
        <p>
          Le responsable du traitement des données personnelles est{' '}
          <LegalPlaceholder label="raison sociale de l'éditeur" />, dont le
          siège social est situé <LegalPlaceholder label="adresse du siège social" />.
        </p>
        <p>
          Pour toute question relative au traitement de vos données :{' '}
          <LegalPlaceholder label="adresse e-mail de contact" />
        </p>
      </LegalSection>

      <LegalSection number="Article 2" title="Données collectées">
        <p>La plateforme collecte les catégories de données suivantes :</p>
        <LegalSubSection title="Données de compte">
          <p>
            Nom, prénom, adresse e-mail, mot de passe (chiffré), rôle
            (acheteur ou vendeur), numéro de téléphone, entreprise, biographie,
            photo de profil.
          </p>
        </LegalSubSection>
        <LegalSubSection title="Données de recherche et de réponse">
          <p>
            Objet recherché, catégorie, description, budget, ville, date
            d'événement, photo, ainsi que les réponses et messages échangés.
          </p>
        </LegalSubSection>
        <LegalSubSection title="Données de paiement">
          <p>
            Les données de paiement sont traitées par le prestataire Stripe.
            L'Éditeur ne stocke pas les coordonnées bancaires.
          </p>
        </LegalSubSection>
        <LegalSubSection title="Données techniques">
          <p>
            Adresse IP, type de navigateur, données de navigation collectées
            via cookies et technologies similaires.
          </p>
        </LegalSubSection>
      </LegalSection>

      <LegalSection number="Article 3" title="Finalités du traitement">
        <ul className="list-disc space-y-1 pl-5">
          <li>Création et gestion du compte utilisateur ;</li>
          <li>Fourniture du service de mise en relation ;</li>
          <li>Traitement des paiements et gestion des abonnements ;</li>
          <li>Envoi de notifications et de messages ;</li>
          <li>Respect des obligations légales ;</li>
          <li>Amélioration de la plateforme et statistiques d'usage.</li>
        </ul>
      </LegalSection>

      <LegalSection number="Article 4" title="Base légale">
        <p>
          Les traitements reposent sur les bases légales suivantes :
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            L'exécution du contrat pour la création de compte et la fourniture
            du service ;
          </li>
          <li>
            Le consentement pour la collecte de données facultatives et le
            dépôt de cookies ;
          </li>
          <li>
            L'intérêt légitime pour l'amélioration de la plateforme et la
            sécurité ;
          </li>
          <li>
            Le respect des obligations légales pour la conservation de
            certaines données.
          </li>
        </ul>
      </LegalSection>

      <LegalSection number="Article 5" title="Durée de conservation">
        <p>
          Les données sont conservées pendant la durée nécessaire à la
          fourniture du service, puis archivées ou supprimées selon les
          obligations légales applicables :
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Données de compte : jusqu'à la suppression du compte ;</li>
          <li>
            Données de transaction et de messagerie : durée de la relation
            contractuelle, prolongée le cas échéant par les obligations
            légales ;
          </li>
          <li>Données techniques : 13 mois maximum.</li>
        </ul>
      </LegalSection>

      <LegalSection number="Article 6" title="Destinataires des données">
        <p>
          Les données sont accessibles à l'Éditeur, à ses prestataires
          techniques (hébergeur, prestataire de paiement Stripe, fournisseur
          d'infrastructure) et, le cas échéant, aux autorités compétentes sur
          demande légale.
        </p>
      </LegalSection>

      <LegalSection number="Article 7" title="Transferts hors UE">
        <p>
          Le prestataire de paiement Stripe peut traiter des données en dehors
          de l'Union européenne, dans des conditions conformes au RGPD
          (clauses contractuelles types ou décision d'adéquation).
        </p>
      </LegalSection>

      <LegalSection number="Article 8" title="Droits des personnes">
        <p>
          Conformément au RGPD, vous disposez des droits suivants :
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Droit d'accès à vos données ;</li>
          <li>Droit de rectification ;</li>
          <li>Droit à l'effacement (« droit à l'oubli ») ;</li>
          <li>Droit à la limitation du traitement ;</li>
          <li>Droit à la portabilité ;</li>
          <li>Droit d'opposition ;</li>
          <li>Droit de retirer votre consentement à tout moment.</li>
        </ul>
        <p>
          Pour exercer ces droits, adressez votre demande à{' '}
          <LegalPlaceholder label="adresse e-mail de contact" />. Vous pouvez
          également introduire une réclamation auprès de la CNIL
          (www.cnil.fr).
        </p>
      </LegalSection>

      <LegalSection number="Article 9" title="Sécurité">
        <p>
          L'Éditeur met en œuvre des mesures techniques et organisationnelles
          appropriées pour protéger les données contre la perte, l'accès non
          autorisé ou la divulgation. Les mots de passe sont chiffrés et les
          échanges sécurisés via HTTPS.
        </p>
      </LegalSection>

      <LegalSection number="Article 10" title="Cookies">
        <p>
          L'utilisation des cookies est décrite dans la{' '}
          <a
            href="/legal/cookies"
            className="font-medium text-blue-600 underline hover:text-blue-700"
          >
            Politique de cookies
          </a>
          .
        </p>
      </LegalSection>
    </>
  );
}

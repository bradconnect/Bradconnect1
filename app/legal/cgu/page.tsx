import {
  LegalPageHeader,
  LegalSection,
  LegalSubSection,
  LegalPlaceholder,
} from '@/components/legal-page';

export const metadata = {
  title: "Conditions Générales d'Utilisation — BradConnect",
  description: "Conditions générales d'utilisation de la plateforme BradConnect.",
};

export default function CGUPage() {
  return (
    <>
      <LegalPageHeader
        title="Conditions Générales d'Utilisation"
        subtitle="Les présentes conditions encadrent l'utilisation de la plateforme BradConnect."
        lastUpdated="24 juillet 2026"
      />

      <LegalSection number="Article 1" title="Préambule">
        <p>
          BradConnect est une plateforme de mise en relation entre d'une part les
          visiteurs recherchant des objets lors de braderies, brocantes et
          vide-greniers, et d'autre part les vendeurs participant à ces
          événements. La plateforme est éditée par{' '}
          <LegalPlaceholder label="raison sociale de l'éditeur" /> (ci-après «
          l'Éditeur »).
        </p>
        <p>
          L'accès et l'utilisation de la plateforme impliquent l'acceptation
          pleine et entière des présentes conditions générales d'utilisation
          (ci-après les « CGU »).
        </p>
      </LegalSection>

      <LegalSection number="Article 2" title="Définitions">
        <p>
          Dans les présentes CGU, les termes suivants ont la signification
          indiquée ci-dessous :
        </p>
        <LegalSubSection title="Utilisateur">
          <p>
            Toute personne physique accédant à la plateforme, qu'elle soit
            inscrite ou non.
          </p>
        </LegalSubSection>
        <LegalSubSection title="Acheteur">
          <p>
            Utilisateur inscrit qui publie une recherche d'objet sur la
            plateforme.
          </p>
        </LegalSubSection>
        <LegalSubSection title="Vendeur">
          <p>
            Utilisateur inscrit qui propose des objets en réponse aux recherches
            publiées sur la plateforme.
          </p>
        </LegalSubSection>
        <LegalSubSection title="Recherche">
          <p>
            Demande publiée par un Acheteur décrivant un objet recherché, un
            budget éventuel et des informations relatives à un événement.
          </p>
        </LegalSubSection>
        <LegalSubSection title="Réponse">
          <p>
            Proposition faite par un Vendeur en réponse à une Recherche
            publiée sur la plateforme.
          </p>
        </LegalSubSection>
      </LegalSection>

      <LegalSection number="Article 3" title="Inscription et compte">
        <p>
          L'inscription à BradConnect est gratuite. L'Utilisateur doit fournir
          des informations exactes et complètes lors de la création de son
          compte.
        </p>
        <p>
          L'Utilisateur est responsable de la confidentialité de ses
          identifiants de connexion et de toute activité effectuée depuis son
          compte. En cas de perte ou de compromission de ces identifiants,
          l'Utilisateur doit en informer l'Éditeur sans délai.
        </p>
        <p>
          L'Utilisateur peut choisir un rôle (« Acheteur » ou « Vendeur ») lors
          de son inscription. Certaines fonctionnalités peuvent nécessiter un
          abonnement payant, conformément aux Conditions Générales de Vente.
        </p>
      </LegalSection>

      <LegalSection number="Article 4" title="Utilisation de la plateforme">
        <LegalSubSection title="4.1 — Recherches">
          <p>
            L'Acheteur peut publier des Recherches en fournissant un objet
            recherché, une catégorie, une description et, le cas échéant, un
            budget et une localisation. La publication de Recherches illimitées
            nécessite un abonnement actif.
          </p>
        </LegalSubSection>
        <LegalSubSection title="4.2 — Réponses">
          <p>
            Le Vendeur peut répondre aux Recherches publiées en proposant des
            objets, des photos et un prix. L'envoi de Réponses illimitées
            nécessite un abonnement actif.
          </p>
        </LegalSubSection>
        <LegalSubSection title="4.3 — Messagerie">
          <p>
            Les Utilisateurs peuvent échanger via une messagerie intégrée. Les
            échanges doivent demeurer courtois et conformes aux présentes CGU.
          </p>
        </LegalSubSection>
      </LegalSection>

      <LegalSection number="Article 5" title="Obligations de l'Utilisateur">
        <p>L'Utilisateur s'engage à :</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>utiliser la plateforme conformément à sa finalité ;</li>
          <li>
            ne pas publier de contenus illicites, trompeurs, diffamatoires ou
            portant atteinte aux droits de tiers ;
          </li>
          <li>
            ne pas usurper l'identité d'un tiers ni créer de compte sous une
            fausse identité ;
          </li>
          <li>
            ne pas perturber le fonctionnement de la plateforme ni tenter d'en
            contourner les mesures de sécurité ;
          </li>
          <li>
            respecter les droits de propriété intellectuelle afférents aux
            contenus qu'il publie.
          </li>
        </ul>
      </LegalSection>

      <LegalSection number="Article 6" title="Responsabilité de l'Éditeur">
        <p>
          L'Éditeur agit en qualité d'hébergeur au sens des dispositions
          applicables et ne saurait être tenu responsable des contenus publiés
          par les Utilisateurs ni des transactions ou échanges conclus entre
          eux. La plateforme est fournie « telle quelle » sans garantie
          d'accessibilité continue.
        </p>
        <p>
          L'Éditeur se réserve le droit de modérer, suspendre ou supprimer tout
          contenu ou compte ne respectant pas les présentes CGU.
        </p>
      </LegalSection>

      <LegalSection number="Article 7" title="Propriété intellectuelle">
        <p>
          Les éléments de la plateforme (marque, logo, design, contenus
          éditoriaux) sont la propriété exclusive de l'Éditeur. Toute
          reproduction sans autorisation préalable est interdite.
        </p>
        <p>
          L'Utilisateur conserve la propriété des contenus qu'il publie et
          accorde à l'Éditeur une licence non exclusive, gratuite et pour la
          durée d'utilisation, aux fins d'affichage sur la plateforme.
        </p>
      </LegalSection>

      <LegalSection number="Article 8" title="Données personnelles">
        <p>
          Le traitement des données personnelles est décrit dans la{' '}
          <a
            href="/legal/confidentialite"
            className="font-medium text-blue-600 underline hover:text-blue-700"
          >
            Politique de confidentialité
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection number="Article 9" title="Évolution des CGU">
        <p>
          L'Éditeur se réserve le droit de modifier les présentes CGU à tout
          moment. Les modifications entrent en vigueur dès leur publication sur
          la plateforme. Il appartient à l'Utilisateur de consulter
          régulièrement la version en vigueur.
        </p>
      </LegalSection>

      <LegalSection number="Article 10" title="Droit applicable et litiges">
        <p>
          Les présentes CGU sont soumises au droit français. En cas de litige,
          les parties s'efforceront de trouver une solution amiable. À défaut,
          le litige sera porté devant les juridictions compétentes, sous réserve
          des dispositions impératives relatives à la consommation.
        </p>
      </LegalSection>

      <LegalSection number="Article 11" title="Contact">
        <p>
          Pour toute question relative aux présentes CGU :{' '}
          <LegalPlaceholder label="adresse e-mail de contact" />
        </p>
      </LegalSection>
    </>
  );
}

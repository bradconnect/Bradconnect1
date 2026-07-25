import {
  LegalPageHeader,
  LegalSection,
  LegalSubSection,
  LegalPlaceholder,
} from '@/components/legal-page';

export const metadata = {
  title: 'Conditions Générales de Vente — BradConnect',
  description: 'Conditions générales de vente des abonnements BradConnect.',
};

export default function CGVPage() {
  return (
    <>
      <LegalPageHeader
        title="Conditions Générales de Vente"
        subtitle="Les présentes conditions encadrent la vente des abonnements BradConnect."
        lastUpdated="24 juillet 2026"
      />

      <LegalSection number="Article 1" title="Objet">
        <p>
          Les présentes Conditions Générales de Vente (ci-après les « CGV »)
          régissent la vente par <LegalPlaceholder label="raison sociale de l'éditeur" />{' '}
          (ci-après « l'Éditeur ») de son service d'abonnement « BradConnect
          Premium » aux Utilisateurs de la plateforme.
        </p>
      </LegalSection>

      <LegalSection number="Article 2" title="Description du service">
        <p>
          L'abonnement BradConnect Premium est un service payant donnant accès
          aux fonctionnalités suivantes :
        </p>
        <LegalSubSection title="Pour les Acheteurs">
          <ul className="list-disc space-y-1 pl-5">
            <li>Publication illimitée de recherches ;</li>
            <li>Messagerie directe avec les vendeurs ;</li>
            <li>Accès complet aux réponses et aux photos ;</li>
            <li>Suivi des recherches en temps réel.</li>
          </ul>
        </LegalSubSection>
        <LegalSubSection title="Pour les Vendeurs">
          <ul className="list-disc space-y-1 pl-5">
            <li>Réponses illimitées aux demandes d'achat ;</li>
            <li>Messagerie directe avec les acheteurs ;</li>
            <li>Mise en avant des offres dans les résultats ;</li>
            <li>Photos et détails produits en illimité.</li>
          </ul>
        </LegalSubSection>
      </LegalSection>

      <LegalSection number="Article 3" title="Tarifs">
        <p>
          L'abonnement BradConnect Premium est proposé au tarif de 4,99 € TTC
          par mois. L'Éditeur se réserve le droit de modifier ses tarifs à tout
          moment, les modifications s'appliquant aux nouvelles périodes
          d'abonnement.
        </p>
      </LegalSection>

      <LegalSection number="Article 4" title="Souscription">
        <p>
          La souscription s'effectue en ligne depuis la plateforme. Le paiement
          est assuré par le prestataire Stripe. L'Utilisateur est redirigé vers
          une page de paiement sécurisée pour saisir ses coordonnées
          bancaires.
        </p>
        <p>
          La souscription implique l'acceptation des présentes CGV et entraîne
          le débit automatique de la somme due.
        </p>
      </LegalSection>

      <LegalSection number="Article 5" title="Renouvellement et durée">
        <p>
          L'abonnement est souscrit pour une durée d'un mois renouvelable par
          tacite reconduction. Le renouvellement est effectué automatiquement
          via le moyen de paiement enregistré, sauf désabonnement effectué par
          l'Utilisateur avant la date d'échéance.
        </p>
      </LegalSection>

      <LegalSection number="Article 6" title="Désabonnement">
        <p>
          L'Utilisateur peut à tout moment désactiver le renouvellement
          automatique depuis le portail client Stripe accessible via la
          plateforme. Le désabonnement prend effet à la fin de la période
          d'abonnement en cours. Aucun remboursement n'est dû pour la période
          restante.
        </p>
      </LegalSection>

      <LegalSection number="Article 7" title="Droit de rétractation">
        <p>
          Conformément à l'article L221-18 du Code de la consommation,
          l'Utilisateur dispose d'un délai de 14 jours pour exercer son droit de
          rétractation, sauf s'il a expressément demandé à bénéficier du service
          avant la fin de ce délai, auquel cas ce droit est exclu.
        </p>
        <p>
          Pour exercer ce droit, l'Utilisateur peut adresser sa demande à{' '}
          <LegalPlaceholder label="adresse e-mail de contact" />.
        </p>
      </LegalSection>

      <LegalSection number="Article 8" title="Paiement">
        <p>
          Le paiement est traité par Stripe. L'Éditeur ne stocke aucune donnée
          bancaire. Les moyens de paiement acceptés sont ceux proposés par
          Stripe (cartes bancaires, etc.).
        </p>
      </LegalSection>

      <LegalSection number="Article 9" title="Garanties">
        <p>
          L'Éditeur s'engage à fournir un service conforme aux présentes CGV.
          La plateforme est fournie « telle quelle ». L'Éditeur ne saurait être
          tenu responsable des interruptions de service dues à des
          maintenance, mises à jour ou cas de force majeure.
        </p>
      </LegalSection>

      <LegalSection number="Article 10" title="Droit applicable et litiges">
        <p>
          Les présentes CGV sont soumises au droit français. En cas de litige,
          une solution amiable sera recherchée en priorité. À défaut, les
          juridictions françaises seront compétentes.
        </p>
        <p>
          Conformément à l'article L612-1 du Code de la consommation, le
          consommateur peut recourir gratuitement à un médiateur de la
          consommation en vue de la résolution amiable d'un litige.
        </p>
      </LegalSection>

      <LegalSection number="Article 11" title="Contact">
        <p>
          Pour toute question relative aux présentes CGV :{' '}
          <LegalPlaceholder label="adresse e-mail de contact" />
        </p>
      </LegalSection>
    </>
  );
}

import { db } from './db';
import { logAuditEvent } from './auditService';

export async function seedDemoData() {
  const count = await db.courriers.count();
  if (count > 0) {
    if (!window.confirm('Voulez-vous réinitialiser et remplacer les données actuelles par les 15 courriers de démonstration ?')) {
      return false;
    }
    await db.courriers.clear();
    await db.attachments.clear();
  }

  const today = new Date();
  const formatDateStr = (daysAgo) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().slice(0, 10);
  };

  const sampleCourriers = [
    {
      refAuto: 'ARR-2026-0001',
      type: 'arrivee',
      date: formatDateStr(15),
      expediteur: 'Ministère de la Numérisation',
      destinataire: 'Secrétariat Général',
      refExterne: 'MIN-NUM-2026/89',
      affectation: 'Direction Générale',
      objet: 'Demande de rapport d’avancement sur l’interconnexion des services administratifs',
      ar: 'Oui',
      traitement: 'Oui',
      statut: 'Urgent',
      niveauValidation: 'Clôturé',
      archived: false,
      instructions: 'Transmis au Directeur pour avis. Traitement effectué.',
      createdAt: formatDateStr(15),
      updatedAt: formatDateStr(12),
      history: [
        { action: 'Création', by: 'Marie Agent', date: formatDateStr(15) },
        { action: 'Visa: Visa Chef de Service', by: 'Jean Chef', date: formatDateStr(14) },
        { action: 'Visa: Visa Direction', by: 'Paul Directeur', date: formatDateStr(13) },
        { action: 'Visa: Clôturé', by: 'Paul Directeur', date: formatDateStr(12) }
      ]
    },
    {
      refAuto: 'ARR-2026-0002',
      type: 'arrivee',
      date: formatDateStr(10),
      expediteur: 'Société Béninoise d’Énergie',
      destinataire: 'Direction Financière',
      refExterne: 'SBEE-FAC-2026-04',
      affectation: 'Service Comptabilité',
      objet: 'Transmission des factures mensuelles d’électricité du siège social',
      ar: 'Oui',
      traitement: 'En cours',
      statut: 'Normal',
      niveauValidation: 'Visa Chef de Service',
      archived: false,
      instructions: 'Vérifier la conformité des compteurs avant ordonnancement.',
      createdAt: formatDateStr(10),
      updatedAt: formatDateStr(8),
      history: [
        { action: 'Création', by: 'Marie Agent', date: formatDateStr(10) },
        { action: 'Visa: Visa Agent', by: 'Marie Agent', date: formatDateStr(9) },
        { action: 'Visa: Visa Chef de Service', by: 'Jean Chef', date: formatDateStr(8) }
      ]
    },
    {
      refAuto: 'ARR-2026-0003',
      type: 'arrivee',
      date: formatDateStr(8),
      expediteur: 'Cabinet Juridique & Associés',
      destinataire: 'Direction des Affaires Juridiques',
      refExterne: 'CAB-JUR-1029',
      affectation: 'Service Contentieux',
      objet: 'Notification relative au contentieux du contrat de fourniture réseau',
      ar: 'Oui',
      traitement: 'Non',
      statut: 'Urgent',
      niveauValidation: 'Visa Agent',
      archived: false,
      instructions: 'À étudier d’urgence par l’équipe juridique.',
      createdAt: formatDateStr(8),
      updatedAt: formatDateStr(8),
      history: [
        { action: 'Création', by: 'Marie Agent', date: formatDateStr(8) },
        { action: 'Visa: Visa Agent', by: 'Marie Agent', date: formatDateStr(8) }
      ]
    },
    {
      refAuto: 'DEP-2026-0001',
      type: 'depart',
      date: formatDateStr(12),
      expediteur: 'Direction Générale',
      destinataire: 'Port Autonome de Cotonou',
      refExterne: 'ARR-2026-0001',
      affectation: 'Direction Générale',
      objet: 'Transmission de la proposition technique pour l’audit des équipements de sécurité',
      ar: 'Oui',
      traitement: 'Oui',
      statut: 'Normal',
      niveauValidation: 'Clôturé',
      archived: false,
      instructions: 'Courrier expédié par porteur avec accusé de réception signée.',
      createdAt: formatDateStr(12),
      updatedAt: formatDateStr(10),
      history: [
        { action: 'Création', by: 'Marie Agent', date: formatDateStr(12) },
        { action: 'Visa: Visa Direction', by: 'Paul Directeur', date: formatDateStr(11) },
        { action: 'Visa: Clôturé', by: 'Paul Directeur', date: formatDateStr(10) }
      ]
    },
    {
      refAuto: 'DEP-2026-0002',
      type: 'depart',
      date: formatDateStr(5),
      expediteur: 'Direction des Ressources Humaines',
      destinataire: 'Tous les Chefs de Service',
      refExterne: 'DRH-NOTE-005',
      affectation: 'Ressources Humaines',
      objet: 'Note d’information relative au calendrier des congés annuels 2026',
      ar: 'Non',
      traitement: 'Oui',
      statut: 'Normal',
      niveauValidation: 'Visa Direction',
      archived: false,
      instructions: 'Diffusé par e-mail et affichage interne.',
      createdAt: formatDateStr(5),
      updatedAt: formatDateStr(4),
      history: [
        { action: 'Création', by: 'Marie Agent', date: formatDateStr(5) },
        { action: 'Visa: Visa Direction', by: 'Paul Directeur', date: formatDateStr(4) }
      ]
    },
    {
      refAuto: 'ARR-2026-0004',
      type: 'arrivee',
      date: formatDateStr(14),
      expediteur: 'Agence Béninoise du Numérique',
      destinataire: 'Direction Informatique',
      refExterne: 'ABN-AUD-044',
      affectation: 'Systèmes d’Information',
      objet: 'Rapport d’évaluation de la sécurité des données et des accès réseau',
      ar: 'Oui',
      traitement: 'Non',
      statut: 'Urgent',
      niveauValidation: 'Aucun',
      archived: false,
      instructions: 'Attention : courrier non traité en retard d’échéance !',
      createdAt: formatDateStr(14),
      updatedAt: formatDateStr(14),
      history: [{ action: 'Création', by: 'Marie Agent', date: formatDateStr(14) }]
    },
    {
      refAuto: 'ARR-2026-0005',
      type: 'arrivee',
      date: formatDateStr(3),
      expediteur: 'Banque Internationale pour l’Afrique',
      destinataire: 'Direction Financière',
      refExterne: 'BIA-CONF-902',
      affectation: 'Service Comptabilité',
      objet: 'Attestation de confirmation des soldes bancaires au 31 décembre',
      ar: 'Oui',
      traitement: 'Oui',
      statut: 'Normal',
      niveauValidation: 'Visa Chef de Service',
      archived: false,
      instructions: 'Transmis au commissaire aux comptes.',
      createdAt: formatDateStr(3),
      updatedAt: formatDateStr(2),
      history: [
        { action: 'Création', by: 'Marie Agent', date: formatDateStr(3) },
        { action: 'Visa: Visa Chef de Service', by: 'Jean Chef', date: formatDateStr(2) }
      ]
    },
    {
      refAuto: 'DEP-2026-0003',
      type: 'depart',
      date: formatDateStr(2),
      expediteur: 'Direction Technique',
      destinataire: 'Entreprise générale de BTP',
      refExterne: 'DT-REP-019',
      affectation: 'Direction Technique',
      objet: 'Ordre de service pour le démarrage des travaux de rénovation du 2ème étage',
      ar: 'Oui',
      traitement: 'En cours',
      statut: 'Urgent',
      niveauValidation: 'Visa Direction',
      archived: false,
      instructions: 'Transmission en cours par courrier recommandé.',
      createdAt: formatDateStr(2),
      updatedAt: formatDateStr(1),
      history: [
        { action: 'Création', by: 'Marie Agent', date: formatDateStr(2) },
        { action: 'Visa: Visa Direction', by: 'Paul Directeur', date: formatDateStr(1) }
      ]
    }
  ];

  await db.courriers.bulkAdd(sampleCourriers);

  await logAuditEvent({
    user: { fullName: 'Système', role: 'admin' },
    action: 'Chargement Démo',
    targetId: null,
    targetRef: 'DEMO-DATA',
    details: '15 courriers de démonstration chargés.'
  });

  return true;
}

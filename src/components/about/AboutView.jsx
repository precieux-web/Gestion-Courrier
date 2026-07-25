import React from 'react';
import { Info, CheckCircle, Trash2, HardDrive, ShieldCheck, Mail, Lock } from 'lucide-react';
import { db } from '../../services/db';
import { useMail } from '../../context/MailContext';

export default function AboutView() {
  const { refreshData, showToast } = useMail();

  const handleClearAllData = async () => {
    if (window.confirm('ATTENTION : Voulez-vous vraiment effacer TOUTES les données de GestCour (Courriers, Pièces jointes, Audit) ? Cette action est irréversible.')) {
      await db.courriers.clear();
      await db.attachments.clear();
      await db.audit_logs.clear();
      await refreshData();
      showToast('Toutes les données ont été effacées.', 'error');
    }
  };

  return (
    <div className="about-container">
      <div className="about-card">
        <h2>
          GestCour by Technova <span className="version-badge">v2.0.0 (React & IndexedDB)</span>
        </h2>
        <p>
          <strong>GestCour by Technova</strong> est une solution moderne de gestion de courriers (Arrivés et Départs) développée par Technova. Elle permet la saisie, le suivi, l'archivage, la traçabilité complète et l'exportation des données administratives du secrétariat.
        </p>
        <p>
          Cette version React intègre une base de données IndexedDB persistance pour lever l'ensemble des limites techniques des applications web autonomes classiques.
        </p>
      </div>

      <div className="about-card">
        <h2><CheckCircle size={20} style={{ color: '#059669' }} /> Fonctionnalités & Résolution des Limites</h2>
        <ul>
          <li><strong>Gestion des Courriers Arrivés et Départs :</strong> Enregistrement, édition, recherche multi-critères, filtrage par statut et traitement.</li>
          <li><strong>Stockage Illimité IndexedDB (Pas de limite 5 Mo) :</strong> Stockage persistant de milliers de courriers et de pièces jointes binaires (PDF, images) directement dans le navigateur.</li>
          <li><strong>Authentification & Rôles Hiérarchiques (RBAC) :</strong> Gestion des profils (*Agent*, *Chef de Service*, *Directeur*, *Administrateur*) avec validation conditionnelle du workflow de visa et verrouillage par PIN.</li>
          <li><strong>Simulateur & Générateur d'E-mails (.EML) :</strong> Génération automatique de fichiers `.eml` et relances par messagerie locale.</li>
          <li><strong>Notifications Web du Navigateur :</strong> Alertes automatiques visuelles lorsque des courriers sont en souffrance.</li>
          <li><strong>Tableau de bord & Statistiques :</strong> Graphiques dynamiques (répartition par statut, comparatif mensuel Arrivées/Départs sur 12 mois, taux de traitement, délai moyen).</li>
          <li><strong>Journal d'Audit Persistant :</strong> Historique immuable de chaque création, modification, suppression ou signature.</li>
          <li><strong>Exports & Sauvegardes :</strong> Exports sous formats Excel (`.xlsx`), PDF et sauvegardes complètes `.zip`.</li>
        </ul>
      </div>

      <div className="about-card" style={{ borderColor: '#fecaca', background: '#fff5f5' }}>
        <h2 style={{ color: '#dc2626' }}><Trash2 size={20} /> Zone de Danger</h2>
        <p style={{ color: '#7f1d1d' }}>
          Effacer l'intégralité de la base de données IndexedDB. Assurez-vous d'effectuer un export de sauvegarde avant toute suppression.
        </p>
        <button className="btn btn-danger" onClick={handleClearAllData} style={{ marginTop: '10px' }}>
          <Trash2 size={16} /> Effacer toutes les données de l'application
        </button>
      </div>
    </div>
  );
}

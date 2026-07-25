/**
 * ==============================================================================
 * CONFIGURATION CENTRALE DU TEMPLATE GESTCOUR BY TECHNOVA (WHITE-LABELING)
 * ==============================================================================
 * Ce fichier permet de personnaliser l'ensemble du projet en modifiant un seul endroit.
 */

export const APP_CONFIG = {
  // Informations Générales & Marque
  appName: 'GestCour',
  tagline: 'by Technova',
  companyName: 'Technova Solutions',
  version: '2.0.0',
  year: '2026',

  // Paramètres par Défaut
  defaultLanguage: 'fr', // 'fr' ou 'en'
  defaultTheme: 'purple', // 'purple', 'blue', 'green', 'slate'
  defaultAlertThreshold: 7, // Nombre de jours avant alerte d'échéance

  // Thèmes de Couleurs Pré-configurés
  themes: {
    purple: {
      name: 'Odoo Purple',
      primary: '#714B67',
      primaryHover: '#5a3c52',
      badgeBg: '#f3e8ff',
      badgeText: '#714B67'
    },
    blue: {
      name: 'Corporate Blue',
      primary: '#1e40af',
      primaryHover: '#1e3a8a',
      badgeBg: '#dbeafe',
      badgeText: '#1e40af'
    },
    green: {
      name: 'Emerald Green',
      primary: '#059669',
      primaryHover: '#047857',
      badgeBg: '#dcfce7',
      badgeText: '#166534'
    },
    slate: {
      name: 'Slate Dark',
      primary: '#334155',
      primaryHover: '#1e293b',
      badgeBg: '#e2e8f0',
      badgeText: '#334155'
    }
  },

  // Toggles de Fonctionnalités (Feature Flags)
  features: {
    enableAuditLog: true,
    enableVisaWorkflow: true,
    enableAttachments: true,
    enableDemoSeeder: true,
    enableLockScreen: true,
    enableExportZIP: true
  }
};

# 📨 GestCour by Technova v2.0.0 — Modern Mail Management Template

**GestCour** est un template d'application web moderne (React + Vite + Tailwind/Vanilla CSS) conçu pour la gestion intégrale du courrier arrivé et départ au sein des secrétariats, PME, grandes entreprises et administrations publiques.

![Version](https://img.shields.io/badge/version-2.0.0-purple.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![Vite](https://img.shields.io/badge/Vite-5-green.svg)
![License](https://img.shields.io/badge/license-Commercial-gold.svg)

---

## 🌟 Fonctionnalités Clés

- 📊 **Tableau de Bord interactif Odoo Style** avec 7 cartes de statistiques et 5 graphiques Chart.js.
- 📬 **Gestion du Courrier Arrivé & Départ** (Réf auto, Expéditeur, Objet, Pièces jointes, Statuts).
- 🔄 **Workflow de Visa Hiérarchique 5 Étapes** (*Visa Agent ➔ Visa Chef ➔ Visa Direction ➔ Clôturé*).
- 🔐 **Sécurité RBAC & Verrouillage par PIN** (4 rôles : Agent, Chef de Service, Directeur, Administrateur).
- 🚨 **Moteur d'Échéances & Relances E-mail** (Alertes de retard + Génération de fichiers `.eml`).
- 📁 **Exportation & Sauvegarde** (Excel, PDF, et Sauvegardes intégrales `.zip` / `.json`).
- 🌐 **Multi-Langues (FR 🇫🇷 / EN 🇬🇧)** et **Multi-Thèmes (4 Palettes de couleurs)**.
- ⚡ **Injecteur de Données de Démo en 1-Clic** pour démonstrations instantanées.
- 💾 **100% Autonome Hors-Ligne (IndexedDB)** avec connecteur API REST facile (`src/services/apiAdapter.js`).

---

## 🚀 Démarrage Rapide

### 1. Installation des dépendances
```bash
npm install
```

### 2. Lancement en mode développement
```bash
npm run dev
```
Ouvrez [http://localhost:5173](http://localhost:5173) dans votre navigateur.

### 3. Compilation pour la production
```bash
npm run build
```

---

## ⚙️ Personnalisation (White-Labeling)

Toute la configuration du template est centralisée dans le fichier `src/config.js` :

```js
export const APP_CONFIG = {
  appName: 'GestCour',
  companyName: 'Votre Entreprise',
  defaultLanguage: 'fr', // 'fr' ou 'en'
  defaultTheme: 'purple', // 'purple', 'blue', 'green', 'slate'
};
```

---

## 🔌 Raccordement à votre propre Backend (API REST / Database)

Pour connecter l'application à votre propre serveur (Node.js, Laravel, Python, Supabase, PostgreSQL, MySQL), modifiez le fichier d'adaptation :

```js
// src/services/apiAdapter.js
export async function getCourriers() {
  const response = await fetch('https://votre-api.com/api/courriers');
  return await response.json();
}
```

---

## 🐳 Déploiement

### Vercel / Netlify
Fichiers `vercel.json` et `netlify.toml` inclus pour un déploiement direct en 1 clic.

### Docker
```bash
docker build -t gestcour-app .
docker run -d -p 80:80 gestcour-app
```

---

© 2026 Technova Solutions. Tous droits réservés.

/**
 * ==============================================================================
 * ADAPTATEUR D'API & CONNECTEUR BASE DE DONNÉES (TEMPLATE REUTILISABLE)
 * ==============================================================================
 * Ce fichier sert de connecteur central. Par défaut, l'application fonctionne
 * 100% en local dans le navigateur (IndexedDB).
 * 
 * Si un développeur souhaite connecter son propre backend (Node.js, Laravel, 
 * Python, Firebase, PostgreSQL, Supabase, MySQL...), il lui suffit de remplacer 
 * les fonctions ci-dessous par ses propres appels d'API (fetch / axios).
 */

import { db } from './db';

// 1. Charger les courriers
export async function getCourriers() {
  // Par défaut: lecture IndexedDB locale
  return await db.courriers.toArray();

  // EXEMPLE DE CONNEXION A VOTRE PROPRE BACKEND REST API :
  /*
  const response = await fetch('https://votre-api.com/api/courriers');
  return await response.json();
  */
}

// 2. Enregistrer / Ajouter un courrier
export async function saveCourrier(mailData) {
  // Par défaut: écriture IndexedDB locale
  const id = await db.courriers.add(mailData);
  return { ...mailData, id };

  // EXEMPLE BACKEND :
  /*
  const response = await fetch('https://votre-api.com/api/courriers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mailData)
  });
  return await response.json();
  */
}

// 3. Mettre à jour un courrier
export async function updateCourrierApi(id, updatedFields) {
  // Par défaut: mise à jour IndexedDB locale
  await db.courriers.update(id, updatedFields);
  return await db.courriers.get(id);

  // EXEMPLE BACKEND :
  /*
  const response = await fetch(`https://votre-api.com/api/courriers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedFields)
  });
  return await response.json();
  */
}

// 4. Supprimer un courrier
export async function deleteCourrierApi(id) {
  // Par défaut: suppression IndexedDB locale
  await db.courriers.delete(id);

  // EXEMPLE BACKEND :
  /*
  await fetch(`https://votre-api.com/api/courriers/${id}`, { method: 'DELETE' });
  */
}

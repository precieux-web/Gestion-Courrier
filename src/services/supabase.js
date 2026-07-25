import { createClient } from '@supabase/supabase-js';

export function getSupabaseCredentials() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const localUrl = localStorage.getItem('gestcour_supabase_url') || '';
  const localKey = localStorage.getItem('gestcour_supabase_key') || '';

  const url = envUrl || localUrl;
  const key = envKey || localKey;
  const source = envUrl ? 'env' : localUrl ? 'localStorage' : 'none';

  return { url, key, source };
}

export function saveSupabaseCredentials(url, key) {
  localStorage.setItem('gestcour_supabase_url', url.trim());
  localStorage.setItem('gestcour_supabase_key', key.trim());
}

export function initSupabaseClient() {
  const { url, key } = getSupabaseCredentials();
  if (!url || !key) return null;
  try {
    return createClient(url, key);
  } catch (err) {
    console.error('Erreur d’initialisation Supabase:', err);
    return null;
  }
}

export async function testSupabaseConnection(url, key) {
  try {
    const client = createClient(url, key);
    const { data, error } = await client.from('courriers').select('id').limit(1);
    if (error && error.code !== 'PGRST116') {
      if (error.message.includes('relation "public.courriers" does not exist')) {
        return { success: true, warning: 'Connexion réussie ! Remarque : La table "courriers" doit être créée (utilisez le script SQL).' };
      }
      return { success: false, error: error.message };
    }
    return { success: true, message: 'Connexion à Supabase établie avec succès !' };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// Fetch all courriers from Supabase
export async function fetchCourriersFromSupabase() {
  const client = initSupabaseClient();
  if (!client) return null;

  const { data, error } = await client
    .from('courriers')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Erreur Supabase (fetchCourriers):', error);
    return null;
  }

  return data.map(item => ({
    id: item.id,
    refAuto: item.ref_auto,
    type: item.type,
    date: item.date,
    expediteur: item.expediteur,
    destinataire: item.destinataire,
    refExterne: item.ref_externe,
    affectation: item.affectation,
    objet: item.objet,
    ar: item.ar,
    traitement: item.traitement,
    statut: item.statut,
    niveauValidation: item.niveau_validation,
    archived: item.archived,
    instructions: item.instructions,
    meta: item.meta || {},
    history: item.history || [],
    createdAt: item.created_at
  }));
}

// Save or Update a Courrier in Supabase
export async function saveCourrierToSupabase(mailData) {
  const client = initSupabaseClient();
  if (!client) return null;

  const payload = {
    ref_auto: mailData.refAuto,
    type: mailData.type,
    date: mailData.date,
    expediteur: mailData.expediteur || '',
    destinataire: mailData.destinataire || '',
    ref_externe: mailData.refExterne || '',
    affectation: mailData.affectation || '',
    objet: mailData.objet,
    ar: mailData.ar || 'Non',
    traitement: mailData.traitement || 'Non',
    statut: mailData.statut || 'Normal',
    niveau_validation: mailData.niveauValidation || 'Aucun',
    archived: !!mailData.archived,
    instructions: mailData.instructions || '',
    meta: mailData.meta || {},
    history: mailData.history || [],
    created_at: mailData.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  if (mailData.id && typeof mailData.id === 'number') {
    const { data, error } = await client
      .from('courriers')
      .update(payload)
      .eq('id', mailData.id)
      .select();
    if (error) console.error('Erreur Supabase (update):', error);
    return data ? data[0] : null;
  } else {
    const { data, error } = await client
      .from('courriers')
      .insert([payload])
      .select();
    if (error) console.error('Erreur Supabase (insert):', error);
    return data ? data[0] : null;
  }
}

// Delete a Courrier from Supabase
export async function deleteCourrierFromSupabase(id) {
  const client = initSupabaseClient();
  if (!client) return false;

  const { error } = await client
    .from('courriers')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erreur Supabase (delete):', error);
    return false;
  }
  return true;
}

// Save Audit Log to Supabase
export async function logAuditToSupabase(logEntry) {
  const client = initSupabaseClient();
  if (!client) return;

  await client.from('audit_logs').insert([{
    timestamp: logEntry.timestamp || new Date().toISOString(),
    user_id: logEntry.userId || 0,
    user_name: logEntry.userName || 'Anonyme',
    user_role: logEntry.userRole || 'agent',
    action: logEntry.action,
    target_id: logEntry.targetId || null,
    target_ref: logEntry.targetRef || '',
    details: logEntry.details || ''
  }]);
}

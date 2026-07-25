import { db } from './db';

export async function logAuditEvent({ user, action, targetId, targetRef, details }) {
  try {
    await db.audit_logs.add({
      timestamp: new Date().toISOString(),
      userId: user?.id || 0,
      userName: user?.fullName || 'Utilisateur inconnu',
      userRole: user?.role || 'invite',
      action: action || 'ACTION',
      targetId: targetId || null,
      targetRef: targetRef || '',
      details: typeof details === 'object' ? JSON.stringify(details) : String(details || '')
    });
  } catch (err) {
    console.error('Erreur lors de l’écriture du journal d’audit:', err);
  }
}

export async function getAuditLogs(filters = {}) {
  let collection = db.audit_logs.orderBy('timestamp').reverse();
  const logs = await collection.toArray();
  
  return logs.filter(log => {
    if (filters.action && log.action !== filters.action) return false;
    if (filters.search) {
      const s = filters.search.toLowerCase();
      const matchName = log.userName.toLowerCase().includes(s);
      const matchRef = log.targetRef.toLowerCase().includes(s);
      const matchDetails = log.details.toLowerCase().includes(s);
      if (!matchName && !matchRef && !matchDetails) return false;
    }
    if (filters.startDate && new Date(log.timestamp) < new Date(filters.startDate)) return false;
    if (filters.endDate && new Date(log.timestamp) > new Date(filters.endDate + 'T23:59:59')) return false;
    return true;
  });
}

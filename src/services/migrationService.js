import { db } from './db';

export async function checkAndMigrateLocalStorage() {
  try {
    const existingCount = await db.courriers.count();
    if (existingCount > 0) {
      return; // Already has data in IndexedDB
    }

    // Try reading old localStorage keys
    const rawData = localStorage.getItem('gestcour_data') || localStorage.getItem('sbee_data');
    if (!rawData) return;

    const parsed = JSON.parse(rawData);
    const arrivees = (parsed.arrivee || []).map(item => ({
      ...item,
      type: 'arrivee',
      createdAt: item.meta?.createdAt || item.date || new Date().toISOString()
    }));

    const departs = (parsed.depart || []).map(item => ({
      ...item,
      type: 'depart',
      createdAt: item.meta?.createdAt || item.date || new Date().toISOString()
    }));

    const allItems = [...arrivees, ...departs];
    if (allItems.length > 0) {
      await db.courriers.bulkAdd(allItems);
      console.log(`[Migration] ${allItems.length} courriers migrés depuis localStorage vers IndexedDB.`);
    }

    // Migrate old audit log
    const rawAudit = localStorage.getItem('gestcour_audit_log') || localStorage.getItem('sbee_audit_log');
    if (rawAudit) {
      const parsedAudit = JSON.parse(rawAudit);
      if (Array.isArray(parsedAudit) && parsedAudit.length > 0) {
        await db.audit_logs.bulkAdd(parsedAudit.map(entry => ({
          timestamp: entry.timestamp || new Date().toISOString(),
          userId: 1,
          userName: entry.user || 'Système',
          userRole: 'agent',
          action: entry.action || 'Événement',
          targetId: entry.targetId || null,
          targetRef: entry.targetRef || '',
          details: entry.details || ''
        })));
      }
    }
  } catch (err) {
    console.error('Erreur lors de la migration du localStorage:', err);
  }
}

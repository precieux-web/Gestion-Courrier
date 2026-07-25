import Dexie from 'dexie';

export const db = new Dexie('GestCourDatabase');

// Define database schema
db.version(1).stores({
  courriers: '++id, refAuto, type, date, expediteur, destinataire, objet, statut, ar, traitement, affectation, niveauValidation, archived, createdAt',
  attachments: '++id, mailId, name, type, size, createdAt',
  audit_logs: '++id, timestamp, userId, userName, userRole, action, targetId, targetRef',
  users: '++id, username, fullName, role, pin',
  settings: 'key'
});

// Seed default users if empty
export async function initDefaultUsers() {
  const count = await db.users.count();
  if (count === 0) {
    await db.users.bulkPut([
      {
        id: 1,
        username: 'agent.marie',
        fullName: 'Marie Agent',
        role: 'agent',
        roleLabel: 'Agent Secrétariat',
        pin: '1234',
        avatar: '👩‍💼'
      },
      {
        id: 2,
        username: 'chef.jean',
        fullName: 'Jean Chef',
        role: 'chef_service',
        roleLabel: 'Chef de Service',
        pin: '1234',
        avatar: '👨‍💼'
      },
      {
        id: 3,
        username: 'dir.paul',
        fullName: 'Paul Directeur',
        role: 'directeur',
        roleLabel: 'Directeur Général',
        pin: '1234',
        avatar: '👔'
      },
      {
        id: 4,
        username: 'admin.technova',
        fullName: 'Admin Technova',
        role: 'admin',
        roleLabel: 'Administrateur Système',
        pin: '9999',
        avatar: '⚙️'
      }
    ]);
  }
}

import { db, initDefaultUsers } from './db';

// Roles hierarchy and capabilities
export const ROLES = {
  agent: {
    key: 'agent',
    label: 'Agent Secrétariat',
    canCreateMail: true,
    canEditMail: true,
    canDeleteMail: false,
    canVisaAgent: true,
    canVisaChef: false,
    canVisaDirection: false,
    canManageUsers: false,
    canExportData: true,
    canPurgeData: false,
    badgeColor: '#3b82f6'
  },
  chef_service: {
    key: 'chef_service',
    label: 'Chef de Service',
    canCreateMail: true,
    canEditMail: true,
    canDeleteMail: false,
    canVisaAgent: true,
    canVisaChef: true,
    canVisaDirection: false,
    canManageUsers: false,
    canExportData: true,
    canPurgeData: false,
    badgeColor: '#8b5cf6'
  },
  directeur: {
    key: 'directeur',
    label: 'Directeur Général',
    canCreateMail: true,
    canEditMail: true,
    canDeleteMail: true,
    canVisaAgent: true,
    canVisaChef: true,
    canVisaDirection: true,
    canManageUsers: false,
    canExportData: true,
    canPurgeData: false,
    badgeColor: '#059669'
  },
  admin: {
    key: 'admin',
    label: 'Administrateur Système',
    canCreateMail: true,
    canEditMail: true,
    canDeleteMail: true,
    canVisaAgent: true,
    canVisaChef: true,
    canVisaDirection: true,
    canManageUsers: true,
    canExportData: true,
    canPurgeData: true,
    badgeColor: '#dc2626'
  }
};

export async function getAllUsers() {
  await initDefaultUsers();
  return await db.users.toArray();
}

export async function verifyUserPin(userId, pin) {
  const user = await db.users.get(userId);
  if (!user) return false;
  return user.pin === pin;
}

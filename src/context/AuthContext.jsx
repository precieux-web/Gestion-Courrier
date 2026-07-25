import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAllUsers, ROLES } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    getAllUsers().then(uList => {
      setUsers(uList);
      const defaultUser = uList.find(u => u.role === 'agent') || uList[0];
      setCurrentUser(defaultUser);
    });
  }, []);

  const switchUser = (userId) => {
    const selected = users.find(u => u.id === userId);
    if (selected) {
      setCurrentUser(selected);
    }
  };

  const lockSession = () => setIsLocked(true);
  const unlockSession = (pin) => {
    if (currentUser && currentUser.pin === pin) {
      setIsLocked(false);
      return true;
    }
    return false;
  };

  const roleCapabilities = currentUser ? ROLES[currentUser.role] || ROLES.agent : ROLES.agent;

  const hasPermission = (permissionName) => {
    if (!currentUser) return true;
    const roleConfig = ROLES[currentUser.role] || ROLES.agent;
    return !!roleConfig[permissionName];
  };

  return (
    <AuthContext.Provider value={{
      users,
      currentUser,
      switchUser,
      roleCapabilities,
      hasPermission,
      isLocked,
      lockSession,
      unlockSession
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

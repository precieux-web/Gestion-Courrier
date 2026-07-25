import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { db } from '../services/db';
import { checkAndMigrateLocalStorage } from '../services/migrationService';
import { logAuditEvent } from '../services/auditService';
import { getCourriers, saveCourrier, updateCourrierApi, deleteCourrierApi } from '../services/apiAdapter';
import { seedDemoData } from '../services/demoSeeder';
import { useAuth } from './AuthContext';

const MailContext = createContext();

export function MailProvider({ children }) {
  const { currentUser } = useAuth();
  const [courriers, setCourriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seuilAlerte, setSeuilAlerteState] = useState(() => {
    const saved = localStorage.getItem('gestcour_seuil_alerte');
    return saved ? parseInt(saved, 10) : 7;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState('dashboard');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAllData = useCallback(async () => {
    try {
      setLoading(true);
      await checkAndMigrateLocalStorage();
      const list = await getCourriers();
      setCourriers(list || []);
    } catch (err) {
      console.error('Erreur de chargement des courriers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const loadDemo = async () => {
    const success = await seedDemoData();
    if (success) {
      await loadAllData();
      showToast('15 courriers de démonstration chargés avec succès !', 'success');
    }
  };

  const updateSeuilAlerte = (val) => {
    const num = parseInt(val, 10) || 7;
    setSeuilAlerteState(num);
    localStorage.setItem('gestcour_seuil_alerte', String(num));
    showToast(`Seuil d'alerte mis à jour : ${num} jour(s)`, 'success');
  };

  const addCourrier = async (mailData) => {
    const type = mailData.type || 'arrivee';
    const typeCourriers = courriers.filter(c => c.type === type);
    const nextNum = typeCourriers.length + 1;
    const prefix = type === 'arrivee' ? 'ARR' : 'DEP';
    const refAuto = `${prefix}-${String(nextNum).padStart(4, '0')}`;

    const newMail = {
      ...mailData,
      refAuto,
      archived: false,
      niveauValidation: mailData.niveauValidation || 'Aucun',
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.fullName || 'Agent',
      history: [{
        action: 'Création',
        by: currentUser?.fullName || 'Agent',
        date: new Date().toISOString()
      }]
    };

    const result = await saveCourrier(newMail);
    await logAuditEvent({
      user: currentUser,
      action: 'Création Courrier',
      targetId: result?.id || null,
      targetRef: refAuto,
      details: `Courrier ${type.toUpperCase()} créé avec l'objet "${mailData.objet}"`
    });

    await loadAllData();
    showToast(`Courrier ${refAuto} enregistré avec succès !`, 'success');
    return result?.id;
  };

  const updateCourrier = async (id, updatedFields) => {
    const existing = await db.courriers.get(id) || courriers.find(c => c.id === id);
    if (!existing) return;

    const updatedItem = {
      ...existing,
      ...updatedFields,
      history: [
        ...(existing.history || []),
        {
          action: 'Modification',
          by: currentUser?.fullName || 'Agent',
          date: new Date().toISOString()
        }
      ],
      updatedAt: new Date().toISOString()
    };

    await updateCourrierApi(id, updatedItem);

    await logAuditEvent({
      user: currentUser,
      action: 'Modification Courrier',
      targetId: id,
      targetRef: existing.refAuto,
      details: `Courrier ${existing.refAuto} mis à jour.`
    });

    await loadAllData();
    showToast(`Courrier ${existing.refAuto} mis à jour !`, 'success');
  };

  const updateVisaWorkflow = async (id, nextLevel) => {
    const existing = await db.courriers.get(id) || courriers.find(c => c.id === id);
    if (!existing) return;

    const updatedItem = {
      ...existing,
      niveauValidation: nextLevel,
      history: [
        ...(existing.history || []),
        {
          action: `Visa: ${nextLevel}`,
          by: currentUser?.fullName || 'Utilisateur',
          date: new Date().toISOString()
        }
      ]
    };

    await updateCourrierApi(id, updatedItem);

    await logAuditEvent({
      user: currentUser,
      action: 'Mise à jour Visa',
      targetId: id,
      targetRef: existing.refAuto,
      details: `Passage du visa à "${nextLevel}" par ${currentUser?.fullName}`
    });

    await loadAllData();
    showToast(`Visa mis à jour : ${nextLevel}`, 'success');
  };

  const deleteCourrier = async (id) => {
    const existing = await db.courriers.get(id) || courriers.find(c => c.id === id);
    if (!existing) return;

    await deleteCourrierApi(id);

    await logAuditEvent({
      user: currentUser,
      action: 'Suppression Courrier',
      targetId: id,
      targetRef: existing.refAuto,
      details: `Courrier ${existing.refAuto} supprimé.`
    });

    await loadAllData();
    showToast(`Courrier ${existing.refAuto} supprimé.`, 'warning');
  };

  const getOverdueItems = () => {
    const now = new Date();
    return courriers.filter(item => {
      if (item.archived || item.traitement === 'Oui') return false;
      if (!item.date) return false;
      const itemDate = new Date(item.date);
      const diffDays = Math.floor((now - itemDate) / (1000 * 60 * 60 * 24));
      return diffDays >= seuilAlerte;
    }).map(item => ({
      ...item,
      _jours: Math.floor((now - new Date(item.date)) / (1000 * 60 * 60 * 24))
    })).sort((a, b) => b._jours - a._jours);
  };

  return (
    <MailContext.Provider value={{
      courriers,
      loading,
      seuilAlerte,
      updateSeuilAlerte,
      addCourrier,
      updateCourrier,
      updateVisaWorkflow,
      deleteCourrier,
      getOverdueItems,
      searchQuery,
      setSearchQuery,
      currentView,
      setCurrentView,
      toast,
      showToast,
      refreshData: loadAllData,
      loadDemo
    }}>
      {children}
    </MailContext.Provider>
  );
}

export const useMail = () => useContext(MailContext);

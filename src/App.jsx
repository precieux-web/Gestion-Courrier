import React, { useState, useEffect } from 'react';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import Dashboard from './components/dashboard/Dashboard';
import MailTable from './components/mail/MailTable';
import MailFormModal from './components/mail/MailFormModal';
import MailDetailModal from './components/mail/MailDetailModal';
import EmailSimulatorModal from './components/email/EmailSimulatorModal';
import AlertesView from './components/alerts/AlertesView';
import AuditView from './components/audit/AuditView';
import ReportsView from './components/reports/ReportsView';
import ImportExportView from './components/import/ImportExportView';
import AboutView from './components/about/AboutView';
import LockScreen from './components/auth/LockScreen';

import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MailProvider, useMail } from './context/MailContext';
import { LanguageProvider } from './context/LanguageContext';

import { exportToExcel, exportToPDF } from './services/exportService';
import { exportFullJSONBackup } from './services/exportService';
import { Plus, Download, FileText, Database } from 'lucide-react';

function MainLayout() {
  const { 
    courriers, 
    currentView, 
    searchQuery, 
    addCourrier, 
    updateCourrier, 
    deleteCourrier, 
    toast 
  } = useMail();

  const { hasPermission } = useAuth();

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMail, setSelectedMail] = useState(null);
  const [editingMail, setEditingMail] = useState(null);
  const [emailingMail, setEmailingMail] = useState(null);
  const [mailTypeFilter, setMailTypeFilter] = useState('all');

  // Filter courriers based on active view and search
  const filteredCourriers = courriers.filter(item => {
    if (currentView === 'arrivee' && item.type !== 'arrivee') return false;
    if (currentView === 'depart' && item.type !== 'depart') return false;
    if (mailTypeFilter !== 'all' && item.type !== mailTypeFilter) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        (item.refAuto && item.refAuto.toLowerCase().includes(q)) ||
        (item.objet && item.objet.toLowerCase().includes(q)) ||
        (item.expediteur && item.expediteur.toLowerCase().includes(q)) ||
        (item.destinataire && item.destinataire.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Global Keyboard Shortcuts (Ctrl+N, Ctrl+F, Esc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setShowAddModal(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        const input = document.getElementById('globalSearchInput');
        if (input) input.focus();
      } else if (e.key === 'Escape') {
        setShowAddModal(false);
        setSelectedMail(null);
        setEditingMail(null);
        setEmailingMail(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSaveMail = async (data) => {
    if (editingMail) {
      await updateCourrier(editingMail.id, data);
      setEditingMail(null);
    } else {
      await addCourrier(data);
      setShowAddModal(false);
    }
  };

  const handleDelete = (mail) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer définitivement le courrier ${mail.refAuto} ?`)) {
      deleteCourrier(mail.id);
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        
        {/* Actions Bar for List Views */}
        {(currentView === 'arrivee' || currentView === 'depart') && (
          <div className="actions-bar">
            {hasPermission('canCreateMail') && (
              <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                <Plus size={16} /> Nouveau Courrier (Ctrl+N)
              </button>
            )}

            <button className="btn btn-outline" onClick={() => exportToExcel(filteredCourriers, `Courriers_${currentView}`)}>
              <Download size={16} /> Export Excel
            </button>

            <button className="btn btn-outline" onClick={() => exportToPDF(filteredCourriers, `Rapport_${currentView}`)}>
              <FileText size={16} /> Export PDF
            </button>

            <button className="btn btn-outline" onClick={exportFullJSONBackup}>
              <Database size={16} /> Sauvegarder JSON
            </button>
          </div>
        )}

        <main className="content-area">
          {currentView === 'dashboard' && <Dashboard />}
          
          {currentView === 'alertes' && <AlertesView />}

          {(currentView === 'arrivee' || currentView === 'depart') && (
            <div className="table-container">
              <MailTable 
                items={filteredCourriers}
                title={currentView === 'arrivee' ? 'Courriers Arrivés' : 'Courriers Départs'}
                onSelect={(item) => setSelectedMail(item)}
                onEdit={(item) => setEditingMail(item)}
                onDelete={handleDelete}
              />
            </div>
          )}

          {currentView === 'rapports' && <ReportsView />}
          {currentView === 'audit' && <AuditView />}
          {currentView === 'import' && <ImportExportView />}
          {currentView === 'about' && <AboutView />}
        </main>
      </div>

      {/* Lock Screen */}
      <LockScreen />

      {/* Modals */}
      {(showAddModal || editingMail) && (
        <MailFormModal 
          initialData={editingMail} 
          defaultType={currentView === 'depart' ? 'depart' : 'arrivee'}
          onClose={() => { setShowAddModal(false); setEditingMail(null); }}
          onSave={handleSaveMail}
        />
      )}

      {selectedMail && (
        <MailDetailModal 
          mail={selectedMail}
          onClose={() => setSelectedMail(null)}
          onEdit={() => { setEditingMail(selectedMail); setSelectedMail(null); }}
          onOpenEmailModal={() => { setEmailingMail(selectedMail); setSelectedMail(null); }}
        />
      )}

      {emailingMail && (
        <EmailSimulatorModal 
          mail={emailingMail}
          onClose={() => setEmailingMail(null)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <MailProvider>
            <MainLayout />
          </MailProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

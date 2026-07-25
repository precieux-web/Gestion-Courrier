import React from 'react';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  Inbox, 
  Send, 
  FileText, 
  History, 
  Download, 
  Info, 
  Lock, 
  Shield, 
  Sparkles 
} from 'lucide-react';
import { useMail } from '../../context/MailContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { APP_CONFIG } from '../../config';

export default function Sidebar() {
  const { currentView, setCurrentView, courriers, getOverdueItems, loadDemo } = useMail();
  const { currentUser, switchUser, users, lockSession, roleCapabilities } = useAuth();
  const { t } = useLanguage();

  const overdueCount = getOverdueItems().length;

  const arriveesCount = courriers.filter(c => c.type === 'arrivee' && !c.archived).length;
  const departsCount = courriers.filter(c => c.type === 'depart' && !c.archived).length;

  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'alertes', label: t('alertes'), icon: AlertTriangle, count: overdueCount, countColor: overdueCount > 0 ? '#dc2626' : undefined },
    { id: 'arrivee', label: t('arrivee'), icon: Inbox, count: arriveesCount },
    { id: 'depart', label: t('depart'), icon: Send, count: departsCount },
    { id: 'rapports', label: t('rapports'), icon: FileText },
    { id: 'audit', label: t('audit'), icon: History },
    { id: 'import', label: t('import'), icon: Download },
    { id: 'about', label: t('about'), icon: Info }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{APP_CONFIG.appName}</div>
        <div style={{ fontSize: '0.75rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px' }}>{APP_CONFIG.tagline}</div>
      </div>

      {/* User Switcher */}
      <div className="user-profile-box">
        <div className="user-info">
          <span className="avatar">{currentUser?.avatar}</span>
          <div>
            <div className="user-name">{currentUser?.fullName}</div>
            <div className="user-role" style={{ color: roleCapabilities.badgeColor }}>
              {currentUser?.roleLabel}
            </div>
          </div>
        </div>

        <select 
          className="user-select" 
          value={currentUser?.id} 
          onChange={(e) => switchUser(Number(e.target.value))}
        >
          {users.map(u => (
            <option key={u.id} value={u.id}>
              {u.fullName} ({u.roleLabel})
            </option>
          ))}
        </select>
      </div>

      {/* Navigation */}
      <ul className="nav-menu">
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <li 
              key={item.id} 
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setCurrentView(item.id)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span className="count" style={{ backgroundColor: item.countColor || 'rgba(255,255,255,0.2)' }}>
                  {item.count}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      {/* Sidebar Footer with Demo Data Seeder & Lock Session */}
      <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {APP_CONFIG.features.enableDemoSeeder && (
          <button className="btn-lock" onClick={loadDemo} style={{ background: 'rgba(255,255,255,0.08)', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.3)' }}>
            <Sparkles size={14} />
            <span>{t('loadDemoData')}</span>
          </button>
        )}

        <button className="btn-lock" onClick={lockSession}>
          <Lock size={14} />
          <span>{t('lockSession')}</span>
        </button>
      </div>
    </aside>
  );
}

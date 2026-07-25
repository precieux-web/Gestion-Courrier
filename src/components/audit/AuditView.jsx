import React, { useState, useEffect } from 'react';
import { Search, Calendar, ListCheck, RotateCcw, ShieldCheck, FilePlus, Edit, CheckCircle } from 'lucide-react';
import { getAuditLogs } from '../../services/auditService';

export default function AuditView() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadLogs = async () => {
    setLoading(true);
    const data = await getAuditLogs({
      search,
      action: actionFilter,
      startDate,
      endDate
    });
    setLogs(data);
    setLoading(false);
  };

  useEffect(() => {
    loadLogs();
  }, [search, actionFilter, startDate, endDate]);

  const resetFilters = () => {
    setSearch('');
    setActionFilter('');
    setStartDate('');
    setEndDate('');
  };

  const countTotal = logs.length;
  const countCreates = logs.filter(l => l.action.includes('Création')).length;
  const countUpdates = logs.filter(l => l.action.includes('Modification')).length;
  const countVisas = logs.filter(l => l.action.includes('Visa') || l.action.includes('Validation')).length;

  return (
    <div className="dashboard-container">
      {/* Filter Card */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
        <div className="filter-group">
          <label><Search size={14} /> Recherche :</label>
          <input 
            type="text" 
            placeholder="Référence, objet, utilisateur..." 
            className="form-control" 
            style={{ width: '220px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label><Calendar size={14} /> Du :</label>
          <input 
            type="date" 
            className="form-control" 
            style={{ width: '150px' }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Au :</label>
          <input 
            type="date" 
            className="form-control" 
            style={{ width: '150px' }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label><ListCheck size={14} /> Action :</label>
          <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="filter-select">
            <option value="">Toutes</option>
            <option value="Création Courrier">Création</option>
            <option value="Modification Courrier">Modification</option>
            <option value="Suppression Courrier">Suppression</option>
            <option value="Mise à jour Visa">Validation / Visa</option>
          </select>
        </div>

        <button className="btn btn-outline btn-sm" onClick={resetFilters}>
          <RotateCcw size={13} /> Réinitialiser
        </button>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple"><ShieldCheck size={22} /></div>
          <div className="stat-info">
            <h4>{countTotal}</h4>
            <p>Total Événements</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green"><FilePlus size={22} /></div>
          <div className="stat-info">
            <h4>{countCreates}</h4>
            <p>Créations</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue"><Edit size={22} /></div>
          <div className="stat-info">
            <h4>{countUpdates}</h4>
            <p>Modifications</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon teal"><CheckCircle size={22} /></div>
          <div className="stat-info">
            <h4>{countVisas}</h4>
            <p>Validations Visa</p>
          </div>
        </div>
      </div>

      {/* Audit Table */}
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>DATE/HEURE</th>
              <th>UTILISATEUR</th>
              <th>RÔLE</th>
              <th>ACTION</th>
              <th>N° RÉFÉRENCE</th>
              <th>DÉTAIL DES MODIFICATIONS</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>Chargement...</td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>Aucun enregistrement d'audit.</td>
              </tr>
            ) : (
              logs.map(log => (
                <tr key={log.id}>
                  <td style={{ fontSize: '0.8rem', color: '#6b7280', fontFamily: 'monospace' }}>
                    {new Date(log.timestamp).toLocaleString('fr-FR')}
                  </td>
                  <td style={{ fontWeight: 600 }}>{log.userName}</td>
                  <td>
                    <span className="badge badge-valide">{log.userRole}</span>
                  </td>
                  <td>
                    <span style={{ fontWeight: 600, color: 'var(--odoo-purple)' }}>{log.action}</span>
                  </td>
                  <td style={{ fontFamily: 'monospace' }}>{log.targetRef || '-'}</td>
                  <td style={{ maxWidth: '350px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={log.details}>
                    {log.details}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

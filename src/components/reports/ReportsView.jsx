import React, { useState } from 'react';
import { Calendar, Folder, Filter, RefreshCw, FileSpreadsheet, FileText, Table, FileCheck, FileX, Inbox } from 'lucide-react';
import { useMail } from '../../context/MailContext';
import { exportToExcel, exportToPDF } from '../../services/exportService';

export default function ReportsView() {
  const { courriers } = useMail();

  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [reportType, setReportType] = useState('all');
  const [reportStatut, setReportStatut] = useState('');

  const filteredCourriers = courriers.filter(item => {
    if (item.archived) return false;
    if (reportType !== 'all' && item.type !== reportType) return false;
    if (reportStatut && item.traitement !== reportStatut) return false;
    if (dateStart && new Date(item.date) < new Date(dateStart)) return false;
    if (dateEnd && new Date(item.date) > new Date(dateEnd + 'T23:59:59')) return false;
    return true;
  });

  const countTotal = filteredCourriers.length;
  const countTraites = filteredCourriers.filter(c => c.traitement === 'Oui').length;
  const countNonTraites = filteredCourriers.filter(c => c.traitement !== 'Oui').length;

  return (
    <div className="reports-container">
      {/* Report Filters */}
      <div className="report-filters">
        <div className="filter-group">
          <label><Calendar size={14} /> Période :</label>
          <input 
            type="date" 
            value={dateStart} 
            onChange={(e) => setDateStart(e.target.value)} 
            className="filter-select"
          />
          <span style={{ fontSize: '0.85rem' }}>au</span>
          <input 
            type="date" 
            value={dateEnd} 
            onChange={(e) => setDateEnd(e.target.value)} 
            className="filter-select"
          />
        </div>

        <div className="filter-group">
          <label><Folder size={14} /> Type :</label>
          <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="filter-select">
            <option value="all">Tous les courriers</option>
            <option value="arrivee">Courriers Arrivés</option>
            <option value="depart">Courriers Départs</option>
          </select>
        </div>

        <div className="filter-group">
          <label><Filter size={14} /> Traitement :</label>
          <select value={reportStatut} onChange={(e) => setReportStatut(e.target.value)} className="filter-select">
            <option value="">Tous</option>
            <option value="Oui">Traité</option>
            <option value="Non">Non traité</option>
            <option value="En cours">En cours</option>
          </select>
        </div>

        <div className="report-actions">
          <button className="btn btn-info" onClick={() => {}}>
            <RefreshCw size={14} /> Actualiser
          </button>
          <button className="btn btn-success" onClick={() => exportToExcel(filteredCourriers, 'GestCour_Rapport')}>
            <FileSpreadsheet size={14} /> Export Excel
          </button>
          <button className="btn btn-danger" onClick={() => exportToPDF(filteredCourriers, 'Rapport_Consolide')}>
            <FileText size={14} /> Export PDF
          </button>
        </div>
      </div>

      {/* Summary Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple"><Inbox size={22} /></div>
          <div className="stat-info">
            <h4>{countTotal}</h4>
            <p>Total Courriers Filtrés</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green"><FileCheck size={22} /></div>
          <div className="stat-info">
            <h4>{countTraites}</h4>
            <p>Courriers Traités</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red"><FileX size={22} /></div>
          <div className="stat-info">
            <h4>{countNonTraites}</h4>
            <p>Courriers Non Traités</p>
          </div>
        </div>
      </div>

      {/* Report Table Container */}
      <div className="report-table-container">
        <h3 style={{ marginBottom: '15px', color: 'var(--odoo-purple)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Table size={18} /> Détail des Courriers
        </h3>

        <div className="card">
          <table>
            <thead>
              <tr>
                <th>REF</th>
                <th>TYPE</th>
                <th>DATE</th>
                <th>EXPÉDITEUR / DESTINATAIRE</th>
                <th>AFFECTATION</th>
                <th>OBJET</th>
                <th>TRAITEMENT</th>
                <th>VISA HIÉRARCHIQUE</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourriers.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '30px 0', color: '#6b7280' }}>
                    Aucun courrier ne correspond aux critères de rapport.
                  </td>
                </tr>
              ) : (
                filteredCourriers.map(item => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.refAuto || item.id}</td>
                    <td>
                      <span className={`badge ${item.type === 'arrivee' ? 'badge-valide' : 'badge-normal'}`}>
                        {item.type === 'arrivee' ? 'Arrivé' : 'Départ'}
                      </span>
                    </td>
                    <td>{item.date}</td>
                    <td>{item.type === 'arrivee' ? item.expediteur : item.destinataire}</td>
                    <td>{item.affectation || '-'}</td>
                    <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.objet}>
                      {item.objet}
                    </td>
                    <td>
                      <span className={`badge ${item.traitement === 'Oui' ? 'badge-traite' : item.traitement === 'En cours' ? 'badge-attente' : 'badge-no'}`}>
                        {item.traitement || 'Non'}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-valide">
                        {item.niveauValidation || 'Aucun'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

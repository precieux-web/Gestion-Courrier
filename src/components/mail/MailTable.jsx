import React, { useState } from 'react';
import { Eye, PenSquare, Trash2, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function MailTable({ items = [], onSelect, onEdit, onDelete, title }) {
  const { hasPermission } = useAuth();
  const { t } = useLanguage();

  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const safeItems = Array.isArray(items) ? items : [];

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedItems = [...safeItems].sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';

    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedItems.length / itemsPerPage) || 1;
  const paginatedItems = sortedItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="card">
      <div style={{ padding: '15px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{title} ({safeItems.length})</h3>
        
        {/* Pagination controls header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
          <label style={{ fontSize: '0.8rem', color: '#6b7280' }}>{t('itemsPerPage')}</label>
          <select 
            className="filter-select" 
            value={itemsPerPage} 
            onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
            style={{ padding: '2px 6px', fontSize: '0.8rem' }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('refAuto')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {t('ref')} <ArrowUpDown size={12} />
                </div>
              </th>
              <th onClick={() => handleSort('date')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {t('date')} <ArrowUpDown size={12} />
                </div>
              </th>
              <th onClick={() => handleSort('expediteur')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {t('expediteur')} / {t('destinataire')} <ArrowUpDown size={12} />
                </div>
              </th>
              <th onClick={() => handleSort('objet')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {t('objet')} <ArrowUpDown size={12} />
                </div>
              </th>
              <th>{t('affectation')}</th>
              <th onClick={() => handleSort('statut')} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {t('traitement')} <ArrowUpDown size={12} />
                </div>
              </th>
              <th>{t('visa')}</th>
              <th style={{ textAlign: 'right' }}>{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '30px', color: '#6c757d' }}>
                  {t('noData')}
                </td>
              </tr>
            ) : (
              paginatedItems.map(item => (
                <tr key={item.id || item.refAuto || Math.random()}>
                  <td><strong>{item.refAuto}</strong></td>
                  <td>{item.date}</td>
                  <td>{item.type === 'depart' ? item.destinataire : item.expediteur}</td>
                  <td>
                    <div style={{ maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.objet}>
                      {item.objet}
                    </div>
                  </td>
                  <td>{item.affectation || '-'}</td>
                  <td>
                    <span className={`badge ${item.traitement === 'Oui' ? 'badge-traite' : item.traitement === 'En cours' ? 'badge-attente' : 'badge-no'}`}>
                      {item.traitement === 'Oui' ? t('traite') : item.traitement === 'En cours' ? t('enCours') : t('nonTraite')}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-valide">
                      {item.niveauValidation || 'Aucun'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      <button className="btn-icon" onClick={() => onSelect(item)} title="Détails">
                        <Eye size={14} />
                      </button>

                      {hasPermission && hasPermission('canEditMail') && (
                        <button className="btn-icon" onClick={() => onEdit(item)} title="Modifier">
                          <PenSquare size={14} />
                        </button>
                      )}

                      {hasPermission && hasPermission('canDeleteMail') && (
                        <button className="btn-icon btn-icon-danger" onClick={() => onDelete(item)} title="Supprimer">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
          <div style={{ color: '#6b7280' }}>
            {t('page')} <strong>{currentPage}</strong> sur <strong>{totalPages}</strong>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button 
              className="btn btn-sm btn-outline" 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={14} /> Précédent
            </button>
            <button 
              className="btn btn-sm btn-outline" 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Suivant <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

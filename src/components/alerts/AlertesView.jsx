import React, { useState } from 'react';
import { Sliders, AlertTriangle, Clock, Eye, Send, CheckCircle } from 'lucide-react';
import { useMail } from '../../context/MailContext';
import EmailSimulatorModal from '../email/EmailSimulatorModal';
import MailDetailModal from '../mail/MailDetailModal';

export default function AlertesView() {
  const { seuilAlerte, updateSeuilAlerte, getOverdueItems } = useMail();
  const [localSeuil, setLocalSeuil] = useState(seuilAlerte);
  const [selectedMailForEmail, setSelectedMailForEmail] = useState(null);
  const [selectedMailForDetail, setSelectedMailForDetail] = useState(null);

  const overdueItems = getOverdueItems();
  const maxDelay = overdueItems.length > 0 ? Math.max(...overdueItems.map(i => i._jours)) : 0;

  const handleSaveSeuil = (val) => {
    setLocalSeuil(val);
    updateSeuilAlerte(val);
  };

  return (
    <div className="dashboard-container">
      {/* Threshold Config Card */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
        <label style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sliders size={16} /> Seuil d'alerte (jours sans traitement) :
        </label>
        <input 
          type="number" 
          min="1" 
          value={localSeuil} 
          className="form-control" 
          style={{ width: '90px' }} 
          onChange={(e) => handleSaveSeuil(e.target.value)}
        />
        <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
          Un courrier non traité au-delà de ce délai apparaît ci-dessous.
        </span>
      </div>

      {/* Alert Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon red"><AlertTriangle size={22} /></div>
          <div className="stat-info">
            <h4>{overdueItems.length}</h4>
            <p>Courriers en Alerte</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange"><Clock size={22} /></div>
          <div className="stat-info">
            <h4>{maxDelay} j</h4>
            <p>Retard Maximum</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon teal"><Sliders size={22} /></div>
          <div className="stat-info">
            <h4>{seuilAlerte} j</h4>
            <p>Seuil Défini</p>
          </div>
        </div>
      </div>

      {/* Alertes Table */}
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>TYPE</th>
              <th>N° RÉFÉRENCE</th>
              <th>DATE</th>
              <th>OBJET</th>
              <th>EXPÉDITEUR/DESTINATAIRE</th>
              <th>JOURS ÉCOULÉS</th>
              <th style={{ textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {overdueItems.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '30px 0', color: '#166534', fontWeight: 500 }}>
                  <CheckCircle size={24} style={{ margin: '0 auto 8px' }} />
                  Aucun courrier en souffrance ! Tous les courriers sont traités dans les délais.
                </td>
              </tr>
            ) : (
              overdueItems.map(item => (
                <tr key={item.id} style={{ backgroundColor: '#fff5f5' }}>
                  <td>
                    <span className={`badge ${item.type === 'arrivee' ? 'badge-valide' : 'badge-normal'}`}>
                      {item.type === 'arrivee' ? 'Arrivé' : 'Départ'}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: '#991b1b' }}>{item.refAuto || item.id}</td>
                  <td>{item.date}</td>
                  <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.objet}>
                    {item.objet}
                  </td>
                  <td>{item.type === 'arrivee' ? item.expediteur : item.destinataire}</td>
                  <td>
                    <span className="badge badge-urgent">{item._jours} jours</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      <button className="btn btn-sm btn-outline" onClick={() => setSelectedMailForDetail(item)}>
                        <Eye size={13} /> Fiche
                      </button>
                      <button className="btn btn-sm btn-warning" onClick={() => setSelectedMailForEmail(item)}>
                        <Send size={13} /> Relance E-mail
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedMailForDetail && (
        <MailDetailModal 
          mail={selectedMailForDetail}
          onClose={() => setSelectedMailForDetail(null)}
          onOpenEmailSimulator={(m) => { setSelectedMailForDetail(null); setSelectedMailForEmail(m); }}
        />
      )}

      {selectedMailForEmail && (
        <EmailSimulatorModal 
          mail={selectedMailForEmail}
          onClose={() => setSelectedMailForEmail(null)}
        />
      )}
    </div>
  );
}

import React from 'react';
import { X, ShieldCheck, Mail, Send } from 'lucide-react';
import { useMail } from '../../context/MailContext';
import { useAuth } from '../../context/AuthContext';
import AttachmentManager from '../attachments/AttachmentManager';

const VALIDATION_STEPS = ['Aucun', 'Visa Agent', 'Visa Chef de Service', 'Visa Direction', 'Clôturé'];

export default function MailDetailModal({ mail, onClose, onOpenEmailSimulator }) {
  const { updateVisaWorkflow } = useMail();
  const { roleCapabilities } = useAuth();

  if (!mail) return null;

  const currentStepIndex = VALIDATION_STEPS.indexOf(mail.niveauValidation || 'Aucun');

  const canAdvanceVisa = (stepIndex) => {
    if (stepIndex === 1 && !roleCapabilities.canVisaAgent) return false;
    if (stepIndex === 2 && !roleCapabilities.canVisaChef) return false;
    if (stepIndex === 3 && !roleCapabilities.canVisaDirection) return false;
    if (stepIndex === 4 && !roleCapabilities.canVisaDirection) return false;
    return true;
  };

  const handleApplyVisa = (targetStep) => {
    const targetIndex = VALIDATION_STEPS.indexOf(targetStep);
    if (!canAdvanceVisa(targetIndex)) {
      alert(`Vos droits actuels (${roleCapabilities.label}) ne vous permettent pas d'apposer le "${targetStep}".`);
      return;
    }
    updateVisaWorkflow(mail.id, targetStep);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content view">
        <div className="modal-header">
          <h3>
            <Mail size={18} /> Fiche du Courrier — {mail.refAuto || `N°${mail.id}`}
          </h3>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="modal-body">
          {/* Header Badges */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <span className={`badge ${mail.type === 'arrivee' ? 'badge-valide' : 'badge-normal'}`}>
              {mail.type === 'arrivee' ? 'COURRIER ARRIVÉ' : 'COURRIER DÉPART'}
            </span>
            <span className={`badge ${mail.traitement === 'Oui' ? 'badge-traite' : 'badge-no'}`}>
              Traitement : {mail.traitement || 'Non'}
            </span>
            <span className="badge badge-urgent">
              Statut : {mail.statut || 'Normal'}
            </span>
          </div>

          {/* Details Grid */}
          <div className="view-grid">
            <div className="view-item">
              <label>RÉFÉRENCE AUTO</label>
              <div className="value">{mail.refAuto || mail.id}</div>
            </div>

            <div className="view-item">
              <label>DATE DU COURRIER</label>
              <div className="value">{mail.date}</div>
            </div>

            <div className="view-item">
              <label>EXPÉDITEUR</label>
              <div className="value">{mail.expediteur || 'N/A'}</div>
            </div>

            <div className="view-item">
              <label>DESTINATAIRE</label>
              <div className="value">{mail.destinataire || 'N/A'}</div>
            </div>

            <div className="view-item">
              <label>SERVICE / AFFECTATION</label>
              <div className="value">{mail.affectation || 'Non spécifié'}</div>
            </div>

            <div className="view-item">
              <label>RÉF. EXTERNE</label>
              <div className="value">{mail.refExterne || 'N/A'}</div>
            </div>

            <div className="view-item" style={{ gridColumn: '1 / -1' }}>
              <label>OBJET DU COURRIER</label>
              <div className="value full-width">{mail.objet}</div>
            </div>

            {mail.instructions && (
              <div className="view-item" style={{ gridColumn: '1 / -1' }}>
                <label>REMARQUES / INSTRUCTIONS</label>
                <div className="value full-width">{mail.instructions}</div>
              </div>
            )}
          </div>

          {/* Workflow Stepper */}
          <div className="workflow-section">
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--odoo-purple)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} /> WORKFLOW DE VALIDATION HIÉRARCHIQUE
            </h4>
            <div className="workflow-stepper">
              {VALIDATION_STEPS.map((step, idx) => {
                const isPassed = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                const isAllowed = canAdvanceVisa(idx);

                return (
                  <div key={step} className={`step-item ${isPassed ? 'passed' : ''} ${isCurrent ? 'current' : ''}`}>
                    <div className="step-number">{idx + 1}</div>
                    <span className="step-label">{step}</span>
                    {idx > currentStepIndex && isAllowed && (
                      <button 
                        className="btn btn-sm btn-primary" 
                        style={{ marginTop: '8px', fontSize: '0.75rem', width: '100%' }}
                        onClick={() => handleApplyVisa(step)}
                      >
                        Valider {step}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Attachments */}
          <AttachmentManager mailId={mail.id} canEdit={roleCapabilities.canEditMail} />

          {/* History */}
          {mail.history && mail.history.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <div className="form-section-title">HISTORIQUE DES ÉVÉNEMENTS</div>
              <ul className="history-list">
                {mail.history.map((h, i) => (
                  <li key={i} className="history-item">
                    <strong>{h.action}</strong> par {h.by}
                    <div className="history-time">{new Date(h.date).toLocaleString('fr-FR')}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {mail.traitement !== 'Oui' && (
            <button className="btn btn-warning" onClick={() => onOpenEmailSimulator(mail)}>
              <Send size={16} /> Relance E-mail
            </button>
          )}
          <button className="btn btn-outline" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { X, Send, Download, MailCheck } from 'lucide-react';
import { generateEMLFile, downloadEML } from '../../services/notificationService';
import { useMail } from '../../context/MailContext';

export default function EmailSimulatorModal({ mail, onClose }) {
  const { seuilAlerte, showToast } = useMail();
  const emlData = generateEMLFile(mail, seuilAlerte);

  const [toAddress, setToAddress] = useState(
    mail.affectation 
      ? `${mail.affectation.toLowerCase().replace(/\s+/g, '')}@technova.org` 
      : 'direction@technova.org'
  );
  const [subject, setSubject] = useState(emlData.subject);
  const [body, setBody] = useState(emlData.body);

  const handleDownloadEML = () => {
    downloadEML(mail, seuilAlerte);
    showToast(`Fichier relance .eml téléchargé pour ${mail.refAuto}`, 'success');
  };

  const handleOpenMailClient = (e) => {
    e.preventDefault();
    const mailtoUrl = `mailto:${encodeURIComponent(toAddress)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    showToast('Client de messagerie ouvert !', 'info');
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-lg">
        <div className="modal-header">
          <h3>
            <Send size={18} /> Générateur & Relance E-mail
          </h3>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleOpenMailClient}>
          <div className="modal-body space-y-4">
            <div style={{ padding: '12px 16px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '6px', fontSize: '0.85rem', color: '#1e40af' }}>
              <MailCheck size={16} className="inline mr-2" />
              Ce module permet de générer des messages de relance automatiques, d'exporter des fichiers <strong>.eml</strong> prêts à l'envoi ou d'ouvrir votre logiciel de messagerie local (Outlook, Thunderbird, Mail).
            </div>

            <div className="form-group">
              <label>Adresse E-mail du Destinataire</label>
              <input 
                type="email" 
                value={toAddress} 
                onChange={(e) => setToAddress(e.target.value)} 
                className="form-control"
                required 
              />
            </div>

            <div className="form-group">
              <label>Objet de l'e-mail</label>
              <input 
                type="text" 
                value={subject} 
                onChange={(e) => setSubject(e.target.value)} 
                className="form-control"
                required 
              />
            </div>

            <div className="form-group">
              <label>Corps du message</label>
              <textarea 
                rows={8} 
                value={body} 
                onChange={(e) => setBody(e.target.value)}
                className="form-control" 
                style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
              />
            </div>
          </div>

          <div className="modal-footer justify-between">
            <button type="button" className="btn btn-outline" onClick={handleDownloadEML}>
              <Download size={16} /> Exporter Fichier .EML
            </button>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
              <button type="submit" className="btn btn-primary">
                <Send size={16} /> Ouvrir Client E-mail Local
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

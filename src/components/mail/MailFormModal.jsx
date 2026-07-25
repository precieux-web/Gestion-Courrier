import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { useMail } from '../../context/MailContext';

export default function MailFormModal({ mail, defaultType = 'arrivee', onClose }) {
  const { addCourrier, updateCourrier } = useMail();

  const [formData, setFormData] = useState({
    type: defaultType,
    date: new Date().toISOString().slice(0, 10),
    expediteur: '',
    destinataire: '',
    refExterne: '',
    refExpediteur: '',
    affectation: '',
    objet: '',
    ar: 'Non',
    traitement: 'Non',
    raisonNonTraitement: '',
    instructions: '',
    statut: 'Normal'
  });

  useEffect(() => {
    if (mail) {
      setFormData({
        type: mail.type || defaultType,
        date: mail.date || new Date().toISOString().slice(0, 10),
        expediteur: mail.expediteur || '',
        destinataire: mail.destinataire || '',
        refExterne: mail.refExterne || '',
        refExpediteur: mail.refExpediteur || '',
        affectation: mail.affectation || '',
        objet: mail.objet || '',
        ar: mail.ar || 'Non',
        traitement: mail.traitement || 'Non',
        raisonNonTraitement: mail.raisonNonTraitement || '',
        instructions: mail.instructions || '',
        statut: mail.statut || 'Normal'
      });
    }
  }, [mail, defaultType]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.objet.trim()) {
      alert('Veuillez spécifier l’objet du courrier.');
      return;
    }

    if (mail) {
      await updateCourrier(mail.id, formData);
    } else {
      await addCourrier(formData);
    }
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>
            {mail ? 'Modifier le Courrier' : `Nouveau Courrier ${formData.type === 'arrivee' ? 'Arrivé' : 'Départ'}`}
          </h3>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body">
            <div className="form-section-title">INFORMATIONS GÉNÉRALES</div>
            <div className="form-grid">
              <div className="form-group">
                <label>Type de Courrier</label>
                <select name="type" value={formData.type} onChange={handleChange} disabled={!!mail} className="form-control">
                  <option value="arrivee">Courrier Arrivé</option>
                  <option value="depart">Courrier Départ</option>
                </select>
              </div>

              <div className="form-group">
                <label>Date du Courrier *</label>
                <input type="date" name="date" value={formData.date} onChange={handleChange} required className="form-control" />
              </div>

              <div className="form-group">
                <label>Expéditeur</label>
                <input type="text" name="expediteur" value={formData.expediteur} onChange={handleChange} placeholder="Nom ou organisme expéditeur" className="form-control" />
              </div>

              <div className="form-group">
                <label>Destinataire</label>
                <input type="text" name="destinataire" value={formData.destinataire} onChange={handleChange} placeholder="Nom ou service destinataire" className="form-control" />
              </div>

              <div className="form-group">
                <label>Réf. Externe / Expéditeur</label>
                <input type="text" name="refExterne" value={formData.refExterne} onChange={handleChange} placeholder="Référence d'origine" className="form-control" />
              </div>

              <div className="form-group">
                <label>Service / Affectation</label>
                <input type="text" name="affectation" value={formData.affectation} onChange={handleChange} placeholder="ex: Direction Financière, Secrétariat..." className="form-control" />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Objet du Courrier *</label>
                <textarea name="objet" rows={2} value={formData.objet} onChange={handleChange} placeholder="Description concise du contenu..." required className="form-control" />
              </div>
            </div>

            <div className="form-section-title">TRAITEMENT & SUIVI</div>
            <div className="form-grid">
              <div className="form-group">
                <label>Accusé de Réception (A.R.)</label>
                <select name="ar" value={formData.ar} onChange={handleChange} className="form-control">
                  <option value="Non">Non</option>
                  <option value="Oui">Oui</option>
                </select>
              </div>

              <div className="form-group">
                <label>État de Traitement</label>
                <select name="traitement" value={formData.traitement} onChange={handleChange} className="form-control">
                  <option value="Non">Non traité</option>
                  <option value="En cours">En cours de traitement</option>
                  <option value="Oui">Traité / Clôturé</option>
                </select>
              </div>

              <div className="form-group">
                <label>Statut / Priorité</label>
                <select name="statut" value={formData.statut} onChange={handleChange} className="form-control">
                  <option value="Normal">Normal</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Confidentiel">Confidentiel</option>
                </select>
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Remarques / Instructions</label>
                <textarea name="instructions" rows={2} value={formData.instructions} onChange={handleChange} placeholder="Consignes particulières..." className="form-control" />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary">
              <Save size={16} /> Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

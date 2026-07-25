import React, { useState, useEffect } from 'react';
import { Paperclip, Download, Trash2, File, Image, FileText } from 'lucide-react';
import { db } from '../../services/db';

export default function AttachmentManager({ mailId, canEdit = true }) {
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);

  const loadAttachments = async () => {
    if (!mailId) return;
    const list = await db.attachments.where('mailId').equals(mailId).toArray();
    setAttachments(list);
  };

  useEffect(() => {
    loadAttachments();
  }, [mailId]);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);

    for (const file of files) {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        await db.attachments.add({
          mailId,
          name: file.name,
          type: file.type,
          size: file.size,
          data: evt.target.result,
          createdAt: new Date().toISOString()
        });
        await loadAttachments();
      };
      reader.readAsDataURL(file);
    }

    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Voulez-vous supprimer cette pièce jointe ?')) {
      await db.attachments.delete(id);
      await loadAttachments();
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="attachments-section">
      <div className="flex justify-between items-center mb-3">
        <h4><Paperclip size={16} /> Pièces Jointes (Stockage IndexedDB Illimité)</h4>
        {canEdit && (
          <label className="btn btn-outline btn-sm cursor-pointer">
            + Ajouter Fichier
            <input type="file" multiple onChange={handleFileUpload} className="hidden" />
          </label>
        )}
      </div>

      {attachments.length === 0 ? (
        <p className="empty-hint">Aucune pièce jointe attachée à ce courrier.</p>
      ) : (
        <div className="attachments-grid">
          {attachments.map(item => {
            const isImg = item.type.startsWith('image/');
            return (
              <div key={item.id} className="attachment-card">
                <div className="att-preview">
                  {isImg ? (
                    <img src={item.data} alt={item.name} />
                  ) : (
                    <FileText size={32} className="text-gray-400" />
                  )}
                </div>
                <div className="att-info">
                  <span className="att-name" title={item.name}>{item.name}</span>
                  <span className="att-size">{formatSize(item.size)}</span>
                </div>
                <div className="att-actions">
                  <a href={item.data} download={item.name} className="btn-icon" title="Télécharger">
                    <Download size={14} />
                  </a>
                  {canEdit && (
                    <button className="btn-icon btn-icon-danger" onClick={() => handleDelete(item.id)} title="Supprimer">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

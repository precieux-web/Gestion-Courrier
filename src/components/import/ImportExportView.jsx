import React, { useState } from 'react';
import { FileSpreadsheet, PackageCheck, Download, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { db } from '../../services/db';
import { exportFullZIPBackup, importZIPBackup } from '../../services/exportService';
import { useMail } from '../../context/MailContext';

export default function ImportExportView() {
  const { showToast, refreshData } = useMail();
  const [importingExcel, setImportingExcel] = useState(false);
  const [excelResult, setExcelResult] = useState(null);
  const [importingZip, setImportingZip] = useState(false);

  const handleExcelImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImportingExcel(true);
    setExcelResult(null);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(firstSheet);

        const newCourriers = rows.map((row, idx) => ({
          refAuto: row['Référence'] || row['REF'] || `IMP-${idx + 1}`,
          type: (row['Type'] || '').toLowerCase().includes('départ') ? 'depart' : 'arrivee',
          date: row['Date'] || new Date().toISOString().slice(0, 10),
          expediteur: row['Expéditeur'] || row['EXPÉDITEUR'] || '',
          destinataire: row['Destinataire'] || row['DESTINATAIRE'] || '',
          objet: row['Objet'] || row['OBJET'] || 'Courrier Importé Excel',
          ar: row['Accusé de Réception'] || 'Non',
          traitement: row['Traitement'] || 'Non',
          statut: row['Statut'] || 'Normal',
          affectation: row['Service / Affectation'] || row['AFFECTATION'] || '',
          archived: false,
          niveauValidation: 'Aucun',
          createdAt: new Date().toISOString()
        }));

        if (newCourriers.length > 0) {
          await db.courriers.bulkAdd(newCourriers);
          await refreshData();
          setExcelResult(`${newCourriers.length} courriers importés avec succès depuis le fichier Excel.`);
          showToast(`Import Excel réussi ! ${newCourriers.length} courriers importés.`, 'success');
        } else {
          setExcelResult('Aucune donnée valide trouvée dans le fichier Excel.');
        }
      } catch (err) {
        alert('Erreur lors de la lecture du fichier Excel : ' + err.message);
      } finally {
        setImportingExcel(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleZipImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setImportingZip(true);
      const count = await importZIPBackup(file);
      await refreshData();
      showToast(`Restauration ZIP réussie ! ${count} courriers restaurés.`, 'success');
    } catch (err) {
      alert('Erreur de restauration ZIP : ' + err.message);
    } finally {
      setImportingZip(false);
    }
  };

  return (
    <div className="about-container">
      {/* EXCEL IMPORT */}
      <div className="about-card">
        <h2>
          <FileSpreadsheet size={24} style={{ color: '#059669' }} /> Importer des Données Excel
        </h2>
        <p>Importez vos fichiers Excel (.xlsx, .xls) pour charger directement les courriers arrivés et départs.</p>
        
        <div className="import-section" onClick={() => document.getElementById('excelFileInput').click()}>
          <FileSpreadsheet size={48} style={{ color: '#059669', marginBottom: '15px' }} />
          <h3>Cliquez pour sélectionner un fichier Excel</h3>
          <p>Formats acceptés : .xlsx, .xls</p>
          <input 
            type="file" 
            id="excelFileInput" 
            accept=".xlsx,.xls" 
            style={{ display: 'none' }} 
            onChange={handleExcelImport}
            disabled={importingExcel}
          />
        </div>

        {importingExcel && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <p style={{ color: 'var(--odoo-purple)', fontWeight: 600 }}>Importation en cours...</p>
          </div>
        )}

        {excelResult && (
          <div style={{ padding: '15px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '6px' }}>
            <h4 style={{ color: '#166534', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={18} /> Importation réussie !
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#15803d' }}>{excelResult}</p>
          </div>
        )}
      </div>

      {/* ZIP BACKUP / RESTORE */}
      <div className="about-card">
        <h2>
          <PackageCheck size={24} style={{ color: 'var(--odoo-purple)' }} /> Importer / Restaurer une Sauvegarde Complexe (.ZIP)
        </h2>
        <p>Restaurer une sauvegarde `.zip` contenant l'ensemble des courriers, l'historique d'audit et les pièces jointes binaires.</p>

        <div className="import-section" onClick={() => document.getElementById('zipFileInput').click()}>
          <PackageCheck size={48} style={{ color: 'var(--odoo-purple)', marginBottom: '15px' }} />
          <h3>Cliquez pour sélectionner un fichier de sauvegarde ZIP</h3>
          <p>Format accepté : .zip</p>
          <input 
            type="file" 
            id="zipFileInput" 
            accept=".zip" 
            style={{ display: 'none' }} 
            onChange={handleZipImport}
            disabled={importingZip}
          />
        </div>
      </div>

      {/* EXPORT ZIP */}
      <div className="about-card">
        <h2>
          <Download size={24} style={{ color: '#0891b2' }} /> Exporter une Sauvegarde Complexe (.ZIP)
        </h2>
        <p>Générer et télécharger une archive `.zip` complète contenant l'intégralité de la base de données et les pièces jointes.</p>
        <button className="btn btn-primary" onClick={exportFullZIPBackup} style={{ marginTop: '10px' }}>
          <Download size={16} /> Exporter Sauvegarde Complexe (.ZIP)
        </button>
      </div>
    </div>
  );
}

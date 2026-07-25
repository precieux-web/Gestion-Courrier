import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { db } from './db';

// Export PDF report
export function exportToPDF(items, title = 'Rapport des Courriers') {
  const doc = new jsPDF('landscape');
  
  // Header
  doc.setFontSize(16);
  doc.setTextColor(113, 75, 103); // Odoo purple
  doc.text(`GestCour by Technova - ${title}`, 14, 15);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Généré le : ${new Date().toLocaleString('fr-FR')}`, 14, 22);

  const tableColumn = ['Réf.', 'Type', 'Date', 'Expéditeur / Destinataire', 'Objet', 'Statut', 'Traitement', 'Visa'];
  const tableRows = items.map(item => [
    item.refAuto || String(item.id),
    item.type === 'arrivee' ? 'Arrivé' : 'Départ',
    item.date || '',
    item.type === 'arrivee' ? item.expediteur : item.destinataire,
    item.objet || '',
    item.statut || 'Normal',
    item.traitement || 'Non',
    item.niveauValidation || 'Aucun'
  ]);

  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 28,
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [113, 75, 103] }
  });

  doc.save(`GestCour_${title.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`);
}

// Export Excel report
export function exportToExcel(items, filename = 'GestCour_Rapport') {
  const data = items.map(item => ({
    'Référence': item.refAuto || item.id,
    'Type': item.type === 'arrivee' ? 'Courrier Arrivé' : 'Courrier Départ',
    'Date': item.date,
    'Expéditeur': item.expediteur || '',
    'Destinataire': item.destinataire || '',
    'Réf. Externe': item.refExterne || '',
    'Service / Affectation': item.affectation || '',
    'Objet': item.objet,
    'Accusé de Réception': item.ar,
    'Traitement': item.traitement,
    'Statut': item.statut,
    'Niveau de Visa': item.niveauValidation,
    'Remarques': item.instructions || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Courriers');
  XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

// Export JSON Backup
export async function exportFullJSONBackup() {
  const courriers = await db.courriers.toArray();
  const backupData = {
    version: '2.0.0',
    exportDate: new Date().toISOString(),
    courriers
  };

  const jsonStr = JSON.stringify(backupData, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `GestCour_Sauvegarde_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// Full ZIP Backup Package Export (Database JSON + All Attached Files from IndexedDB)
export async function exportFullZIPBackup() {
  const zip = new JSZip();

  const courriers = await db.courriers.toArray();
  const auditLogs = await db.audit_logs.toArray();
  const attachments = await db.attachments.toArray();
  const settings = await db.settings.toArray();

  const backupMeta = {
    appName: 'GestCour by Technova',
    version: '2.0.0',
    exportDate: new Date().toISOString(),
    courriersCount: courriers.length,
    attachmentsCount: attachments.length
  };

  zip.file('metadata.json', JSON.stringify(backupMeta, null, 2));
  zip.file('courriers.json', JSON.stringify(courriers, null, 2));
  zip.file('audit_logs.json', JSON.stringify(auditLogs, null, 2));
  zip.file('settings.json', JSON.stringify(settings, null, 2));

  // Add attached binary files into zip attachments folder
  const attachFolder = zip.folder('attachments');
  for (const att of attachments) {
    if (att.data) {
      // Remove base64 header if present
      const base64Data = att.data.split(',')[1] || att.data;
      attachFolder.file(`${att.id}_${att.name}`, base64Data, { base64: true });
    }
  }

  const content = await zip.generateAsync({ type: 'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(content);
  a.download = `GestCour_Sauvegarde_Complete_${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// Restore ZIP Backup Package
export async function importZIPBackup(file) {
  const zip = await JSZip.loadAsync(file);

  const courriersFile = zip.file('courriers.json');
  if (!courriersFile) {
    throw new Error('Fichier de sauvegarde ZIP invalide (courriers.json manquant).');
  }

  const courriersText = await courriersFile.async('string');
  const courriers = JSON.parse(courriersText);

  // Clear existing & restore
  await db.courriers.clear();
  await db.courriers.bulkAdd(courriers);

  const auditFile = zip.file('audit_logs.json');
  if (auditFile) {
    const auditText = await auditFile.async('string');
    const auditLogs = JSON.parse(auditText);
    await db.audit_logs.clear();
    await db.audit_logs.bulkAdd(auditLogs);
  }

  return courriers.length;
}

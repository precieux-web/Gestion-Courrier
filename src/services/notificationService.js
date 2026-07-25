// Browser Web Notifications and Email Dispatcher Simulator

export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    return false;
  }
  if (Notification.permission === 'granted') {
    return true;
  }
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
}

export function sendWebNotification(title, options = {}) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      ...options
    });
  }
}

export function generateEMLFile(mail, overdueDays) {
  const dateStr = new Date().toUTCString();
  const subject = `[RELANCE GESTCOUR] Notification d'échéance dépassée - Courrier ${mail.refAuto || mail.id}`;
  const body = `Bonjour,

Ceci est une relance automatique générée par l'application GestCour by Technova.

Le courrier suivant n'a pas encore été traité et dépasse le seuil d'alerte configuré (${overdueDays} jours d'ancienneté) :

- Numéro d'ordre : ${mail.refAuto || mail.id}
- Type : ${mail.type === 'arrivee' ? 'Courrier Arrivé' : 'Courrier Départ'}
- Objet : ${mail.objet}
- Date : ${mail.date}
- Expéditeur : ${mail.expediteur || 'N/A'}
- Destinataire : ${mail.destinataire || 'N/A'}
- Affectation / Service : ${mail.affectation || 'Non spécifiée'}
- Niveau de Visa : ${mail.niveauValidation || 'Aucun'}

Veuillez traiter ce courrier dans les meilleurs délais ou mettre à jour son statut dans GestCour.

Cordialement,
Le Secrétariat Administrative - GestCour by Technova`;

  const emlContent = `Date: ${dateStr}
From: secrétariat@technova.org
To: ${mail.affectation ? mail.affectation.toLowerCase().replace(/\s+/g, '') + '@technova.org' : 'destinataire@technova.org'}
Subject: ${subject}
MIME-Version: 1.0
Content-Type: text/plain; charset=UTF-8

${body}`;

  return {
    filename: `Relance_GestCour_${mail.refAuto || mail.id}.eml`,
    content: emlContent,
    subject,
    body
  };
}

export function downloadEML(mail, overdueDays) {
  const emlData = generateEMLFile(mail, overdueDays);
  const blob = new Blob([emlData.content], { type: 'message/rfc822' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = emlData.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

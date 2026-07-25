import emailjs from '@emailjs/browser';

export function getEmailJSCredentials() {
  const envService = import.meta.env.VITE_EMAILJS_SERVICE_ID || '';
  const envTemplate = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '';
  const envUser = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '';

  const localService = localStorage.getItem('gestcour_emailjs_service') || '';
  const localTemplate = localStorage.getItem('gestcour_emailjs_template') || '';
  const localUser = localStorage.getItem('gestcour_emailjs_user') || '';

  const serviceId = envService || localService;
  const templateId = envTemplate || localTemplate;
  const publicKey = envUser || localUser;
  const source = envService ? 'env' : localService ? 'localStorage' : 'none';

  return { serviceId, templateId, publicKey, source };
}

export function saveEmailJSCredentials(serviceId, templateId, publicKey) {
  localStorage.setItem('gestcour_emailjs_service', serviceId.trim());
  localStorage.setItem('gestcour_emailjs_template', templateId.trim());
  localStorage.setItem('gestcour_emailjs_user', publicKey.trim());
}

export async function sendRealEmail({ to_name, to_email, subject, message, mail_ref, mail_type }) {
  const { serviceId, templateId, publicKey } = getEmailJSCredentials();

  if (!to_email) {
    throw new Error('Adresse e-mail du destinataire requise.');
  }

  // If EmailJS credentials are configured, send real email via EmailJS!
  if (serviceId && templateId && publicKey) {
    try {
      const templateParams = {
        to_name: to_name || 'Destinataire',
        to_email: to_email,
        subject: subject,
        message: message,
        mail_ref: mail_ref || '',
        mail_type: mail_type || '',
        send_date: new Date().toLocaleString('fr-FR')
      };

      const response = await emailjs.send(serviceId, templateId, templateParams, publicKey);
      return { success: true, method: 'EmailJS', status: response.status, text: response.text };
    } catch (err) {
      console.error('Erreur d’envoi EmailJS:', err);
      throw new Error(`Échec d'envoi EmailJS : ${err.text || err.message}`);
    }
  }

  // Fallback if keys not configured: use native Mailto dispatch
  const mailtoUrl = `mailto:${encodeURIComponent(to_email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  window.location.href = mailtoUrl;

  return { 
    success: true, 
    method: 'MailClient', 
    message: 'Ouverture du client e-mail local (Configurez vos clés EmailJS pour un envoi direct silencieux sans client de messagerie).' 
  };
}

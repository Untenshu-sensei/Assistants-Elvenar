/**
 * Assistants Elvenar — réception des propositions d'images
 *
 * Installation :
 * 1. Créer un projet sur https://script.google.com/
 * 2. Coller ce fichier dans Code.gs.
 * 3. Exécuter une fois configurerDestinataire() et autoriser l'envoi de courriels.
 * 4. Déployer > Nouveau déploiement > Application Web.
 *    Exécuter en tant que : Moi ; Accès : Tout le monde.
 * 5. Copier l'URL de l'application Web dans la configuration de Stock.html.
 *
 * L'adresse de réception est enregistrée dans les propriétés du script,
 * jamais dans le code public du site.
 */

const CLE_DESTINATAIRE = 'DESTINATAIRE_PROPOSITIONS';
const CLE_DERNIER_ENVOI = 'DERNIER_ENVOI_PROPOSITIONS';
const MAX_IMAGES = 15;
const MAX_TOTAL_BYTES = 18 * 1024 * 1024;
const DELAI_ENTRE_ENVOIS_MS = 60 * 60 * 1000;

function configurerDestinataire() {
  const adresse = Browser.inputBox(
    'Adresse de réception',
    'Saisissez votre adresse de réception des propositions :',
    Browser.Buttons.OK_CANCEL
  );
  if (adresse === 'cancel') return;
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(adresse)) {
    throw new Error('Adresse électronique invalide.');
  }
  PropertiesService.getScriptProperties()
    .setProperty(CLE_DESTINATAIRE, adresse.trim());
}

function doGet() {
  return ContentService.createTextOutput(
    'Réception des propositions d’images Assistants Elvenar : active.'
  );
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('Aucune donnée reçue.');
    }

    const donnees = JSON.parse(e.postData.contents);

    // Champ piège anti-robots : il doit rester vide.
    if (donnees.website) throw new Error('Requête refusée.');

    if (donnees.format !== 'propositions-images-assistants-elvenar-v1') {
      throw new Error('Format de proposition non reconnu.');
    }

    if (!Array.isArray(donnees.images) ||
        donnees.images.length < 1 ||
        donnees.images.length > MAX_IMAGES) {
      throw new Error('Nombre d’images non autorisé (maximum ' + MAX_IMAGES + ').');
    }

    const destinataire = PropertiesService.getScriptProperties()
      .getProperty(CLE_DESTINATAIRE);
    if (!destinataire) throw new Error('Destinataire non configuré.');

    const verrou = LockService.getScriptLock();
    verrou.waitLock(10000);
    try {
      const proprietes = PropertiesService.getScriptProperties();
      const dernier = Number(proprietes.getProperty(CLE_DERNIER_ENVOI) || 0);
      if (Date.now() - dernier < DELAI_ENTRE_ENVOIS_MS) {
        throw new Error('La réception est temporairement limitée. Réessayez plus tard.');
      }

      let total = 0;
      const pieces = donnees.images.map(function(image, index) {
        if (!image || typeof image.image !== 'string') {
          throw new Error('Image ' + (index + 1) + ' invalide.');
        }

        const correspondance = image.image.match(
          /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/i
        );
        if (!correspondance) {
          throw new Error('Format non accepté pour l’image ' + (index + 1) + '.');
        }

        const type = correspondance[1].toLowerCase();
        const mime = type === 'jpg' ? 'image/jpeg' :
                     type === 'jpeg' ? 'image/jpeg' : 'image/' + type;
        const octets = Utilities.base64Decode(correspondance[2]);
        total += octets.length;
        if (total > MAX_TOTAL_BYTES) {
          throw new Error('Le total des images dépasse 18 Mo.');
        }

        const nomBase = String(image.nom || ('Image_' + (index + 1)))
          .replace(/[\\/:*?"<>|\r\n]/g, '_')
          .slice(0, 80);
        const extension = mime === 'image/jpeg' ? 'jpg' : type;
        return Utilities.newBlob(octets, mime, nomBase + '.' + extension);
      });

      const sujet = 'Assistants Elvenar — ' + pieces.length +
        ' proposition(s) d’image';
      const corps = [
        'Nouvelles propositions d’images pour la banque commune.',
        '',
        'Nombre d’images : ' + pieces.length,
        'Date : ' + new Date().toLocaleString('fr-FR'),
        '',
        'Les images sont jointes à ce courriel pour vérification manuelle.'
      ].join('\n');

      MailApp.sendEmail({
        to: destinataire,
        subject: sujet,
        body: corps,
        attachments: pieces,
        name: 'Assistants Elvenar'
      });

      proprietes.setProperty(CLE_DERNIER_ENVOI, String(Date.now()));
    } finally {
      verrou.releaseLock();
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, message: 'Proposition transmise.' })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (erreur) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, message: String(erreur.message || erreur) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

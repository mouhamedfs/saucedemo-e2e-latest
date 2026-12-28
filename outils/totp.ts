import { expect } from '@playwright/test';
import { createHash, createHmac } from 'node:crypto';
import { mkdirSync, openSync, closeSync, readdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Code à 6 chiffres d'un compte de test avec double facteur (TOTP, RFC 6238).
 * - Le secret (base32) vient d'une variable d'environnement, jamais d'un fichier suivi par git.
 * - Le code se calcule au moment de la connexion ; s'il expire dans moins de `margeSecondes`, on attend le
 *   suivant : un code qui expire pendant l'envoi ferait échouer le test au hasard.
 * - Un code déjà envoyé est refusé par beaucoup d'applications (Vikunja : 412). Chaque fenêtre de 30 s est
 *   donc réservée sur le disque de la machine, pour tous les processus : workers, copies de la suite, banc.
 *   Deux machines (CI et poste) qui se connectent au même compte dans la même fenêtre ne se voient pas :
 *   donner un compte à chacune.
 * Seule dépendance : `expect.poll` de Playwright, pour attendre la fenêtre suivante. Généré par Doctest.
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32(secret: string): Buffer {
  if (!secret) throw new Error('Secret TOTP absent : la variable d’environnement du compte de test n’est pas définie.');
  const propre = secret.replace(/[\s=-]/g, '').toUpperCase();
  let bits = '';
  for (const c of propre) {
    const v = ALPHABET.indexOf(c);
    if (v < 0) throw new Error('Secret TOTP invalide : base32 attendu (A-Z, 2-7).');
    bits += v.toString(2).padStart(5, '0');
  }
  const octets: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) octets.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(octets);
}

export type OptionsTotp = { pas?: number; chiffres?: number; algorithme?: 'sha1' | 'sha256' | 'sha512' };

/** Code valable à l'instant `quandMs` (par défaut : maintenant). */
export function codeTotp(secret: string, quandMs = Date.now(), { pas = 30, chiffres = 6, algorithme = 'sha1' }: OptionsTotp = {}): string {
  const compteur = Math.floor(quandMs / 1000 / pas);
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(compteur));
  const hmac = createHmac(algorithme, base32(secret)).update(message).digest();
  const decalage = hmac[hmac.length - 1] & 0x0f;
  const nombre = hmac.readUInt32BE(decalage) & 0x7fffffff;
  return String(nombre % 10 ** chiffres).padStart(chiffres, '0');
}

/** Secondes avant que le code courant expire. */
export function secondesRestantes(quandMs = Date.now(), pas = 30): number {
  return pas - (Math.floor(quandMs / 1000) % pas);
}

/**
 * Réservations des fenêtres déjà utilisées, communes à tous les processus de la machine. Un dossier par
 * utilisateur du système : sur un `/tmp` partagé (CI Linux), le dossier d'un autre utilisateur est en
 * lecture seule.
 */
const DOSSIER_RESERVATIONS = () => join(tmpdir(), `doctest-totp-${process.getuid?.() ?? 'local'}`);

/**
 * Réserve la fenêtre `fenetre` pour ce secret. Vrai si personne ne l'a encore prise. La création exclusive
 * du fichier (`wx`) est atomique : de deux processus, un seul gagne. Le nom porte une empreinte du secret,
 * jamais le secret.
 */
function reserverFenetre(secret: string, fenetre: number): boolean {
  const dossier = DOSSIER_RESERVATIONS();
  const cle = createHash('sha256').update(secret).digest('hex').slice(0, 16);
  mkdirSync(dossier, { recursive: true });
  try {
    closeSync(openSync(join(dossier, `${cle}-${fenetre}`), 'wx'));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'EEXIST') return false;
    throw e;
  }
  // Rangement des anciennes réservations de ce secret : un échec ici ne doit pas perdre la fenêtre réservée.
  try {
    for (const nom of readdirSync(dossier)) {
      const [c, f] = nom.split('-');
      if (c === cle && Number(f) < fenetre - 2) unlinkSync(join(dossier, nom));
    }
  } catch {
    // Déjà rangé par un autre processus, ou dossier illisible : la réservation reste valable.
  }
  return true;
}

/**
 * Code frais : jamais celui d'une fenêtre déjà utilisée avec ce secret sur cette machine, et jamais un code
 * qui expire dans moins de `margeSecondes`. On attend la fenêtre suivante par `expect.poll` (pas de délai
 * fixe). Chaque connexion simultanée au même compte prend une fenêtre de plus : au-delà de 3 ou 4
 * connexions simultanées au même compte, l'attente dépasse 2 minutes et la connexion échoue avec un message
 * clair. Se connecter une fois par rôle (projet `setup`) et relire la session ensuite.
 */
export async function codeTotpFrais(secret: string, margeSecondes = 5, options: OptionsTotp = {}): Promise<string> {
  base32(secret);
  const pas = options.pas ?? 30;
  let reservee: number | undefined;
  const reserver = () => {
    const maintenant = Date.now();
    if (secondesRestantes(maintenant, pas) < margeSecondes) return false;
    const fenetre = Math.floor(maintenant / 1000 / pas);
    if (!reserverFenetre(secret, fenetre)) return false;
    reservee = fenetre;
    return true;
  };
  await expect
    .poll(reserver, {
      message: 'Aucune fenêtre TOTP libre : trop de connexions simultanées au même compte de test.',
      intervals: [250],
      timeout: (4 * pas + 5) * 1000,
    })
    .toBe(true);
  return codeTotp(secret, (reservee as number) * pas * 1000, options);
}

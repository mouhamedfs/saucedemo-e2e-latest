import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv from 'ajv/dist/2020';
import { DOMAINES, type Domaines } from '../data/types';

/**
 * Jeux de données de la suite : un JSON par domaine dans `data/`, vérifié par son schéma
 * (`data/schemas/<domaine>.schema.json`) au chargement. Son type vient du même schéma (`npm run types`).
 *
 * - Aucune donnée en dur dans une spec, une page objet ou une fixture : elles passent par ici.
 * - Surcharge par environnement : `data/env/<TEST_ENV>/<domaine>.json` remplace les clés qu'il donne.
 * - Les données rendues ne se modifient pas : tous les tests d'un worker reçoivent les mêmes. Pour trier, on copie
 *   (`[...data.catalogue.produits].sort()`).
 * - Jamais de secret dans un JSON : les mots de passe restent dans les variables d'environnement.
 */
const RACINE = join(__dirname, '..', 'data');
const ajv = new Ajv({ allErrors: true, strict: false });
const cache = new Map<string, unknown>();

/** Un jeu de données et tout ce qu'il contient, en lecture seule. */
export type LectureSeule<T> = T extends readonly (infer U)[] ? readonly LectureSeule<U>[] : T extends object ? { readonly [K in keyof T]: LectureSeule<T[K]> } : T;
export type Domaine = keyof Domaines;
/** Tous les jeux de données : ce que reçoit un test par la fixture `data` (fixtures/data.ts). */
export type Donnees = { readonly [D in Domaine]: LectureSeule<Domaines[D]> };

function lireJson(chemin: string): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(chemin, 'utf8')) as Record<string, unknown>;
  } catch (e) {
    throw new Error(`Jeu de données illisible : ${chemin} (${(e as Error).message})`);
  }
}

/** Fusion profonde : la surcharge d'environnement remplace seulement les clés qu'elle donne. */
function fusionner(base: Record<string, unknown>, surcharge: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [cle, valeur] of Object.entries(surcharge)) {
    const avant = out[cle];
    out[cle] =
      valeur && typeof valeur === 'object' && !Array.isArray(valeur) && avant && typeof avant === 'object' && !Array.isArray(avant)
        ? fusionner(avant as Record<string, unknown>, valeur as Record<string, unknown>)
        : valeur;
  }
  return out;
}

function figer(valeur: unknown): void {
  if (!valeur || typeof valeur !== 'object') return;
  Object.values(valeur).forEach(figer);
  Object.freeze(valeur);
}

/** Charge `data/<domaine>.json` (+ surcharge d'environnement), vérifié par son schéma. */
export function chargerData<D extends Domaine>(domaine: D): Donnees[D] {
  const env = process.env.TEST_ENV ?? '';
  const cle = `${env}:${domaine}`;
  if (cache.has(cle)) return cache.get(cle) as Donnees[D];

  const fichier = join(RACINE, `${domaine}.json`);
  if (!existsSync(fichier)) throw new Error(`Jeu de données absent : data/${domaine}.json`);
  let donnees = lireJson(fichier);
  const surcharge = env ? join(RACINE, 'env', env, `${domaine}.json`) : '';
  if (surcharge && existsSync(surcharge)) donnees = fusionner(donnees, lireJson(surcharge));

  const schema = join(RACINE, 'schemas', `${domaine}.schema.json`);
  if (!existsSync(schema)) throw new Error(`Schéma absent : data/schemas/${domaine}.schema.json`);
  if (!ajv.validate(lireJson(schema), donnees)) {
    throw new Error(`data/${domaine}.json ne respecte pas son schéma : ${ajv.errorsText(ajv.errors)}`);
  }
  figer(donnees);
  cache.set(cle, donnees);
  return donnees as Donnees[D];
}

/** Tous les jeux de données de `data/`, chacun vérifié par son schéma. */
export function chargerTout(): Donnees {
  return Object.fromEntries(DOMAINES.map((d) => [d, chargerData(d)])) as Donnees;
}

/** Valeur unique et lisible à partir d'un préfixe du jeu de données (sans tiret). */
export function unique(prefixe: string): string {
  return `${prefixe}${Date.now()}${Math.floor(Math.random() * 1e6)}`;
}

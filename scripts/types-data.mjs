/**
 * Types des jeux de données, générés depuis `data/schemas/` : le schéma est la seule source, aucun type de donnée ne
 * s'écrit à la main.
 *
 *   npm run types       écrit data/types/ (à lancer après un changement de schéma, puis à commiter)
 *   npm run typecheck   vérifie que data/types/ est à jour, puis les types de toute la suite (la CI le lance)
 *
 * Un objet du schéma qui porte un `title` (« Produit ») devient un type à ce nom, exporté par `data/types/<domaine>`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCHEMA = '.schema.json';
/** Dossiers de `data/` qui ne sont pas des jeux de données : schémas, types générés, surcharges d'environnement. */
const A_PART = new Set(['schemas', 'types', 'env']);

function lister(dossier, suffixe, ignorer = new Set()) {
  if (!existsSync(dossier)) return [];
  return readdirSync(dossier, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith(suffixe))
    .map((e) => relative(dossier, join(e.parentPath ?? e.path, e.name)).split(sep).join('/'))
    .filter((rel) => !ignorer.has(rel.split('/')[0]))
    .map((rel) => rel.slice(0, -suffixe.length))
    .sort();
}

/** Les domaines de `data/` : chaque JSON a son schéma, et chaque schéma son JSON. */
export function lireDomaines(data) {
  const jeux = lister(data, '.json', A_PART);
  const schemas = lister(join(data, 'schemas'), SCHEMA);
  const ecarts = [
    ...jeux.filter((d) => !schemas.includes(d)).map((d) => `data/${d}.json : jeu de données sans schéma (data/schemas/${d}${SCHEMA})`),
    ...schemas.filter((d) => !jeux.includes(d)).map((d) => `data/schemas/${d}${SCHEMA} : schéma sans jeu de données (data/${d}.json)`),
  ];
  if (ecarts.length) throw new Error(ecarts.join('\n'));
  return schemas;
}

const nomDuType = (domaine) => domaine.split(/[^A-Za-z0-9]+/).filter(Boolean).map((m) => m[0].toUpperCase() + m.slice(1)).join('');
const nomDuFichier = (domaine) => domaine.replaceAll('/', '-');
const cle = (domaine) => (/^[A-Za-z_]\w*$/.test(domaine) ? domaine : `'${domaine}'`);

function index(domaines) {
  const imports = domaines.map((d) => `import type { ${nomDuType(d)} } from './${nomDuFichier(d)}';\n`).join('');
  return `// Généré par \`npm run types\` depuis data/schemas/ : ne pas modifier à la main.
${imports}
/** Chaque jeu de données (\`data/<domaine>.json\`) et son type. */
export interface Domaines {${domaines.length ? `\n${domaines.map((d) => `  ${cle(d)}: ${nomDuType(d)};`).join('\n')}\n` : ''}}

export const DOMAINES = [${domaines.map((d) => `'${d}'`).join(', ')}] as const;
`;
}

/** Contenu attendu de `data/types/`. `compiler(schema, nom)` rend le TypeScript d'un schéma. */
export async function fichiersTypes(data, compiler) {
  const domaines = lireDomaines(data);
  const fichiers = {};
  // `Domaines` est l'interface de l'index.
  const types = new Set(['Domaines']);
  for (const d of domaines) {
    const { title: _titre, $id: _id, ...schema } = JSON.parse(readFileSync(join(data, 'schemas', `${d}${SCHEMA}`), 'utf8'));
    const nom = `${nomDuFichier(d)}.ts`;
    const type = nomDuType(d);
    if (!/^[A-Za-z]/.test(type) || /['\\]/.test(d)) throw new Error(`data/${d}.json : ce nom ne peut pas donner un type, renomme le domaine (une lettre d'abord, sans apostrophe)`);
    if (nom in fichiers || types.has(type) || nom === 'index.ts') throw new Error(`data/${d}.json : son type (${type}, ${nom}) est déjà pris, renomme le domaine`);
    types.add(type);
    fichiers[nom] = await compiler(schema, type);
  }
  fichiers['index.ts'] = index(domaines);
  return fichiers;
}

/** Ce qui sépare `data/types/` de ce que les schémas donnent aujourd'hui. */
export function ecartsTypes(data, attendus) {
  const dossier = join(data, 'types');
  const presents = lister(dossier, '.ts').map((n) => `${n}.ts`);
  // Une copie de travail Windows peut avoir des fins de ligne CRLF : ce n'est pas un écart.
  const lu = (nom) => readFileSync(join(dossier, nom), 'utf8').replaceAll('\r\n', '\n');
  return [...new Set([...presents, ...Object.keys(attendus)])].sort().flatMap((nom) => {
    if (!(nom in attendus)) return [`data/types/${nom} : en trop`];
    if (!presents.includes(nom)) return [`data/types/${nom} : absent`];
    return lu(nom) === attendus[nom] ? [] : [`data/types/${nom} : périmé`];
  });
}

async function compilateur() {
  const { compile } = await import('json-schema-to-typescript');
  return (schema, nom) =>
    compile(schema, nom, {
      cwd: fileURLToPath(new URL('../data/schemas/', import.meta.url)),
      bannerComment: '// Généré par `npm run types` depuis data/schemas/ : ne pas modifier à la main.',
      additionalProperties: false,
      // Une liste reste une liste (`T[]`), même si le schéma en fixe la taille.
      ignoreMinAndMaxItems: true,
      style: { singleQuote: true },
    });
}

async function principal() {
  const data = fileURLToPath(new URL('../data', import.meta.url));
  const attendus = await fichiersTypes(data, await compilateur());
  if (process.argv.includes('--verifier')) {
    const ecarts = ecartsTypes(data, attendus);
    if (!ecarts.length) return;
    console.error(`Types des jeux de données à refaire (\`npm run types\`, puis commiter) :\n${ecarts.map((e) => `- ${e}`).join('\n')}`);
    process.exitCode = 1;
    return;
  }
  const dossier = join(data, 'types');
  rmSync(dossier, { recursive: true, force: true });
  mkdirSync(dossier, { recursive: true });
  for (const [nom, contenu] of Object.entries(attendus)) writeFileSync(join(dossier, nom), contenu);
  console.log(`data/types/ : ${Object.keys(attendus).length - 1} domaine(s)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  await principal().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2] ?? 'src/ui/locales';

/** Une liste (les synonymes d'un ingrédient) est propre à sa langue : elle n'est pas comparée. */
const keysOf = (value, path = []) => {
  if (Array.isArray(value) || value === '') return [];
  if (typeof value !== 'object' || value === null) return [path.join('.')];
  return Object.entries(value).flatMap(([key, child]) => keysOf(child, [...path, key]));
};

/** `fr.json` ou `ingredients.fr.json` : la langue, précédée du sujet s'il y en a un. */
const files = readdirSync(folder).flatMap((name) => {
  const [, topic = '', language] = /^(.+\.)?([^.]+)\.json$/.exec(name) ?? [];
  if (!language) return [];
  return [{ topic, language, keys: new Set(keysOf(JSON.parse(readFileSync(join(folder, name), 'utf8')))) }];
});

const languages = [...new Set(files.map(({ language }) => language))];
const topics = [...new Set(files.map(({ topic }) => topic))];

const missing = topics.flatMap((topic) => {
  const sameTopic = files.filter((file) => file.topic === topic);
  const expected = [...new Set(sameTopic.flatMap(({ keys }) => [...keys]))];
  return languages.flatMap((language) => {
    const keys = sameTopic.find((file) => file.language === language)?.keys;
    return expected.filter((key) => !keys?.has(key)).map((key) => `  ${topic}${language}.json : ${key}`);
  });
});

if (files.length === 0) {
  console.error(`Aucun fichier de langue dans ${folder}.`);
  process.exitCode = 1;
} else if (missing.length > 0) {
  console.error(`Clés manquantes dans les fichiers de langue :\n${missing.join('\n')}`);
  process.exitCode = 1;
}

type Messages = { [key: string]: string | Messages };

type Params = Record<string, string | number>;

type BaseKey<Key extends string> = Key extends `${infer Base}_${'one' | 'other'}` ? Base : Key;

export type MessageKey<Tree> = {
  [Key in keyof Tree & string]: Tree[Key] extends string ? BaseKey<Key> : `${Key}.${MessageKey<Tree[Key]>}`;
}[keyof Tree & string];

const flatten = (messages: Messages, prefix = ''): [string, string][] =>
  Object.entries(messages).flatMap(([key, message]): [string, string][] =>
    typeof message === 'string' ? [[prefix + key, message]] : flatten(message, `${prefix}${key}.`),
  );

export const createTranslator = <Tree extends Messages>(language: string, messages: Tree) => {
  const texts = new Map(flatten(messages));
  const plurals = new Intl.PluralRules(language);

  const textOf = (key: string, count: string | number | undefined): string | undefined =>
    typeof count === 'number'
      ? (texts.get(`${key}_${plurals.select(count)}`) ?? texts.get(`${key}_other`) ?? texts.get(key))
      : texts.get(key);

  return (key: MessageKey<Tree>, params: Params = {}): string =>
    (textOf(key, params.count) ?? key).replace(/\{\{(\w+)\}\}/g, (placeholder, name: string) =>
      String(params[name] ?? placeholder),
    );
};

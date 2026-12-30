import type { IngredientCatalogueInterface } from '../ingredients/interface';
import type { IngredientWriting } from '../langue/interface';
import { slug, squeeze } from '../shared/text';
import type { IngredientReaderInterface } from './interface';
import type { Ingredient, NamedIngredient, Quantity } from './model';

const GLYPHS: Record<string, string> = {
  '½': '1/2',
  '¼': '1/4',
  '¾': '3/4',
  '⅓': '1/3',
  '⅔': '2/3',
  '⅛': '1/8',
};

const NUMBER = String.raw`(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)`;

export class IngredientReader implements IngredientReaderInterface {
  readonly #catalogue: IngredientCatalogueInterface;
  readonly #writing: IngredientWriting;
  readonly #leading: RegExp;
  readonly #trailing: RegExp;

  constructor(catalogue: IngredientCatalogueInterface, writing: IngredientWriting) {
    const range = String.raw`\s*(?:-|–|${writing.range})\s*`;
    this.#catalogue = catalogue;
    this.#writing = writing;
    this.#leading = new RegExp(String.raw`^(${NUMBER})(?:${range}(${NUMBER}))?\s*`);
    this.#trailing = new RegExp(
      String.raw`^(.+?)[\s:,]+(${NUMBER}(?:${range}${NUMBER})?)\s*([^\d(]*?)(\s*\([^()]*\))?$`,
    );
  }

  read(text: string): Ingredient | null {
    const clean = this.#amountFirst(
      squeeze(this.#withoutGlyphs(text))
        .replace(/^[-•]\s*/, '')
        .replace(this.#writing.one, '1 '),
    );
    if (!clean) {
      return null;
    }
    const amount = this.#leading.exec(clean);
    const { unit, rest } = amount
      ? this.#takeUnit(clean.slice(amount[0].length))
      : { unit: null, rest: clean };
    return { ...this.#named(rest.replace(this.#writing.link, ''), clean), ...this.#quantity(amount), unit };
  }

  readQuantity(text: string): Quantity | null {
    const clean = squeeze(`${this.#withoutGlyphs(text)} `.replace(this.#writing.one, '1 '));
    const amount = this.#leading.exec(clean);
    return amount?.[0] === clean ? this.#quantity(amount) : null;
  }

  readName(text: string): NamedIngredient | null {
    const clean = squeeze(text);
    return clean ? this.#named(clean.replace(this.#writing.link, ''), clean) : null;
  }

  write({ quantity, quantityMax, unit, name, note }: Ingredient): string {
    return [this.writeQuantity({ quantity, quantityMax }), unit ?? '', name, note ? `(${note})` : '']
      .filter(Boolean)
      .join(' ');
  }

  writeQuantity({ quantity, quantityMax }: Quantity): string {
    if (quantity === null) {
      return '';
    }
    const upTo = quantityMax === null ? '' : ` ${this.#writing.range} ${this.#numberText(quantityMax)}`;
    return this.#numberText(quantity) + upTo;
  }

  #quantity(amount: RegExpExecArray | null): Quantity {
    return {
      quantity: amount?.[1] ? this.#toNumber(amount[1]) : null,
      quantityMax: amount?.[2] ? this.#toNumber(amount[2]) : null,
    };
  }

  #named(text: string, fallback: string): NamedIngredient {
    const note = /\s*\(([^()]*)\)$/.exec(text);
    const name = (note ? text.slice(0, note.index) : text).trim() || fallback;
    return { ingredientId: this.#catalogue.find(name)?.id ?? slug(name), name, note: note?.[1] ?? null };
  }

  /** « polenta 110 g » devient « 110 g polenta » ; un numéro qui fait partie du nom reste en place. */
  #amountFirst(text: string): string {
    const [, name = '', amount, unitText = '', note = ''] = this.#trailing.exec(text) ?? [];
    if (!amount || this.#leading.test(text) || this.#catalogue.find(text)) {
      return text;
    }
    const { unit, rest } = this.#takeUnit(unitText);
    const isAmount = unitText ? unit !== null && rest === '' : this.#catalogue.find(name) !== null;
    return isAmount ? squeeze(`${amount} ${unitText} ${name}${note}`) : text;
  }

  #takeUnit(text: string): { unit: string | null; rest: string } {
    for (const [pattern, unit] of this.#writing.units) {
      const match = pattern.exec(text)?.[0];
      const after = match === undefined ? '' : text.slice(match.length);
      if (match !== undefined && /^\.?(?:\s|$)/.test(after)) {
        return { unit, rest: after.replace(/^\./, '').trim() };
      }
    }
    return { unit: null, rest: text };
  }

  #withoutGlyphs(text: string): string {
    return text.replace(/(\d)?\s?([½¼¾⅓⅔⅛])/g, (_, whole: string | undefined, glyph: string) =>
      [whole, GLYPHS[glyph]].filter(Boolean).join(' '),
    );
  }

  #toNumber(text: string): number {
    return text
      .replace(',', '.')
      .split(/\s+/)
      .reduce((total, part) => {
        const [top, bottom] = part.split('/').map(Number);
        return total + (bottom ? (top ?? 0) / bottom : (top ?? 0));
      }, 0);
  }

  #numberText(value: number): string {
    const eighths = value * 8;
    const whole = Math.floor(value);
    const rest = Math.round((value - whole) * 8);
    if (Number.isInteger(value) || !Number.isInteger(eighths) || value > 10) {
      return String(value).replace('.', this.#writing.decimalMark);
    }
    const divisor = rest % 4 === 0 ? 4 : rest % 2 === 0 ? 2 : 1;
    const fraction = `${rest / divisor}/${8 / divisor}`;
    return whole ? `${whole} ${fraction}` : fraction;
  }
}

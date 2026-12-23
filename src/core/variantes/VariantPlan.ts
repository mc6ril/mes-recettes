import { RecipeHistory } from '../historique/RecipeHistory';
import type { Recipe } from '../recettes/model';
import type { ImportPlan } from '../recettes/planImport';
import type { VariantFile, VariantPlanInterface } from './interface';
import { VariantProposal } from './VariantProposal';

export class VariantPlan implements VariantPlanInterface {
  readonly #file: VariantFile;
  readonly #known: Recipe[];
  readonly #at: string;

  constructor(file: VariantFile, known: Recipe[], at: string) {
    this.#file = file;
    this.#known = known;
    this.#at = at;
  }

  get plan(): ImportPlan {
    const { proposals, author } = this.#file;
    const knownById = new Map(this.#known.map((recipe) => [recipe.id, recipe]));
    const updated = proposals.flatMap((content) => {
      const current = knownById.get(content.id);
      const next = current && new VariantProposal(content).appliedTo(current);
      return next ? [new RecipeHistory(current, next).signed({ at: this.#at, by: author })] : [];
    });
    return { added: [], updated, skipped: proposals.length - updated.length };
  }
}

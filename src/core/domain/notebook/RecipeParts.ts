import type { Recipe } from '@/core/domain/recipe/model';
import type { Notebook, RecipeContent, RecipePartsInterface } from './interface';

export class RecipeParts implements RecipePartsInterface {
  readonly content: RecipeContent;
  readonly notebook: Notebook;

  constructor({ notes, healthNotes, suggestions, freeNote, lastCooked, cookedOn, ...content }: Recipe) {
    this.content = content;
    this.notebook = { notes, healthNotes, suggestions, freeNote, lastCooked, cookedOn };
  }
}

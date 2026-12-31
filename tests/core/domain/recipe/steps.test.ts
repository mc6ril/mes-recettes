import { stepDurations } from '@/core/domain/recipe/steps';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

describe('stepDurations', () => {
  it.each([
    ['Enfournez pour 10 min. à 180°.', [10]],
    ['Laissez cuire 10 à 15 min puis 1h au frais.', [10, 60]],
    ['Attendez 1 h 30.', [90]],
    ['Coupez en 2.', []],
    ['Laissez reposer 30 minutes, puis encore 30 min.', [30]],
  ])('%s', (step, minutes) => {
    expect(stepDurations(step, kitchenLanguage.duration)).toEqual(minutes);
  });
});

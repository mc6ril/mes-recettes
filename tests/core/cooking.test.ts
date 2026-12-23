import { stepDurations } from '@/core/recettes/cooking';
import { clockLabel } from '@/core/shared/time';

describe('stepDurations', () => {
  it.each([
    ['Enfournez pour 10 min. à 180°.', [10]],
    ['Laissez cuire 10 à 15 min puis 1h au frais.', [10, 60]],
    ['Attendez 1 h 30.', [90]],
    ['Coupez en 2.', []],
    ['Laissez reposer 30 minutes, puis encore 30 min.', [30]],
  ])('%s', (step, minutes) => {
    expect(stepDurations(step)).toEqual(minutes);
  });
});

it('affiche un décompte', () => {
  expect(clockLabel(605)).toBe('10:05');
  expect(clockLabel(3725)).toBe('1:02:05');
  expect(clockLabel(-3)).toBe('0:00');
});

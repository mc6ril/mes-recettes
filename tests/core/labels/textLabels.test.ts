import { capitalize } from '@/ui/labels/text';

it('met une majuscule au début, sans toucher au reste', () => {
  expect(capitalize('œufs de Bresse')).toBe('Œufs de Bresse');
  expect(capitalize('')).toBe('');
});

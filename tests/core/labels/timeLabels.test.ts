import { clockLabel } from '@/ui/labels/time';

it('écrit un décompte, avec les heures seulement s’il y en a', () => {
  expect(clockLabel(605)).toBe('10:05');
  expect(clockLabel(3725)).toBe('1:02:05');
  expect(clockLabel(-3)).toBe('0:00');
});

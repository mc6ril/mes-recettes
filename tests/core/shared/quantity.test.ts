import { scale } from '@/core/shared/quantity';

describe('scale', () => {
  it('suit la proportion et laisse vide une quantité libre', () => {
    expect(scale(150, 4, 6)).toBe(100);
    expect(scale(null, 4, 6)).toBeNull();
  });

  it('prend une portion quand la fiche n’en indique pas', () => {
    expect(scale(150, 2, null)).toBe(300);
  });
});

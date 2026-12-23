import { formatAmount, formatQuantity, formatRange, scale } from '@/core/shared/quantity';

describe('formatQuantity', () => {
  it.each([
    [0.5, '½'],
    [0.25, '¼'],
    [1.5, '1 ½'],
    [0.125, '⅛'],
    [1 / 3, '⅓'],
    [3, '3'],
    [2.4, '2,4'],
    [7.5, '7 ½'],
  ])('écrit %s « %s »', (value, expected) => {
    expect(formatQuantity(value)).toBe(expected);
  });
});

describe('formatAmount', () => {
  it('arrondit les poids et les volumes sans fraction', () => {
    expect(formatAmount(133.33, 'g')).toBe('133 g');
    expect(formatAmount(12.5, 'cl')).toBe('12,5 cl');
  });

  it('passe au kilo et au litre', () => {
    expect(formatAmount(1400, 'g')).toBe('1,4 kg');
    expect(formatAmount(150, 'cl')).toBe('1,5 l');
  });

  it('accorde les unités qui se comptent, pas les abréviations', () => {
    expect(formatAmount(3, 'gousse')).toBe('3 gousses');
    expect(formatAmount(0.5, 'botte')).toBe('½ botte');
    expect(formatAmount(2, 'cs')).toBe('2 c. à s.');
  });

  it('n’écrit que le nombre sans unité', () => {
    expect(formatAmount(4, null)).toBe('4');
  });
});

describe('formatRange', () => {
  it('garde la fourchette d’une fiche', () => {
    expect(formatRange(2, 3, 'tranche')).toBe('2 à 3 tranches');
    expect(formatRange(null, null, 'g')).toBe('');
  });
});

describe('scale', () => {
  it('suit la proportion et laisse vide une quantité libre', () => {
    expect(scale(150, 4, 6)).toBe(100);
    expect(scale(null, 4, 6)).toBeNull();
  });

  it('prend une portion quand la fiche n’en indique pas', () => {
    expect(scale(150, 2, null)).toBe(300);
  });
});

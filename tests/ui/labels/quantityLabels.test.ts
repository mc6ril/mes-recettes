import { UNITS } from '@/core/domain/ingredients/units';
import { amountLabel, amountsLabel, numberLabel, rangeLabel, unitOptions } from '@/ui/labels/quantity';

describe('numberLabel', () => {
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
    expect(numberLabel(value)).toBe(expected);
  });
});

describe('amountLabel', () => {
  it('arrondit les poids et les volumes sans fraction', () => {
    expect(amountLabel({ quantity: 133.33, unit: 'g' })).toBe('133 g');
    expect(amountLabel({ quantity: 12.5, unit: 'cl' })).toBe('12,5 cl');
  });

  it('passe au kilo et au litre', () => {
    expect(amountLabel({ quantity: 1400, unit: 'g' })).toBe('1,4 kg');
    expect(amountLabel({ quantity: 150, unit: 'cl' })).toBe('1,5 l');
  });

  it('accorde les unités qui se comptent, pas les abréviations', () => {
    expect(amountLabel({ quantity: 3, unit: 'gousse' })).toBe('3 gousses');
    expect(amountLabel({ quantity: 1.5, unit: 'gousse' })).toBe('1 ½ gousse');
    expect(amountLabel({ quantity: 0.5, unit: 'botte' })).toBe('½ botte');
    expect(amountLabel({ quantity: 2, unit: 'cs' })).toBe('2 c. à s.');
  });

  it('n’écrit que le nombre sans unité', () => {
    expect(amountLabel({ quantity: 4, unit: null })).toBe('4');
  });

  it('écrit telle quelle une unité importée que l’app ne connaît pas', () => {
    expect(amountLabel({ quantity: 1, unit: 'épi' })).toBe('1 épi');
    expect(amountLabel({ quantity: 2, unit: 'épi' })).toBe('2 épis');
  });
});

it('réunit des quantités qui ne s’additionnent pas', () => {
  expect(
    amountsLabel([
      { quantity: 350, unit: 'g' },
      { quantity: 1, unit: 'sachet' },
    ]),
  ).toBe('350 g + 1 sachet');
  expect(amountsLabel([])).toBe('');
});

it('garde la fourchette d’une fiche, et rien pour une quantité libre', () => {
  expect(rangeLabel(2, 3, 'tranche')).toBe('2 à 3 tranches');
  expect(rangeLabel(2, null, 'tranche')).toBe('2 tranches');
  expect(rangeLabel(null, null, 'g')).toBe('');
});

describe('unitOptions', () => {
  it('propose « sans unité », puis toutes les unités par leur nom', () => {
    const options = unitOptions([null]);
    expect(options[0]).toEqual({ value: '', label: 'sans unité' });
    expect(options.slice(1).map(({ value }) => value)).toEqual([...UNITS]);
    expect(options).toContainEqual({ value: 'cs', label: 'c. à s.' });
  });

  it('ajoute une seule fois l’unité importée que l’app ne connaît pas', () => {
    expect(unitOptions(['épi', 'épi', 'g']).slice(UNITS.length + 1)).toEqual([
      { value: 'épi', label: 'épi' },
    ]);
  });
});

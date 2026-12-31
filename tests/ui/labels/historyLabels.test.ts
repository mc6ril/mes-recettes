import { ingredient } from '@tests/support/fixtures';
import { changeLabel, lastEditLabel } from '@/ui/labels/history';

it('écrit une quantité modifiée, même absente au départ', () => {
  expect(changeLabel({ kind: 'changed', from: ingredient(), to: ingredient({ quantity: 60 }) })).toBe(
    'farine : 100 g → 60 g',
  );
  expect(
    changeLabel({ kind: 'changed', from: ingredient({ quantity: null, unit: null }), to: ingredient() }),
  ).toBe('farine : sans quantité → 100 g');
});

it('signe la dernière modification', () => {
  expect(lastEditLabel({ at: '2026-12-23T12:00:00.000Z', by: 'Claude AI', changes: [] })).toBe(
    'Dernière modification par Claude AI, le 23 décembre 2026',
  );
});

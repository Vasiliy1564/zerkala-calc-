const { test } = require('node:test');
const assert = require('node:assert/strict');
const { discountedQuote } = require('../app-kalk/js/owner-discount.js');

test('discount changes the final quote and copied amount', () => {
  const quote = 'Зеркало 160 × 60 см.\nИтого по позиции: 8 390 ₽.\n\nИтоговая стоимость: 8 390 ₽.';
  const text = discountedQuote(quote, 15);
  assert.match(text, /Итого по позиции: 8 390 ₽/);
  assert.match(text, /Стоимость до скидки: 8\s390 ₽/);
  assert.match(text, /Скидка 15%: −1\s259 ₽/);
  assert.match(text, /Итоговая стоимость: 7\s131 ₽/);
  assert.equal(discountedQuote(quote, 0), quote);
});

test('pending delivery wording and 100% discount remain valid', () => {
  assert.match(discountedQuote('Предварительная стоимость: 4 852 ₽.', 100), /Предварительная стоимость: 0 ₽/);
});

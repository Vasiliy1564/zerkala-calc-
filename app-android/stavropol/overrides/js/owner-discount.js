/* Owner-only discount for the app quote. Public calculator prices stay unchanged. */
(function (root) {
  'use strict';
  function discountedQuote(text, percent) {
    var rate = Number(percent);
    if (!text || !Number.isFinite(rate) || rate <= 0 || rate > 100) return text;
    var simple = /(^|\n)(Итого|Предварительный итог|Зеркало [^\n]+) — ([\d\s\u00a0\u202f]+) ₽(?=\n|$)/g;
    var simpleMatch, lastSimple;
    while ((simpleMatch = simple.exec(text))) lastSimple = simpleMatch;
    if (lastSimple) {
      var simpleBefore = Number(lastSimple[3].replace(/\D/g, ''));
      var simpleAfter = simpleBefore - Math.round(simpleBefore * rate / 100);
      var simpleLine = lastSimple[1] + lastSimple[2] + ' — ' + simpleAfter.toLocaleString('ru-RU') + ' ₽';
      return text.slice(0, lastSimple.index) + simpleLine + text.slice(lastSimple.index + lastSimple[0].length);
    }
    var pattern = /(^|\n)(Итоговая стоимость|Предварительная стоимость|Итого без несогласованного подъёма): ([\d\s\u00a0\u202f]+) ₽\./g;
    var match, last;
    while ((match = pattern.exec(text))) last = match;
    if (!last) return text;
    var before = Number(last[3].replace(/\D/g, ''));
    var saved = Math.round(before * rate / 100);
    var money = function (n) { return n.toLocaleString('ru-RU') + ' ₽'; };
    var replacement = last[1] + 'Стоимость до скидки: ' + money(before) + '.\n' +
      'Скидка ' + rate + '%: −' + money(saved) + '.\n' +
      last[2] + ': ' + money(before - saved) + '.';
    var total = before - saved;
    var updated = text.slice(0, last.index) + replacement + text.slice(last.index + last[0].length);
    var prepayment = Math.round(total * 0.7);
    return updated.replace(/Предоплата 70%: [^\n]+\.\nОстаток 30%: [^\n]+\./,
      'Предоплата 70%: ' + money(prepayment) + '.\nОстаток 30%: ' + money(total - prepayment) + '.');
  }
  if (typeof module === 'object' && module.exports) module.exports = { discountedQuote: discountedQuote };
  if (!root.document) return;
  var d = root.document, section = d.getElementById('mirror-order');
  if (!section || !root.getMirrorSelectionText || !root.copyMirrorQuote) return;
  var originalSelection = root.getMirrorSelectionText;
  var originalOrder = root.getMirrorOrderText;
  var originalSelectionCopy = root.getMirrorSelectionCopyText;
  var originalOrderCopy = root.getMirrorOrderCopyText;
  var panel = d.createElement('section');
  panel.id = 'owner-discount';
  panel.setAttribute('aria-label', 'Скидка на расчёт');
  panel.innerHTML = '<label for="owner-discount-rate">Скидка на расчёт, %</label>' +
    '<select id="owner-discount-rate" aria-label="Выбрать скидку в процентах">' +
    '<option value="0">Без скидки</option><option value="5">5%</option><option value="10">10%</option>' +
    '<option value="15">15%</option><option value="20">20%</option><option value="25">25%</option>' +
    '<option value="30">30%</option><option value="custom">Другая скидка</option></select>' +
    '<input id="owner-discount-custom" type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="От 0 до 100%" aria-label="Скидка в процентах" hidden>' +
    '<p id="owner-discount-total" role="status">Сначала рассчитайте зеркало.</p>' +
    '<button id="owner-discount-copy" type="button">Скопировать расчёт со скидкой</button>' +
    '<p id="owner-discount-copy-status" role="status"></p>';
  section.after(panel);
  var style = d.createElement('style');
  style.textContent = '#owner-discount{max-width:760px;margin:20px auto 30px;padding:18px;border:1px solid #c9a876;border-radius:14px;background:#2a231c;color:#f5eee4}' +
    '#owner-discount label{display:block;font-weight:650;margin-bottom:9px}' +
    '#owner-discount select,#owner-discount input{display:block;width:100%;min-height:44px;margin:7px 0;padding:9px 12px;border:1px solid #ac9b7f;border-radius:8px;background:#fff;color:#211b16;font:inherit;box-sizing:border-box}' +
    '#owner-discount input[hidden]{display:none}' +
    '#owner-discount button{width:100%;min-height:48px;border:0;border-radius:9px;background:#c9a876;color:#211b16;font:600 15px system-ui;cursor:pointer}' +
    '#owner-discount p{margin:12px 0;line-height:1.5}';
  d.head.appendChild(style);
  var select = d.getElementById('owner-discount-rate');
  var custom = d.getElementById('owner-discount-custom');
  var total = d.getElementById('owner-discount-total');
  function rate() {
    var value = select.value === 'custom' ? custom.value : select.value;
    if (value === '') return 0;
    return Math.max(0, Math.min(100, Math.floor(Number(value) || 0)));
  }
  function render() {
    var quote = originalSelection();
    var before = /(?:Итоговая стоимость|Предварительная стоимость|Итого без несогласованного подъёма): ([\d\s\u00a0\u202f]+) ₽\./.exec(quote);
    if (!before) { total.textContent = 'Сначала рассчитайте зеркало.'; return; }
    var base = Number(before[1].replace(/\D/g, ''));
    var amount = base - Math.round(base * rate() / 100);
    total.textContent = 'Цена до скидки: ' + base.toLocaleString('ru-RU') + ' ₽. Итог: ' + amount.toLocaleString('ru-RU') + ' ₽.';
  }
  select.addEventListener('change', function () { custom.hidden = select.value !== 'custom'; render(); });
  custom.addEventListener('input', render);
  root.getMirrorSelectionText = function () { return discountedQuote(originalSelection(), rate()); };
  if (originalOrder) root.getMirrorOrderText = function () { return discountedQuote(originalOrder(), rate()); };
  if (originalSelectionCopy) root.getMirrorSelectionCopyText = function () { return discountedQuote(originalSelectionCopy(), rate()); };
  if (originalOrderCopy) root.getMirrorOrderCopyText = function () { return discountedQuote(originalOrderCopy(), rate()); };
  var prior = root.onPersonalCalculation;
  root.onPersonalCalculation = function (data) {
    if (prior) prior(data);
    root.requestAnimationFrame(render);
  };
  d.getElementById('order-quantity').addEventListener('change', render);
  d.getElementById('owner-discount-copy').addEventListener('click', function () {
    var form = d.getElementById('quote-form');
    if (form.reportValidity && !form.reportValidity()) return;
    root.calculateMirrorInPlace();
    root.copyMirrorQuote(root.getMirrorSelectionCopyText ? root.getMirrorSelectionCopyText() : root.getMirrorSelectionText(), d.getElementById('owner-discount-copy-status'));
  });
  render();
})(typeof window === 'object' ? window : globalThis);

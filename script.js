(() => {
  'use strict';

  const out = document.getElementById('out');
  const exprEl = document.getElementById('expr');
  const opKeys = document.querySelectorAll('.op');

  let cur = '0';       // hozirgi kiritilayotgan son (matn)
  let prev = null;     // oldingi son
  let op = null;       // tanlangan amal
  let fresh = false;   // keyingi raqam ekranni almashtiradimi
  let error = false;
  let last = '';       // oxirgi bajarilgan amal matni

  const calc = (a, o, b) => {
    switch (o) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? NaN : a / b;
      default:  return NaN;
    }
  };

  // Sonni qisqa matnga aylantiradi; noto'g'ri natija bo'lsa null qaytaradi
  const clean = n => {
    if (typeof n !== 'number' || !isFinite(n)) return null;
    let s = parseFloat(n.toPrecision(10)).toString();
    if (s.length > 12) s = parseFloat(n.toPrecision(6)).toExponential().replace('+', '');
    return s;
  };

  // Minglik ajratgich bilan ko'rsatish
  const pretty = s => {
    if (s === null || s === undefined) return '';
    if (s.includes('e')) return s;
    const neg = s.startsWith('-');
    const parts = s.replace('-', '').split('.');
    const int = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '-' : '') + int + (parts.length > 1 ? '.' + parts[1] : '');
  };

  const render = () => {
    out.classList.toggle('err', error);
    out.textContent = error ? "Xato: 0 ga bo'lib bo'lmaydi" : pretty(cur);

    const len = out.textContent.length;
    out.style.fontSize = error ? '' : len > 14 ? '28px' : len > 11 ? '36px' : len > 8 ? '44px' : '';

    exprEl.textContent = op ? pretty(prev) + ' ' + op : last;
    opKeys.forEach(k => k.classList.toggle('on', Boolean(op) && fresh && k.dataset.op === op));
  };

  const reset = () => {
    cur = '0'; prev = null; op = null; fresh = false; error = false; last = '';
  };

  const fail = () => {
    error = true; op = null; prev = null; fresh = false; last = '';
    render();
  };

  const digit = d => {
    if (error) reset();
    if (fresh) {
      cur = d; fresh = false; last = '';
    } else if (cur.replace(/[-.]/g, '').length < 12) {
      cur = cur === '0' ? d : cur + d;
    }
    render();
  };

  const dot = () => {
    if (error) reset();
    if (fresh) {
      cur = '0.'; fresh = false; last = '';
    } else if (!cur.includes('.') && !cur.includes('e')) {
      cur += '.';
    }
    render();
  };

  const operator = o => {
    if (error) return;
    if (op && !fresh) {
      const r = clean(calc(parseFloat(prev), op, parseFloat(cur)));
      if (r === null) return fail();
      cur = r;
    }
    prev = cur; op = o; fresh = true; last = '';
    render();
  };

  const equals = () => {
    if (error || !op) return;
    const r = clean(calc(parseFloat(prev), op, parseFloat(cur)));
    if (r === null) return fail();
    last = pretty(prev) + ' ' + op + ' ' + pretty(cur) + ' =';
    cur = r; prev = null; op = null; fresh = true;
    render();
  };

  const percent = () => {
    if (error) return;
    const r = clean(parseFloat(cur) / 100);
    if (r === null) return;
    cur = r;
    if (!op) fresh = true;
    render();
  };

  const negate = () => {
    if (error || cur === '0') return;
    cur = cur.startsWith('-') ? cur.slice(1) : '-' + cur;
    render();
  };

  const back = () => {
    if (error) { reset(); render(); return; }
    if (fresh) return;
    cur = cur.slice(0, -1);
    if (cur === '' || cur === '-') cur = '0';
    render();
  };

  const actions = {
    clear: () => { reset(); render(); },
    neg: negate,
    pct: percent,
    dot: dot,
    eq: equals
  };

  document.getElementById('keys').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.num) return digit(b.dataset.num);
    if (b.dataset.op) return operator(b.dataset.op);
    const fn = actions[b.dataset.act];
    if (fn) fn();
  });

  document.getElementById('back').addEventListener('click', back);

  // Klaviatura qo'llab-quvvatlashi
  const keyMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (/^\d$/.test(k)) digit(k);
    else if (k === '.' || k === ',') dot();
    else if (keyMap[k]) { e.preventDefault(); operator(keyMap[k]); }
    else if (k === 'Enter' || k === '=') { e.preventDefault(); equals(); }
    else if (k === 'Backspace') back();
    else if (k === 'Escape' || k === 'Delete') { reset(); render(); }
    else if (k === '%') percent();
  });

  render();
})();

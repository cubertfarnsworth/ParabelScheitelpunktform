/* Mathematischer Kern des Parabel-Labors. Ohne Abhängigkeiten, auch mit Node.js testbar. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ParabolaMath = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const EPSILON = 1e-9;

  function clean(value, digits = 6) {
    const rounded = Number(Number(value).toFixed(digits));
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  function vertexToStandard({ a, d, e }) {
    return { a: clean(a), b: clean(-2 * a * d), c: clean(a * d * d + e) };
  }

  function standardToVertex({ a, b, c }) {
    if (Math.abs(a) < EPSILON) {
      if (Math.abs(b) >= EPSILON) {
        return { ok: false, reason: 'linear', message: 'Diese lineare Funktion besitzt keinen Scheitelpunkt und lässt sich nicht in eine Scheitelpunktform mit a ≠ 0 umformen.' };
      }
      return { ok: true, degenerate: true, a: 0, d: 0, e: clean(c), message: 'Die Funktion ist konstant. d = 0 ist hier nur eine Festlegung; ein eindeutiger Scheitelpunkt existiert nicht.' };
    }
    const d = -b / (2 * a);
    const e = c - (b * b) / (4 * a);
    return { ok: true, degenerate: false, a: clean(a), d: clean(d), e: clean(e) };
  }

  function evaluate({ a, b, c }, x) {
    return a * x * x + b * x + c;
  }

  function getVertex({ a, b, c }) {
    if (Math.abs(a) < EPSILON) return null;
    const x = -b / (2 * a);
    return { x: clean(x), y: clean(evaluate({ a, b, c }, x)) };
  }

  function formatNumber(value, maxDigits = 2) {
    const number = clean(value, maxDigits + 2);
    return number.toLocaleString('de-DE', { maximumFractionDigits: maxDigits, minimumFractionDigits: 0 });
  }

  function formatAbsCoefficient(value) {
    const abs = Math.abs(value);
    if (Math.abs(abs - 1) < EPSILON) return '';
    return formatNumber(abs, 3);
  }

  function formatVertexEquation({ a, d, e }) {
    if (Math.abs(a) < EPSILON) return `f(x) = ${formatNumber(e)}`;
    const inner = Math.abs(d) < EPSILON
      ? 'x'
      : `(x ${d < 0 ? '+' : '−'} ${formatNumber(Math.abs(d))})`;
    const leading = `${a < 0 ? '−' : ''}${formatAbsCoefficient(a)}${inner === 'x' ? 'x²' : inner + '²'}`;
    if (Math.abs(e) < EPSILON) return `f(x) = ${leading}`;
    return `f(x) = ${leading} ${e < 0 ? '−' : '+'} ${formatNumber(Math.abs(e))}`;
  }

  function formatStandardEquation({ a, b, c }) {
    const parts = ['f(x) ='];
    if (Math.abs(a) >= EPSILON) parts.push(`${a < 0 ? '−' : ''}${formatAbsCoefficient(a)}x²`);
    if (Math.abs(b) >= EPSILON) {
      const sign = b < 0 ? '−' : (parts.length > 1 ? '+' : '');
      parts.push(`${sign}${formatAbsCoefficient(b)}x`);
    }
    if (Math.abs(c) >= EPSILON || parts.length === 1) {
      const sign = c < 0 ? '−' : (parts.length > 1 ? '+' : '');
      parts.push(`${sign}${formatNumber(Math.abs(c), 3)}`);
    }
    return parts.join(' ').replace('f(x) =  ', 'f(x) = ');
  }

  function parseGermanNumber(value) {
    const normalized = String(value).trim().replace(/\s/g, '').replace(',', '.');
    if (!normalized || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return NaN;
    return Number(normalized);
  }

  function nearlyEqual(left, right, tolerance = 0.06) {
    return Number.isFinite(left) && Number.isFinite(right) && Math.abs(left - right) <= tolerance;
  }

  return {
    EPSILON, clean, vertexToStandard, standardToVertex, evaluate, getVertex,
    formatNumber, formatVertexEquation, formatStandardEquation,
    parseGermanNumber, nearlyEqual
  };
});

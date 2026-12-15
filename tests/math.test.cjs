const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../math-core.js');

test('Scheitelpunktform wird korrekt in Normalform umgerechnet', () => {
  assert.deepEqual(M.vertexToStandard({ a: 1, d: 2, e: 3 }), { a: 1, b: -4, c: 7 });
});

test('Normalform wird korrekt in Scheitelpunktform umgerechnet', () => {
  const result = M.standardToVertex({ a: 1, b: -4, c: 3 });
  assert.equal(result.ok, true);
  assert.deepEqual({ a: result.a, d: result.d, e: result.e }, { a: 1, d: 2, e: -1 });
});

test('lineare Funktion kann nicht in eine echte Scheitelpunktform umgewandelt werden', () => {
  const result = M.standardToVertex({ a: 0, b: 2, c: 3 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'linear');
});

test('konstante Funktion wird als degenerierter Sonderfall erkannt', () => {
  const result = M.standardToVertex({ a: 0, b: 0, c: 5 });
  assert.equal(result.ok, true);
  assert.equal(result.degenerate, true);
  assert.equal(result.e, 5);
});

test('Scheitelpunkt einer Normalform wird korrekt berechnet', () => {
  assert.deepEqual(M.getVertex({ a: 2, b: -4, c: 1 }), { x: 1, y: -1 });
});

test('deutsche Dezimalkommas werden eingelesen', () => {
  assert.equal(M.parseGermanNumber('-1,25'), -1.25);
  assert.equal(M.parseGermanNumber('1,2,3'), NaN);
});

test('Normalparabel wird in Scheitelpunktform knapp und korrekt formatiert', () => {
  assert.equal(M.formatVertexEquation({ a: 1, d: 0, e: 0 }), 'f(x) = x²');
});

test('Scheitelpunktform mit Verschiebungen wird korrekt formatiert', () => {
  assert.equal(M.formatVertexEquation({ a: 1, d: 2, e: -3 }), 'f(x) = (x − 2)² − 3');
});

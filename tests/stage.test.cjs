const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Exercise the actual offline bundle as classic scripts, without WebGL or a DOM.
const browser = vm.createContext({});
for (const script of ['audio', 'model/three.min', 'stage/keys', 'stage/strings', 'stage/winds', 'stage/parts']) {
  const filename = path.join(__dirname, '../web', script + '.js');
  vm.runInContext(fs.readFileSync(filename, 'utf8'), browser, {filename});
}
const {PdmThree: T, StageBuilders, StageParts, Sound} = browser;
const instruments = Sound.instruments;

test('Sahne çevrimdışı 26 çalgıyı tanır, bilinmeyen kimliğe model atamaz', () => {
  assert.equal(new Set(instruments.map(i => i.id)).size, 26);
  for (const build of StageBuilders) assert.equal(build(T, 'unknown'), undefined);
});

function checkParts(instrument, {root, parts}) {
  assert.ok(root.isGroup && parts.length >= 5);
  assert.equal(root.children.length, parts.length);
  assert.equal(new Set(parts.map(p => p.node)).size, parts.length);
  const steps = StageParts.describe(instrument, parts);
  assert.equal(steps.length, parts.length);
  const ids = new Set(steps.map(s => s.id));
  assert.equal(ids.size, parts.length);
  assert.equal(new Set(steps.map(s => s.index)).size, parts.length);
  for (const {id, index, name, plain, order, make} of steps) {
    const part = parts[index];
    assert.ok(id && part && part.node.parent === root, name);
    assert.ok(Number.isInteger(index) && Number.isFinite(order), id);
    assert.ok(name.trim() && plain.trim(), id);
    assert.equal(part.name, name);
    assert.equal(part.plain, plain);
    assert.ok(make.joins && make.qty && make.safety && make.why, name);
    assert.ok(make.source.names.includes(name) && make.source.where.length && make.source.spec, name);
    for (const target of make.connects) assert.ok(target !== id && ids.has(target), name);
    if (make.mode === 'mod') {
      assert.ok(make.steps.length >= 3 && make.check && make.tools.length && make.materials.length, name);
    } else assert.equal(make.mode, 'buy', name);
  }
}

function checkGeometry(root) {
  const checked = new Set();
  root.traverse(node => {
    if (!node.isMesh) return;
    const g = node.geometry;
    if (node.isInstancedMesh) {
      assert.ok(node.count > 0 && node.count <= node.instanceMatrix.count);
      assert.ok(node.instanceMatrix.array.every(Number.isFinite));
    }
    if (checked.has(g)) return;
    checked.add(g);
    const {position, normal} = g.attributes;
    assert.equal(position.itemSize, 3);
    assert.ok(position.count >= 3 && normal.count === position.count);
    for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite));
    if (g.index) assert.ok(g.index.array.every(k => k >= 0 && k < position.count));
    assert.equal((g.index?.count ?? position.count) % 3, 0);
  });
}

// In centimetres. Tiny signed floor offsets come from Float32 vertex storage.
function checkSeparation({root, parts, animate}, pitch) {
  const eps = 1e-3;
  const bounds = node => new T.Box3().setFromObject(node, true);
  const assembled = bounds(root);
  const size = assembled.getSize(new T.Vector3());
  assert.ok(size.toArray().every(v => v > 1 && v < 500), size.toArray().join(' × '));
  assert.ok(Math.abs(assembled.min.y) < eps);
  const base = parts.map(({node, explode, name}) => {
    assert.ok(explode.length === 3 && explode.every(Number.isFinite), name);
    const box = bounds(node);
    assert.ok(!box.isEmpty() && box.getSize(new T.Vector3()).length() > 0, name);
    return {home: node.position.clone(), delta: new T.Vector3(...explode), box};
  });
  assert.ok(base.some(b => b.delta.length() === 0 && Math.abs(b.box.min.y) < eps));
  assert.ok(base.filter(b => b.delta.length() > eps).length >= parts.length / 2);
  for (const t of [.5, 1, 0]) {
    parts.forEach(({node}, i) => node.position.copy(base[i].home).addScaledVector(base[i].delta, t));
    // A key press must not undo the displacement of a selected assembly.
    animate([pitch], .141, .035);
    pose(root);
    parts.forEach(({node, name}, i) => {
      const {home, delta} = base[i];
      assert.ok(node.position.distanceTo(home.clone().addScaledVector(delta, t)) < eps, name);
    });
    animate([], 0, 0);
    root.updateMatrixWorld(true);
    parts.forEach(({node, name}, i) => {
      const {box, delta} = base[i];
      const expected = box.clone().translate(delta.clone().multiplyScalar(t));
      const actual = bounds(node);
      assert.ok(actual.min.y >= -eps, name);
      assert.ok(actual.min.distanceTo(expected.min) < eps && actual.max.distanceTo(expected.max) < eps, name);
    });
  }
}

// Read rigid joints, instanced keys and moving vertices. A colour change by
// itself cannot pass as playing a note.
function pose(root) {
  const values = [];
  root.updateMatrixWorld(true);
  root.traverse(node => {
    values.push(...node.matrixWorld.elements);
    if (node.isInstancedMesh) values.push(...node.instanceMatrix.array);
    const positions = node.geometry?.attributes.position;
    if (positions?.usage === T.DynamicDrawUsage) values.push(...positions.array);
  });
  assert.ok(values.every(Number.isFinite));
  return values;
}

function checkPitches({low, high}, {root, animate}) {
  const rest = pose(root);
  const same = (a, b) => a.length === b.length && a.every((v, j) => v === b[j]);
  let first, varies = false;
  for (let n = low; n <= high; n++) {
    animate([n], .141, .035);
    const active = pose(root);
    assert.ok(!same(active, rest), 'Hareketsiz nota ' + n);
    first ??= active;
    if (!same(active, first)) varies = true;
  }
  assert.ok(varies, 'Bütün notalar aynı hareketi üretti');
  animate([low, low + 4, low + 7], .5, .1);
  pose(root);
  animate([], 1, 0);
  assert.ok(same(rest, pose(root)), 'Çalgı dinlenme konumuna dönmedi');
}

for (const instrument of instruments) {
  test(instrument.name + ' • parçalar, montaj bağlantıları, ayrılma ve bütün notalar', () => {
    const models = StageBuilders.map(build => build(T, instrument.id)).filter(Boolean);
    assert.equal(models.length, 1);
    const model = models[0];
    checkParts(instrument, model);
    checkGeometry(model.root);
    checkSeparation(model, instrument.low);
    checkPitches(instrument, model);
  });
}

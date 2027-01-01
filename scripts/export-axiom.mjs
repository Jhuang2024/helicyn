// node scripts/export-axiom.mjs /path/to/ml-model-synthetic.json
// Compile the pilot's fixed 8-core, 32 GB, CPU-only slice. Retain the learned
// work-size splits, ridge coefficients and calibration factors for inference.
// No training records or full checkpoint are needed by the web client.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const bytes = readFileSync(process.argv[2]);
const source = JSON.parse(bytes);
if (source.schema !== 1 || source.data_source !== 'synthetic' ||
    source.features.join() !== 'work_units,cpu_cores,ram_gb,gpus') throw Error('Unexpected checkpoint');
const fixed = [0, Math.log(8), Math.log(32), 0];

function prune(tree, n = 0) {
  if (tree.left[n] === -1) return tree.value[n];
  const feature = tree.feature[n], split = tree.threshold[n];
  if (feature === 0) return [split, prune(tree, tree.left[n]), prune(tree, tree.right[n])];
  return prune(tree, fixed[feature] <= split ? tree.left[n] : tree.right[n]);
}
function compile({ estimator: e, upper_multiplier: upper }) {
  if (e.kind === 'ridge') return { upper, slope: e.coef[0],
    bias: e.intercept + fixed.reduce((v, x, i) => v + x * e.coef[i], 0) };
  if (e.kind !== 'extra_trees') throw Error('Unexpected estimator');
  return { upper, trees: e.trees.map(t => prune(t)) };
}

const models = {};
for (const m of source.models) {
  if (m.failures_train_cal || m.failures_test) throw Error('Unqualified model');
  // Exhaustively certify the integer input domain against the original distance gate.
  for (let size = 20; size <= 140; size++) {
    const x = [Math.log(size), ...fixed.slice(1)];
    if (x.some((v,i) => v < m.feature_min[i]-1e-9 || v > m.feature_max[i]+1e-9) ||
      !m.train_points.some(p => x.every((v,i) => Math.abs(v-p[i]) /
        Math.max(1e-9, m.feature_max[i]-m.feature_min[i]) <= m.max_nearest_distance+1e-9))) {
      throw Error('Unsupported size ' + size);
    }
  }
  const family = models[m.workload_family] ??= {};
  family[m.hardware_id] = Object.fromEntries(Object.entries(m.targets).map(([k,t]) => [k,compile(t)]));
}
if (Object.keys(models).length !== 2 || Object.values(models).some(m => !m['efficient-server'] || !m['fast-server'])) {
  throw Error('Incomplete hardware coverage');
}
writeFileSync('src/simulation/axiom-1.5.json', JSON.stringify({
  sha256: createHash('sha256').update(bytes).digest('hex'), models,
}) + '\n');

import checkpoint from './axiom-1.5.json';

export type Family = 'batch-etl-v1' | 'matrix-v1';
export type Hardware = 'efficient-server' | 'fast-server';
type Node = number | [number, Node, Node];
type Target = { upper: number } & ({ slope: number; bias: number } | { trees: Node[] });
type Model = Record<'runtime_s' | 'it_energy_kwh' | 'incremental_peak_w', Target>;
const models = checkpoint.models as unknown as Record<Family, Record<Hardware, Model>>;

function predict(target: Target, x: number) {
  if ('slope' in target) return Math.exp(target.bias + target.slope * x);
  let sum = 0;
  for (let node of target.trees) {
    while (typeof node !== 'number') node = x <= node[0] ? node[1] : node[2];
    sum += node;
  }
  return Math.exp(sum / target.trees.length);
}

// The exporter certifies this domain for 8 CPU cores, 32 GB and zero GPUs.
// Cache individual forecasts across the chart's 121 timestamps, never site decisions.
const cache = new Map<string, Forecast>();
interface Forecast {
  energy: number; runtime: number; peak: number; upperRuntime: number; upperPeak: number;
}
export function forecast(family: Family, hardware: Hardware, units: number): Forecast {
  const model = models[family]?.[hardware];
  if (!Number.isInteger(units) || units < 20 || units > 140 || !model?.runtime_s) {
    throw new RangeError('Unsupported Axiom profile');
  }
  const key = family + '/' + hardware + '/' + units;
  const hit = cache.get(key);
  if (hit) return hit;
  const x = Math.log(units);
  const energy = predict(model.it_energy_kwh, x);
  const runtime = predict(model.runtime_s, x);
  const peak = Math.max(predict(model.incremental_peak_w, x), energy * 3600000 / runtime);
  const result = Object.freeze({ energy, runtime, peak,
    upperRuntime: runtime * model.runtime_s.upper, upperPeak: peak * model.incremental_peak_w.upper });
  cache.set(key, result);
  return result;
}

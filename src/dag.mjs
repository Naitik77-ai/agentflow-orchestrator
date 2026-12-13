/**
 * Validates a DAG of workflow nodes and returns execution waves (topological layers).
 */
export function buildExecutionWaves(nodes) {
  const byId = new Map();
  for (const node of nodes) {
    if (!node || !node.id) throw new Error('Each node must have an id');
    if (byId.has(node.id)) throw new Error(`Duplicate node id: ${node.id}`);
    byId.set(node.id, { ...node, deps: Array.isArray(node.deps) ? [...node.deps] : [] });
  }

  for (const node of byId.values()) {
    for (const dep of node.deps) {
      if (!byId.has(dep)) {
        throw new Error(`Node "${node.id}" depends on unknown node "${dep}"`);
      }
    }
  }

  const completed = new Set();
  const remaining = new Set(byId.keys());
  const waves = [];

  while (remaining.size > 0) {
    const ready = [];
    for (const id of remaining) {
      const node = byId.get(id);
      if (node.deps.every((d) => completed.has(d))) {
        ready.push(node);
      }
    }
    if (ready.length === 0) {
      throw new Error('Cycle detected in workflow DAG');
    }
    waves.push(ready);
    for (const n of ready) {
      completed.add(n.id);
      remaining.delete(n.id);
    }
  }

  return waves;
}

export async function runDagWorkflow(nodes, context, executor, options = {}) {
  const maxRetries = Number.isInteger(options.maxRetries) ? options.maxRetries : 1;
  const waves = buildExecutionWaves(nodes);
  const outputs = {};
  const trace = [];
  const startedAt = Date.now();

  for (let waveIndex = 0; waveIndex < waves.length; waveIndex++) {
    const wave = waves[waveIndex];
    const results = await Promise.all(
      wave.map(async (node) => {
        const nodeStart = Date.now();
        const depOutputs = {};
        for (const depId of node.deps) {
          depOutputs[depId] = outputs[depId];
        }

        let attempt = 0;
        let lastError = null;
        while (attempt <= maxRetries) {
          attempt++;
          try {
            const output = await executor(node, { goal: context.goal, deps: depOutputs });
            return {
              id: node.id,
              role: node.role,
              wave: waveIndex,
              attempts: attempt,
              status: 'done',
              durationMs: Date.now() - nodeStart,
              output
            };
          } catch (err) {
            lastError = err;
            if (attempt <= maxRetries) {
              await new Promise((r) => setTimeout(r, 25 * attempt));
            }
          }
        }
        throw new Error(`Node "${node.id}" failed after ${attempt} attempts: ${lastError?.message || lastError}`);
      })
    );

    for (const r of results) {
      outputs[r.id] = r.output;
      trace.push(r);
    }
  }

  return {
    goal: context.goal,
    totalDurationMs: Date.now() - startedAt,
    waves: waves.length,
    outputs,
    trace
  };
}

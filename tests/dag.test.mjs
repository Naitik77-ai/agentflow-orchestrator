import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExecutionWaves, runDagWorkflow } from '../src/dag.mjs';
import { DEFAULT_WORKFLOW, defaultAgentExecutor } from '../src/agents.mjs';

test('buildExecutionWaves groups parallel nodes and detects cycles', () => {
  const waves = buildExecutionWaves(DEFAULT_WORKFLOW);
  assert.equal(waves.length, 4);
  assert.deepEqual(waves[0].map((n) => n.id), ['research', 'market']);

  assert.throws(() => {
    buildExecutionWaves([
      { id: 'a', role: 'r', deps: ['b'] },
      { id: 'b', role: 'r', deps: ['a'] }
    ]);
  }, /Cycle detected/);
});

test('runDagWorkflow retries failed nodes and completes execution', async () => {
  let attempts = 0;
  const result = await runDagWorkflow(
    [
      { id: 'first', role: 'researcher', deps: [] },
      { id: 'second', role: 'synthesizer', deps: ['first'] }
    ],
    { goal: 'Test DAG' },
    async (node, ctx) => {
      if (node.id === 'first') {
        attempts++;
        if (attempts === 1) throw new Error('Transient error');
      }
      return defaultAgentExecutor(node, ctx);
    },
    { maxRetries: 2 }
  );

  assert.equal(attempts, 2);
  assert.equal(result.trace.length, 2);
  assert.ok(result.outputs.second.summary.includes('Test DAG'));
});

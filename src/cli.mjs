import { runDagWorkflow } from './dag.mjs';
import { DEFAULT_WORKFLOW, defaultAgentExecutor } from './agents.mjs';
import { startServer } from './server.mjs';

const [, , cmd = 'run', ...rest] = process.argv;

if (cmd === 'serve') {
  startServer(Number(rest[0] || 8050));
} else if (cmd === 'run') {
  const goal = rest.filter((a) => a !== '--json').join(' ').trim() || 'Build an AI product launch plan';
  const result = await runDagWorkflow(DEFAULT_WORKFLOW, { goal }, defaultAgentExecutor);
  if (rest.includes('--json')) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`\nAgentFlow Run — Goal: "${result.goal}" (${result.waves} waves, ${result.totalDurationMs}ms)\n`);
    for (const step of result.trace) {
      console.log(`[Wave ${step.wave + 1}] ${step.id} (${step.role}, ${step.durationMs}ms): ${step.output.summary}`);
    }
  }
} else {
  console.log('Usage: node src/cli.mjs [run "<goal>" [--json] | serve [port]]');
}

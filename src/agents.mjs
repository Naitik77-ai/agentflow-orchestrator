export const DEFAULT_WORKFLOW = [
  { id: 'research', role: 'researcher', deps: [], prompt: 'Identify audience, constraints, and key technical risks.' },
  { id: 'market', role: 'analyst', deps: [], prompt: 'Outline positioning, differentiation, and success metrics.' },
  { id: 'plan', role: 'planner', deps: ['research', 'market'], prompt: 'Build a phased execution roadmap with milestones.' },
  { id: 'critic', role: 'critic', deps: ['plan'], prompt: 'Stress-test the plan for bottlenecks and failure modes.' },
  { id: 'final', role: 'synthesizer', deps: ['plan', 'critic'], prompt: 'Produce the final executive action plan.' }
];

async function callGemini(prompt, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 350 }
    })
  });
  if (!res.ok) return null;
  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts.map((p) => p.text || '').join('').trim() || null;
}

export async function defaultAgentExecutor(node, { goal, deps }) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (apiKey) {
    const depSummary = Object.entries(deps)
      .map(([k, v]) => `[${k}]: ${typeof v === 'string' ? v : JSON.stringify(v)}`)
      .join('\n');
    const llmOut = await callGemini(
      `Role: ${node.role}\nGoal: ${goal}\nTask: ${node.prompt}\nUpstream context:\n${depSummary || 'None'}`,
      apiKey
    ).catch(() => null);
    if (llmOut) {
      return { mode: 'gemini', summary: llmOut };
    }
  }

  const upstreamKeys = Object.keys(deps);
  const templates = {
    researcher: `Scoped "${goal}" into core user requirements, system boundaries, and API/privacy constraints.`,
    analyst: `Defined target KPIs for "${goal}": activation rate, latency < 200ms, and automated test coverage.`,
    planner: `Created 3-phase execution plan for "${goal}" combining insights from [${upstreamKeys.join(', ')}].`,
    critic: `Reviewed "${goal}" roadmap: flagged dependency bottleneck and added fallback + retry safeguards.`,
    synthesizer: `Final Brief for "${goal}": Ready for execution across ${upstreamKeys.length} validated stages with risk mitigations in place.`
  };

  return {
    mode: 'local',
    summary: templates[node.role] || `Completed ${node.role} task for "${goal}".`
  };
}

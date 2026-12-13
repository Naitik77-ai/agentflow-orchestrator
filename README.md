# AgentFlow Orchestrator

![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B-339933?logoColor=white)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-34d399)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

> **Multi-Agent DAG Workflow Scheduler, Retry Engine & Trace Monitor**

![AgentFlow Orchestrator Preview](docs/preview.svg)

## Key Features
- Topological DAG wave scheduler with automatic cycle detection
- Concurrent `Promise.all` execution for independent agent branches
- Exponential-backoff retry logic + per-node timing traces
- Works offline out of the box or with `GEMINI_API_KEY` via `.env`

---

## Easy Installation Guide (Visual)

![Visual Installation Guide](docs/install-guide.svg)

### Option A: Easiest Way (Download ZIP — No Git Required)
1. At the top of this GitHub page, click the green **`<> Code`** button and choose **`Download ZIP`**.
2. Right-click the downloaded ZIP file and click **`Extract All...`** (or double-click on macOS).
3. Open a terminal inside the extracted **`agentflow-orchestrator`** folder:
   - **Windows:** Open the folder, click the address bar, type `powershell`, and press **Enter**.
   - **macOS / Linux:** Open Terminal and run `cd path/to/agentflow-orchestrator`.
4. Start the Web UI:
   ```bash
   node src/cli.mjs serve
   ```
5. Open **`http://127.0.0.1:8050`** in Chrome, Brave, Edge, or Safari.

### Option B: Using Git (Developers)
```bash
git clone https://github.com/Naitik77-ai/agentflow-orchestrator.git
cd agentflow-orchestrator
node src/cli.mjs serve
```

---

## CLI Usage
```bash
# Start Web UI on http://127.0.0.1:8050
node src/cli.mjs serve

# Run directly from the command line
node src/cli.mjs run "Launch an AI Developer Analytics SaaS"
```

## REST API Endpoints
| Endpoint | Description |
| --- | --- |
| `GET /` | Serves the AgentFlow Visual Trace Monitor |
| `POST /api/run` | Executes a multi-agent workflow DAG and returns trace JSON |

## Running Automated Tests
```bash
npm test
```

## License
MIT — see [LICENSE](LICENSE).

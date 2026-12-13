# KernelForge

**Interactive Operating Systems Learning & Simulation Platform** — a React + JavaScript application aligned with the PMAS Arid Agriculture University CSC-301 Operating System theory and laboratory outline.

## Requirements
- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

Create a production build:

```bash
npm run build
npm run preview
```

## Main sections
- Dashboard with live progress statistics and recent topics
- Course Curriculum grouped by subject area
- Theory Library with topic navigation, related topics, revision prompts, bookmarks and completion tracking
- Practical Laboratory with all 16 weekly lab entries from the official CSC-301 outline
- Algorithm Simulator: CPU scheduling, page replacement, Banker's algorithm, First-Fit memory allocation, process states and bounded-buffer visualization
- Learning Progress persisted in browser LocalStorage
- About page with scope and limitations

## Simulator notes
- CPU scheduling includes FCFS, SJF, SRTF, preemptive/non-preemptive Priority, Round Robin, Multilevel Queue and Multilevel Feedback Queue. MLQ uses strict queue priority with FCFS within queues; MLFQ uses three feedback levels with time allotments of 2, 4 and 8 time units. Inputs include arrival time, burst time and priority. The engine calculates completion, turnaround, waiting and response times, averages and CPU utilization.
- Page replacement includes FIFO, LRU and Optimal with frame-by-frame output.
- Banker’s algorithm calculates the Need matrix and safe sequence.
- Memory allocation currently demonstrates First Fit.
- Process-state and bounded-buffer tools are educational state visualizations, not native OS process or semaphore operations.

## Course-outline fidelity
The curriculum is organized by subject rather than using generic week labels as the primary navigation. The practical laboratory preserves the official weekly experiment themes. The source syllabus phrases “named Round Robin scheduling algorithm”, “named FIFO scheduling algorithm”, and “batch script using C Language” are intentionally retained as ambiguous wording; KernelForge does not silently reinterpret them.

## Architecture

```text
src/
  App.jsx
  main.jsx
  components/       # shared UI can be extracted here as the app grows
  data/
    curriculum.js   # theory modules and weekly lab entries
    content.js      # glossary and supporting concepts
  engines/
    cpuScheduling.js
    pageReplacement.js
    bankers.js
    memory.js
  pages/            # route views are currently composed in App.jsx
  styles.css
```

The initial application is frontend-only. Progress, bookmarks and recent topics are stored in LocalStorage under `kernelforge-state`. No backend or external account is required.

## Important limitations
This is a functional starter implementation of the requested platform, not a claim that every syllabus topic already has textbook-length content or every practical has a complete runnable C/Java source listing. The theory pages provide structured foundational content and prompts for the remaining topics; the lab area provides objectives, tools and procedure notes. More complete per-topic notes, code examples and expanded simulator engines should be added and tested as the project is developed further. The browser simulations are educational JavaScript models and do not perform kernel-level Linux operations.

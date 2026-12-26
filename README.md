# Slop Resurrector (codename)

> Codename note: "Slop Resurrector" is the working codename and community voice for this project. The public product name will be a neutral, client-safe name, ruled after a claim-level domain and handle check (Decision D3). Nothing in this repo is a name claim.

An interpretability engine for code built with AI agents. It reads a codebase and the markdown intent files you name, and it shows in plain English: where the code and the intent differ, where the code can break, and what each function does.

Status: **prototype**. Local only. Not released. No hosted service, no billing.

## What it does

- Extracts functions, classes, variables, and data structures into a graph, with file and line anchors.
- Finds quality issues: duplicates, dead code candidates, unused variables, complexity hotspots.
- Finds potential bugs: null or undefined use, unclosed resources, call and signature mismatch, error handling gaps. Every bug finding is labelled POTENTIAL and carries its evidence.
- Checks code against your named intent files (AGENTS.md, an SRS, similar): each statement gets a verdict of PASS, FAIL, or INDETERMINATE, with evidence. It does not invent a check for a statement that has none.
- Renders each function as plain English pseudocode (ASD-STE100), one action per sentence, each line anchored to its code.
- Writes repair meta prompts as text files, tailored per agent tool. It never runs another tool. You read the prompt. You paste it.

## Run it (prototype)

You need Node.js version 20 or newer.

Inside the project folder, install the packages once.

```
npm install
```

Start the dashboard from the project folder you want to use as the subject.

```
npm run dashboard
```

The server prints one address. Open it in a browser. The address holds a private token for this start only. Press Ctrl+C to stop the server.

You can also use the CLI, alone or beside the dashboard. Use the companion with:

```
npm run play -- <command>
```

Run an audit with:

```
npm run slopres -- audit --repo <path> --intent <file> --out <folder>
```

The dashboard and companion share one event log in the play home folder. Set SLOPRES_PLAY_HOME to name a different folder.

## Documents

- [SRS.md](SRS.md): the requirements, each with an ID, written in the tool's own intent format.
- [DESIGN.md](DESIGN.md): the architecture, the JSON contracts, and the check rules.

## Decisions behind this build

Open core (the engine and adapters are open source under the Apache License 2.0). Local first: a run needs no network and sends nothing anywhere. TypeScript all the way, with no planned rewrite; a part may be swapped for Rust only after a measured bottleneck in the tool's own code is shown with numbers.

## Licence

Apache License 2.0. See [LICENSE](LICENSE).

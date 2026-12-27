# Slop Resurrector (codename)
<img src="assets/logo-slop-resurrector.jpg" alt="Slop Resurrector logo" width="185">


> Codename note: "Slop Resurrector" is the working codename and community voice for this project. The public product name will be a neutral, client-safe name, ruled after a claim-level domain and handle check (Decision D3). Nothing in this repo is a name claim.

An interpretability engine for code built with AI agents. It reads a codebase and the markdown intent files you name, and it shows in plain English: where the code and the intent differ, where the code can break, and what each function does.

Status: **prototype**. Local only. Not released. No hosted service, no billing.

## What it does

- Extracts functions, classes, variables, and data structures into a graph, with file and line anchors.
- Finds quality issues: duplicates, dead code candidates, unused variables, complexity hotspots.
- Finds potential bugs: null or undefined use, unclosed resources, call and signature mismatch, error handling gaps. Every bug finding is labelled POTENTIAL and carries its evidence.
- Checks code against your named intent files (AGENTS.md, an SRS, similar): statements it can check get a verdict of PASS, FAIL, or INDETERMINATE, with evidence. Statements it cannot check get INDETERMINATE.
- Renders functions it can resolve as plain English pseudocode (ASD-STE100), one action per sentence, each line anchored to its code. Unresolved constructs are marked NOT RESOLVED.
- Writes repair meta prompts as text files, tailored per agent tool. It never runs another tool. You read the prompt. You paste it.

## Start here

1. Install the packages with `npm install`. Then build once with `npm run build`. Run both commands inside the project folder.

   ```
   npm install
   npm run build
   ```
2. Make the sample run. The tool ships sample code in `fixtures/spaghetti` and a sample intent file. Run this command from the project folder.

   ```
   npm run slopres -- audit --repo fixtures/spaghetti --intent "$(pwd)/samples/first-run-intent.md" --out samples/first-run
   ```

   The command reads the sample code and writes its findings to `samples/first-run`. The intent path uses `$(pwd)` because the tool looks for the intent file from the sample code's folder.
3. Start the dashboard on the sample code.

   ```
   SLOPRES_PLAY_REPO=fixtures/spaghetti npm run dashboard
   ```

   Open the address that the server prints.
4. On Import, load `samples/first-run`.
5. Start a session. Judge three items with any calls. Write a reason for each call. On one item, read the lesson and open one resource link.
6. Open the Prompt screen for an item. Copy one prompt. Open Status. Find the alignment number and your decided share.

For your own code, start the dashboard from your project's folder instead. Import a run you make from it the same way.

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

Run `npm run build` once after install before the CLI commands, and the dashboard command builds on its own.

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

The code is under the Apache License 2.0. The project is local only and not yet released. Local first: a run needs no network and sends nothing anywhere. TypeScript all the way, with no planned rewrite; a part may be swapped for Rust only after a measured bottleneck in the tool's own code is shown with numbers.

## Licence

Apache License 2.0. See [LICENSE](LICENSE).

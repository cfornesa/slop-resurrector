# AGENTS.md — Slop Resurrector (codename)

Rules for every agent that works in this repo. This file is the single source for agent rules. CLAUDE.md points here and holds no rules of its own.

## What this repo is

A local interpretability engine prototype. It runs as a command line tool and as a static web page. It reads a codebase and named markdown intent files. It reports intent gaps, potential bugs, and quality issues in plain English, and it renders functions as anchored pseudocode. Scope is set by SRS.md. Architecture is set by DESIGN.md. If this file and those documents disagree, those documents win and the disagreement is reported.

## Hard rules

- TypeScript only. Node 20 or later runs the command line tool. The web page runs the same compiled engine. No Rust without a measured bottleneck in this tool's own code, shown with numbers (Decision D6).
- No network calls during a command line run. The web page fetches the named repo from its host, under the user's permission, before a run. No model calls. A run is local and deterministic.
- No silent fallback. A failed or absent collector is recorded in run.json and shown in the report as reduced coverage. A check that a host cannot run is recorded as not run.
- Findings discipline: bug findings are always POTENTIAL and carry evidence. Dead code findings are LIKELY at most. A check that cannot resolve its inputs returns INDETERMINATE. INDETERMINATE is never rounded to PASS.
- Pseudocode: ASD-STE100. Short sentences, one action per sentence, simple words, no idioms. Names, numbers, and conditions copied from the code exactly. Unmapped constructs render as NOT RESOLVED.
- Output only adapters: the meta prompt writer writes text files. It never runs, drives, or holds a session in another agent tool (Decision D5).
- User-facing text follows ASD-STE100, including report text and error text.

## Working rules

- Think before coding: state assumptions in the run notes. Ask only when a missing fact blocks the work.
- Simplicity first: the smallest change that meets the SRS. No speculative features.
- Surgical changes: touch only the files the task names. No unrelated edits.
- Goal-driven execution: the SRS acceptance lines are the success test. Prove each line by exercising the thing itself, or mark it INDETERMINATE with the reason.
- Stage and commit only explicitly named files. Never `git add -A`.
- Never commit anything under `runs/`, any `*.db` file, or any `.env` file.

## Test subjects

This repo is its own first test subject, with SRS.md as the intent file. Other repos are read only during audit runs. An audit run never writes to the repo it audits.

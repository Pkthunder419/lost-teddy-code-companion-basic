# Code Companion Basic
**Learn the C# code you are working on, one change at a time.**

Code Companion Basic is a free, offline browser learning tool from Lost Teddy Productions. It teaches recognized C# syntax patterns using selected source lines, checked practice questions, fill-in-the-blank exercises and personal practice counts.

## Get started

1. Download or clone this repository to your own computer.
2. Open `index.html` in a recent Chrome or Edge browser.
3. Click **Use C# quest example** to try the tool without sharing any code.
4. Paste an authorized C# snippet or unified diff, or choose a local text file. Then click **Start lesson**.
5. Answer a concept question, type the missing code token, and move to the next supported line.

No installation, account, API key, server, or internet connection is required. If using Git, review the selected non-confidential output of `git diff --no-ext-diff -- '*.cs'` or `git diff --cached --no-ext-diff -- '*.cs'` before pasting it.

## What it teaches

Supports 11 C# syntax categories: namespaces, using directives, variables/types, conditionals, equality, await, return, foreach, classes, catch blocks and method declarations.

- Shows recognized added lines and line positions from ordinary Git unified diffs. Removed lines are not presented as active code.
- Checks one selected concept answer and one missing-token answer for each supported line.
- Saves only local concept attempt/correct counts, not source code, and includes reset/clear controls.
- Accepts up to 300 KB input and shows up to 50 recognized lines. Unrecognized lines are reported instead of inventing an explanation.

## Privacy and boundaries

This is a deterministic syntax-pattern tutor. It does not execute your code, read a repository automatically, interact with any online agent, compile source, perform semantic analysis, or provide professional certification. Complex language syntax, malformed patches, multiline comments, unusual paths and other unsupported forms may be skipped or misclassified. Questions teach reusable concepts rather than prove program correctness.

The app makes no HTTP(S) requests and contains no external scripts or telemetry. Browser storage holds practice counts only; source remains in the open page until cleared. Browser/OS history or clipboard behavior may vary. The built-in secret-pattern filter is not exhaustive: use only code you are permitted to share and exclude credentials, proprietary client material, sensitive personal information and secrets. Clear code after use.

## Tests

Run the dependency-free engine tests with Node.js 22+:

```sh
node --test tests/engine.test.cjs
```

The optional end-to-end browser suite needs Playwright and Chromium installed separately:

```sh
npm install --no-save playwright
npx playwright install chromium
node tests/ui.cjs
```

Set `CHROMIUM_PATH` to specify an available browser executable if necessary. Chromium browser testing verifies actual file-mode startup, selected diff lines, question answers, practice counts and reload, rejection/clearing/reset, narrow layout and zero HTTP(S) requests or uncaught page errors.

This is a local/browser tool, not a GitHub Action. Distribute through a public repository release or a static page when appropriate.

Licensed under MIT. Copyright (c) 2026 Lost Teddy Productions.

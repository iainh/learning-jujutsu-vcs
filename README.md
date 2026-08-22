# Jujutsu 0.44 for Git users

This guided, command-line resource teaches you to work in Jujutsu's model rather than translate Git commands one by one. You will build and rewrite a change stack, select revisions with revsets, exchange work through Git bookmarks, resolve a conflict and recover a repository operation.

**Target version:** Jujutsu (`jj`) 0.44.0, released 5 August 2026.<br>
**Format:** Self-study, about 3 hours in three 45–60 minute sessions, plus a delayed check.<br>
**Environment:** A terminal, `jj` 0.44.0 and Git 2.41.0 or newer. Commands use POSIX shell syntax. PowerShell users can make the same file edits with their usual tools.<br>
**Accessibility:** This linear Markdown resource uses semantic headings, text descriptions for graphs and no colour-dependent instructions. It targets the content aspects of [WCAG 2.2](https://www.w3.org/TR/WCAG22/); terminal and Markdown-renderer conformance remain environment-dependent.

Do the prediction and practice prompts before opening the answer key. Smoothly following a demonstration is not the same as being able to choose and perform a workflow later.

## 1. Audience and assumptions

This resource assumes that you can already:

- create commits and branches in Git;
- read a commit graph and diff;
- use `fetch`, `rebase` or merge, and `push`;
- explain the working tree, index and `HEAD`; and
- recover a reachable Git commit with a reflog.

It does not assume previous Jujutsu experience. The core path uses a local repository, so it won't modify a shared remote. The optional remote exercise needs a disposable remote that you may push to.

## 2. What you will be able to do

By the end, you should be able to produce this evidence without a command-substitution table:

| Outcome | Performance evidence | Success criterion |
| --- | --- | --- |
| 1. Explain and predict Jujutsu state | Annotate a log with working-copy commit, change IDs, commit IDs and bookmarks; predict what an edit changes | Correctly predict which ID and graph relationships remain stable |
| 2. Build and revise a change stack | Create three described changes, amend an earlier one and reorganize content | Final graph and diffs match the intended responsibilities, with no accidental changes |
| 3. Select work with revsets | Write revsets for parents, ancestry paths and unpublished work | Each expression selects exactly the intended revisions; explanation describes graph structure |
| 4. Exchange work safely through Git | Fetch, track or create, move and push a bookmark | Bookmark points to the intended change and the push scope is explicit |
| 5. Diagnose conflicts and recover mistakes | Inspect evidence, resolve a first-class conflict, undo an operation and verify recovery | Repository is conflict-free; restored state is demonstrated with `jj status`, `jj log` and `jj op log` |

### Alignment map

| Outcome | Prerequisite | Instruction | Guided practice | Assessment |
| --- | --- | --- | --- | --- |
| 1 | Git object graph and `HEAD` | Native mental model; Lesson 1 | Predict IDs before editing | Explain a fresh `jj log` |
| 2 | Git commit and rebase | Lessons 1–2 | Worked stack, then faded amendment | Transfer project stages 1–2 |
| 3 | Git revision ranges | Lesson 3 | Predict three revsets | Write and justify project revsets |
| 4 | Git refs and remotes | Lesson 4 | Local bookmark workflow | Transfer project stage 3 |
| 5 | Git conflicts and reflog | Lesson 5 | Conflict/recovery lab | Transfer project failure injection |

## 3. Prerequisite diagnostic

Answer from memory. Add a confidence rating from 0–100% beside each answer, then check the criteria. Confidence helps you find calibration gaps; it does not establish mastery.

1. **Predict:** You edit a tracked file, run `git add -p`, then edit it again. What differs among `git diff`, `git diff --cached` and `git show HEAD`?
2. **Perform:** In a disposable Git repository, create three commits and move the last two onto a different base without losing either.
3. **Explain:** What does `git log A..B` select? Is it necessarily a linear path from A to B?
4. **Recover:** After an accidental `git reset --hard HEAD~2`, identify the evidence you would inspect before changing more state.

**Criteria and route:**

- For item 1, distinguish working tree, index and `HEAD`. If not, review [Git's recording changes chapter](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository).
- For item 2, preserve the commits and verify their new parents. If not, review [Git branching and rebasing](https://git-scm.com/book/en/v2/Git-Branching-Rebasing).
- For item 3, state “ancestors of B excluding ancestors of A”; A and B need not be related. If not, review [`gitrevisions`](https://git-scm.com/docs/gitrevisions).
- For item 4, inspect status and reflogs before resetting anything. If not, review [`git reflog`](https://git-scm.com/docs/git-reflog).

If all four are sound, skip directly to the native mental model. Otherwise remediate only the missed item, then return.

## 4. Set up a safe laboratory

Install the exact target release using an [official v0.44.0 binary](https://github.com/jj-vcs/jj/releases/tag/v0.44.0), or follow the [version-pinned installation guide](https://docs.jj-vcs.dev/v0.44.0/install-and-setup/). Common package-manager commands install the latest available release rather than necessarily 0.44.0:

```shell
# macOS or Linux with Homebrew
brew install jj

# Windows
winget install jj-vcs.jj

# From crates.io; needs Rust 1.88 or newer
cargo install --locked --bin jj jj-cli
```

Verify rather than assume the versions:

```shell
jj --version
git --version
```

Expected `jj` output begins with `jj 0.44.0`. Configure your identity if needed:

```shell
jj config set --user user.name "Your Name"
jj config set --user user.email "you@example.com"
```

Create a disposable, colocated repository. Both `.jj` and `.git` will exist, and both tools share the working copy:

```shell
rm -rf /tmp/learn-jj
jj git init /tmp/learn-jj
cd /tmp/learn-jj
jj status
git status
```

On Windows, choose an empty temporary directory and run `jj git init <path>` there instead of using `rm` and `/tmp`.

## 5. The native mental model

Start with these objects and actions, not Git command equivalents.

```text
                    rewrite
stable change ID ─────────────▶ new commit ID
       │                              │
       │ identifies an evolving idea │ identifies one immutable version
       └──────────────────────────────┘

parent commit ◀── working-copy commit (@) ──▶ next empty change via `jj new`
```

1. **Your working copy is a commit.** `@` names the working-copy commit and `@-` names its parent or parents. Most `jj` commands first snapshot file-system changes into `@`. There is no separate index.
2. **A change can evolve.** Rewriting a revision produces a new Git-compatible commit ID but normally preserves its Jujutsu change ID. Prefer change IDs when referring to evolving work.
3. **A new commit starts work; it does not finish work.** `jj new` creates a new working-copy commit. `jj commit -m …` is convenient shorthand that describes the current commit and starts a new one.
4. **History editing is ordinary.** Commands rewrite the selected commits and automatically rebase descendants. Immutable revisions, normally trunk and its ancestors, protect shared history.
5. **Names are optional until exchange.** A bookmark is a movable name like a Git branch, but there is no active or checked-out bookmark. Creating a child does not advance a bookmark automatically.
6. **Conflicts are data.** A rebase or merge may complete while recording a conflict in a commit. There is no interrupted rebase to continue.
7. **Repository operations are versioned.** `jj op log` records whole-repository state. `jj undo`, `jj op revert` and `jj op restore` recover operations, not only individual refs.

### Transfer map from Git

| Known Git concept | Jujutsu concept | Transfer type | What transfers | Operational difference and likely error | Analogy exit point |
| --- | --- | --- | --- | --- | --- |
| Commit | Commit plus change | Partial analogy | Snapshot, parents, author and message | A change ID survives rewrites while commit ID changes; treating both as hashes loses the stable handle | Identify an evolving change without mentioning Git |
| Working tree + index + `HEAD` | Working-copy commit `@` | Negative transfer | Files still represent checked-out content | No index; nearly every command snapshots files into `@`; waiting to “stage” is unnecessary | Predict `jj status` and `jj diff` directly |
| `git commit` | `jj describe`, `jj new`, `jj commit` | Weak analogy | Described snapshots form history | `jj new` begins the next change; “commit means finish” reverses the timing | Choose `new`, `describe` or `commit` by intended state transition |
| Branch | Bookmark | Partial analogy | Named movable ref, mapped to a Git branch | No current bookmark and no automatic movement when adding descendants | Place a bookmark explicitly for exchange |
| Revision expressions | Revsets | Direct transfer with extensions | IDs, ancestry and set operations | `A..B` transfers, but revsets are a full set language; unquoted operators may be parsed by the shell | Describe the selected set before running a command |
| Interactive rebase | Direct rewrite plus descendant rebasing | Negative transfer | History can be reorganized | No rebase todo list for common edits; editing an old change rewrites descendants automatically | Select the target change and desired transformation directly |
| Conflicted rebase state | Conflict stored in a commit | Negative transfer | Resolve file content and verify | The operation completes; looking for `--continue` applies the wrong model | Find `conflicts()` and repair the conflicted change |
| Reflog | Operation log and evolution log | Partial analogy | Earlier state remains inspectable | Operation log covers repository-wide operations; `jj evolog` tracks versions of one change | Choose operation recovery or change-content recovery from evidence |

## 6. Lesson 1: create evolving changes

**Orienting problem:** You have started a feature, but “save a commit at the end” is the wrong timing model. What records your edits now, and what starts the next unit of work?

### Retrieve before acting

From Git, recall what object `HEAD` identifies and where unstaged bytes live. Now predict: after editing a file and running `jj status`, does `@` get a new change ID, a new commit ID, both or neither?

### Worked example

```shell
printf 'Serve tea\n' > plan.txt
jj status
jj describe -m "Add initial plan"
jj log -r '@ | @-'

printf 'Use a warmed pot\n' >> plan.txt
jj status
jj diff --git
jj new -m "Document timing"
printf 'Steep for four minutes\n' > timing.txt
jj status
```

Read the state after each command:

- The first `jj status` snapshots `plan.txt` into `@`.
- `jj describe` rewrites `@`: its change ID stays stable and its commit ID changes.
- The second edit again rewrites the same change on the next Jujutsu command.
- `jj new` makes “Document timing” the new `@`; “Add initial plan” becomes `@-`.
- `timing.txt` belongs to the new working-copy change without `add`.

Run `jj log -r '::@'` and identify the virtual root, both described changes and `@`.

### Faded practice

Without copying the worked steps:

1. Finish “Document timing” and start an empty change named “Add serving notes”.
2. Add `serving.txt` to that change.
3. Show only the current change and its parent.
4. Predict which IDs change if you append a line and run `jj diff`; then test.

**Feedback after your attempt:** Use `jj new -m "Add serving notes"` to start the third change and `jj log -r '@ | @-'` to inspect two revisions. The current change ID should remain stable across the appended edit; the commit ID changes. If you reached for `git add`, correct the model: tracked working-copy content is already part of `@` when Jujutsu snapshots it.

## 7. Lesson 2: revise a stack directly

**Orienting problem:** A review asks you to add a line to the first change in your three-change stack. Git habits suggest fixup commits and interactive rebase. Jujutsu lets you address the target change directly.

### Predict

Before running anything, draw this graph and mark what must be rewritten if “Add initial plan” changes:

```text
Add initial plan ── Document timing ── Add serving notes (@)
```

### Worked choice

Two valid workflows serve different intentions:

- `jj edit <revision>` makes that revision the working-copy commit. Use it when you want to keep editing the target directly.
- Make a fix in a child, inspect its isolated diff, then `jj squash --into <revision>` to move content to the target. Use it when review before incorporation matters.

Use the second workflow:

```shell
printf 'Check water temperature\n' >> plan.txt
jj diff --git
jj squash --into 'subject(exact:"Add initial plan")' plan.txt
jj log -r '::@'
jj diff -r 'subject(exact:"Add initial plan")' --git
```

`jj squash --into` moves the selected path's current-change diff into the target. Descendants rebase automatically. Their change IDs remain stable, but their commit IDs change because their parent chain changed.

### Independent practice

The serving change accidentally contains one timing line and one serving line. Produce this final responsibility split:

- “Document timing” owns all timing content.
- “Add serving notes” owns only serving content.

Use `jj diff -r <revision>` to inspect each change. Choose one:

- `jj squash --into <target> <paths>` when whole paths align with the target;
- `jj squash -i --into <target>` when only selected hunks align; or
- `jj split` when one change should become sequential changes.

Explain your choice in one sentence before running it. The success evidence is the diff of each revision, not merely a clean `jj status`.

**Optional depth:** `jj absorb -i` can distribute selected working-copy hunks to recent commits that last changed those lines. It leaves ambiguous hunks in the source. Learn direct selection first; automation is safer once you can verify its decisions.

## 8. Lesson 3: select revisions with revsets

A revset describes a set in the revision graph. Quote expressions in the shell.

| Expression | Meaning |
| --- | --- |
| `@` | Current working-copy commit |
| `@-`, `@--` | Parent, then grandparent |
| `::@` | `@` and all ancestors, including virtual root |
| `trunk()..@` | Ancestors of `@` that aren't ancestors of trunk |
| `A::B` | Descendants of A that are also ancestors of B, including endpoints |
| `A..B` | Ancestors of B excluding ancestors of A; same set meaning as Git |
| `mine() & mutable()` | Your mutable revisions |
| `conflicts()` | Revisions containing conflicts |
| `bookmarks() | tags()` | Revisions named by local bookmarks or tags |

Operators bind in this order: postfix (`-`, `+`), ranges (`::`, `..`), complement `~`, intersection/difference (`&`, infix `~`), then union `|`. Use parentheses when your reader would otherwise need to remember precedence.

### Predict, run, explain

For each expression, write the expected change descriptions before running it:

```shell
jj log -r '@-'
jj log -r 'root()::@'
jj log -r 'mine() & mutable() & ~empty()'
```

Then answer:

1. Why can `jj log -r 'A..B'` include a revision not on an ancestry path from A to B?
2. Which expression means the actual ancestry path including A and B?
3. Why might a command such as `jj edit 'mine()'` fail even when the revset is valid?

**Check after attempting:** `A..B` is a set difference, not a path; use `A::B` for descendants of A that are ancestors of B. `edit` needs exactly one revision, while `mine()` may select many.

### Mixed practice

Write, then execute, revsets for:

1. non-empty mutable revisions by you;
2. all revisions between trunk and your working copy, including trunk;
3. revisions not yet on any remote bookmark; and
4. conflicted revisions, if any.

The answer key includes one valid expression for each.

## 9. Lesson 4: use bookmarks only where names matter

Bookmarks are named pointers mapped to Git branches. They follow a revision when Jujutsu rewrites it, but they do not advance merely because you create a child. There is no checked-out bookmark.

### Local guided practice

```shell
jj bookmark create tea-plan -r @
jj bookmark list
jj new -m "Try alternate garnish"
jj log -r 'tea-plan | @'
```

Predict first: after `jj new`, which revision does `tea-plan` name? It remains on the revision where you created it. Move it explicitly only if the new change belongs in the published stack:

```shell
jj bookmark move tea-plan --to @
```

### Remote workflow

On a real clone, use:

```shell
jj git fetch
jj bookmark list --all
jj new trunk()
# create and describe one or more changes
jj git push -c @-
```

`jj git push -c @-` pushes the selected change and creates a generated bookmark if needed. For a deliberate name:

```shell
jj bookmark create tea-plan -r @-
jj git push --bookmark tea-plan
```

When collaborating on an existing remote bookmark:

```shell
jj bookmark track tea-plan --remote=origin
jj git fetch --remote origin
```

Tracked remote bookmarks propagate fetched movement to the same-named local bookmark. A push checks the remote against Jujutsu's last-seen position, much like `git push --force-with-lease`, and refuses unsafe or conflicted updates.

> **Version warning:** Examples using `jj git push --allow-new` are stale for 0.44.0; that removed option is unnecessary. Also, `jj git push --all` now includes tracked tags as well as bookmarks. Prefer explicit scope while learning.

### Discrimination check

Choose and justify the action:

1. Start anonymous local work from the latest default remote line.
2. Publish the parent of an empty working-copy change without choosing a name.
3. Keep following a colleague's existing `review` bookmark.
4. Put your existing local bookmark at the current change.

Do not check syntax first. Name the desired state transition, then use `jj help bookmark` or `jj help git push` to confirm syntax.

## 10. Lesson 5: debugging and safe recovery lab

This lab creates a conflict deliberately. Use a new disposable repository so selectors are deterministic.

### Build two conflicting changes

```shell
cd /tmp
rm -rf jj-recovery-lab
jj git init jj-recovery-lab
cd jj-recovery-lab

printf 'one\n' > story.txt
jj describe -m "Base"

jj new -m "Left"
printf 'left\n' > story.txt

jj new 'subject(exact:"Base")' -m "Right"
printf 'right\n' > story.txt
```

Before the next command, draw the graph. Then merge the two revisions by creating a working-copy change with both as parents:

```shell
jj new 'subject(exact:"Left")' 'subject(exact:"Right")' -m "Merge both"
jj status
jj log -r 'conflicts() | @'
```

The command succeeds and `@` contains a two-sided conflict. There is no merge or rebase to continue.

### Diagnose before repairing

1. Inspect `jj status` and `jj log -r 'conflicts()'`.
2. Read `story.txt`. Jujutsu materializes labelled conflict markers.
3. State the hypothesis: both parents replaced the same base line, so automatic merge cannot choose a result.
4. Test the hypothesis with `jj diff --from 'subject(exact:"Base")' --to 'subject(exact:"Left")'` and repeat for “Right”.

Resolve only after the evidence supports the hypothesis:

```shell
printf 'left + right\n' > story.txt
jj status
jj log -r 'conflicts()'
```

Success means `status` has no unresolved-conflict warning and `conflicts()` selects nothing. If using a merge tool instead, run `jj resolve`; inspect with `jj diff` afterwards.

### Inject and recover an operation mistake

Accidentally abandon “Right”, inspect the consequence, then recover:

```shell
jj abandon 'subject(exact:"Right")'
jj status
jj op log -n 5
jj undo
jj log -r 'subject(exact:"Right")'
jj op log -n 5
```

`jj undo` reverses the most recent operation. For a non-latest mistake, inspect operations with `jj op log -p`, preview historical state with `jj --at-op=<operation-id> log`, then choose:

- `jj op revert <operation-id>` to revert one operation while retaining later work; or
- `jj op restore <operation-id>` to restore repository state to that operation.

Use `jj evolog -r <change>` when the repository graph is right but you need an earlier version of one evolving change. This distinction is the recovery decision: operation history answers “what happened to the repository?”, while evolution history answers “how did this change evolve?”

## 11. Independent transfer project

Do this in a fresh repository without following lesson commands line by line. You may use `jj help` and the official documentation after making each initial choice.

### Scenario

Build a three-change stack for a tiny command-line program:

1. add a function that formats a greeting;
2. add tests in a second change; and
3. add usage documentation in a third change.

Then complete these changed-context requirements:

1. A reviewer asks you to add punctuation handling to the first change. Amend that change directly or move an isolated fix into it. Explain why you chose the method.
2. One test was accidentally added to the documentation change. Move only that test to the test change and verify every revision's diff.
3. Write a revset that selects your non-empty mutable stack but not the empty working-copy commit. Explain the set, not its punctuation.
4. Place a named bookmark on the publishable head. Show that creating a new private child doesn't advance it.
5. Cause a safe, local mistake by abandoning the test change. Diagnose the rewritten graph from `jj log` and recover it through the operation log.
6. Create a conflicting alternative to the greeting change, merge the alternatives, diagnose the conflicting inputs and resolve them. Do not use a `--continue` command.

### Assessment rubric

| Dimension | Meets criterion |
| --- | --- |
| State model | Correctly explains `@`, change ID versus commit ID, and why descendants rewrite |
| Stack quality | Three responsibilities are visible in revision-level diffs; no accidental content remains |
| Selection | Revset selects exactly the intended work and the explanation matches graph-set semantics |
| Exchange boundary | Bookmark is explicitly placed and its non-advancement is demonstrated |
| Diagnosis | Evidence precedes repair; explanation identifies competing inputs or mistaken operation |
| Recovery | Restored revisions and conflict-free state are verified, not assumed |

Passing requires all six dimensions. Syntax mistakes are acceptable if you use help, correct them and leave evidence of the intended final state.

## 12. Retrieval and misconception checks

Answer without notes. Mix explanation and production rather than selecting from options.

1. You edit a file and run `jj log`. What object is updated, and which identifier should remain stable?
2. Why doesn't `jj new` advance a bookmark?
3. Produce the revset for the parent of the working copy and for the ancestry path from trunk through the working copy.
4. A rebase reports conflicts but returns successfully. What state are you in, and what should you inspect?
5. Contrast `jj undo`, `jj op revert <id>` and `jj op restore <id>`.
6. You need to fix two unambiguous lines in different changes in a stack. Compare direct `squash --into` with `absorb -i`.
7. Why can frequent mutating Git commands in a colocated workspace be confusing even though colocation supports both tools?
8. Your Git instinct says “stage half, commit, then stage the rest”. Produce a native Jujutsu plan.

### Misconceptions to commit to before revealing the correction

- **“The working copy isn't committed until `jj commit`.”** Predict what `jj status` shows after an edit.
- **“A bookmark is my current branch.”** Predict its target after `jj new`.
- **“A successful rebase has no conflicts.”** Predict `jj log -r 'conflicts()'` after a conflicting rewrite.
- **“The change ID is another abbreviation of the Git hash.”** Predict both IDs after `jj describe`.
- **“Undo means reset the current pointer.”** Predict whether abandoning two revisions and moving a bookmark can be recovered as one operation.

## 13. Answer key and explanatory feedback

Attempt the relevant prompt before expanding an answer.

<details>
<summary>Lesson 3 mixed practice</summary>

1. `mine() & mutable() & ~empty()` intersects authorship and mutability, then removes empty revisions.
2. `trunk()::@` selects descendants of trunk that are ancestors of `@`, including endpoints. It can be empty if trunk isn't an ancestor of `@`.
3. `remote_bookmarks()..` selects revisions that aren't ancestors of any remembered remote bookmark. To limit the result to your current line, use `remote_bookmarks()..@`.
4. `conflicts()` selects visible revisions containing conflicts.

If your expression returned extra revisions, inspect the graph and identify whether you needed an intersection (`&`), set difference (`~`) or ancestry-path range (`::`). Don't fix it by adding individual IDs.
</details>

<details>
<summary>Lesson 4 discrimination check</summary>

1. `jj git fetch`, then `jj new trunk()`. `trunk()` resolves the configured default line.
2. `jj git push -c @-`. The `-c`/`--change` form can generate a bookmark for the selected change.
3. `jj bookmark track review --remote=origin`, followed by `jj git fetch --remote origin` when you want the latest remote state.
4. `jj bookmark move <name> --to @`. Use `create` instead if it doesn't exist.

The key discrimination is whether you are selecting a base, publishing a change, establishing remote tracking or moving a local name.
</details>

<details>
<summary>Retrieval and misconception checks</summary>

1. The next Jujutsu command snapshots the files by rewriting working-copy commit `@`. Its change ID normally remains stable; its commit ID changes.
2. A bookmark is an explicit named pointer, not an active line that follows new children. It follows rewrites of its target, not arbitrary descendant creation.
3. `@-` selects the parent or parents. `trunk()::@` selects the inclusive ancestry path.
4. The operation completed and stored conflicts in revisions. Inspect `jj status`, `jj log -r 'conflicts()'`, the file markers and relevant input diffs; resolve in a change rather than looking for `rebase --continue`.
5. `undo` reverses the latest operation; `op revert` reverses a selected operation while preserving later operations; `op restore` returns the whole repository view to a selected operation.
6. Direct squash is more predictable when you know each destination. `absorb -i` can distribute selected hunks by line history, but leaves ambiguous hunks for manual placement. Verify revision-level diffs either way.
7. Automatic import/export keeps views synchronized, but Git may attach `HEAD` to branches, use an ignored index or create in-progress states that Jujutsu doesn't model. Prefer read-only Git tools and Jujutsu for mutation while learning.
8. Put all work in the working-copy commit, then use `jj split` interactively or by paths. This replaces index choreography with two real changes that can still be rewritten.

Misconception corrections: `jj status` snapshots edits into `@`; bookmarks don't automatically advance; conflicts can be committed data after a successful operation; change and commit IDs have different stability; the operation log can recover a whole multi-object repository operation.
</details>

## 14. Spaced review and delayed retention

These intervals are a practical schedule, not a universal optimum. Widen or shorten them so retrieval remains effortful but achievable.

| When | Closed-note retrieval | Changed-context performance |
| --- | --- | --- |
| End of each session | Draw the object model and write three commands or revsets from memory | Explain one error you made using state evidence |
| 1 day later | Answer checks 1–5 without notes; rate confidence first | Build a two-change stack in a different language or file layout |
| 3–4 days later | Reproduce bookmark and recovery decisions from prompts only | Repair a deliberately misplaced hunk and an abandoned revision |
| 1–2 weeks later | Explain all negative-transfer rows without Git command translation | Complete the transfer project or a real low-risk task; consult docs only after an initial plan |

Compare confidence with actual performance. Revisit the smallest failed model or procedure, perform a similar but non-identical task, then schedule another delayed check. One successful, immediate run is evidence of current performance, not durable learning.

Reusable retrieval prompts:

- Draw the relationship among file-system state, `@`, change ID and commit ID.
- Given a graph, write a revset before writing a command.
- Given an intended edit, choose `edit`, `squash`, `split` or `absorb` and justify the boundary.
- Given an error, name the evidence that distinguishes operation recovery from change evolution.

## 15. Sources, version and test status

Technical claims use official, version-pinned Jujutsu sources unless noted. Accessed 22 August 2026:

- [Jujutsu 0.44.0 release](https://github.com/jj-vcs/jj/releases/tag/v0.44.0): exact version, release date and release changes.
- [Installation and setup, v0.44.0](https://docs.jj-vcs.dev/v0.44.0/install-and-setup/): supported installation and initial configuration.
- [Official tutorial, v0.44.0](https://docs.jj-vcs.dev/v0.44.0/tutorial/): working-copy commits, changes, basic revsets, conflicts, rewriting and undo.
- [Jujutsu for Git experts, v0.44.0](https://docs.jj-vcs.dev/v0.44.0/git-experts/): index alternatives, direct history editing, operation log, evolution log and absorb.
- [Working copy](https://docs.jj-vcs.dev/v0.44.0/working-copy/), [bookmarks](https://docs.jj-vcs.dev/v0.44.0/bookmarks/), [conflicts](https://docs.jj-vcs.dev/v0.44.0/conflicts/) and [operation log](https://docs.jj-vcs.dev/v0.44.0/operation-log/): native object and recovery models.
- [Revsets, v0.44.0](https://docs.jj-vcs.dev/v0.44.0/revsets/): operators, functions, precedence and range semantics.
- [Git compatibility, v0.44.0](https://docs.jj-vcs.dev/v0.44.0/git-compatibility/): colocation, automatic synchronization and limitations.
- [GitHub workflow, v0.44.0](https://docs.jj-vcs.dev/v0.44.0/github/): generated and named bookmark push workflows.
- [Jujutsu 0.44.0 changelog](https://docs.jj-vcs.dev/v0.44.0/changelog/#0440-2026-08-05): removed options and current tag, `run`, revset and `absorb` behaviour.

**Tested:** The repository initialization, change-ID stability, stacked changes, revset selectors, bookmarks, two-parent conflict, manual resolution, `abandon`, operation log and `undo` examples were run on Linux x86-64 with `jj 0.44.0-af45d57de7163cc5f17f3df178a31577e4951ea3` and Git 2.55.0. Run [`scripts/verify-examples.sh`](scripts/verify-examples.sh) to repeat the non-interactive checks with your installed `jj`. Interactive editors and network push examples were checked against official v0.44.0 documentation but not executed against a shared remote.

**Confidence:** High for core local workflows and syntax tested on 0.44.0; high for remote semantics documented for 0.44.0; moderate for platform-specific shell ergonomics outside Linux because those commands were not run on macOS or Windows.

Instructional design applies retrieval, worked-example fading, feedback, mixed discrimination and delayed transfer based on established research syntheses. These choices support learning on average under relevant conditions; they do not guarantee transfer for a particular learner. Starting points include [Dunlosky et al. (2013)](https://doi.org/10.1177/1529100612453266), [Rowland (2014)](https://doi.org/10.1037/a0037559), [Brunmair and Richter (2019)](https://doi.org/10.1037/bul0000209), [Atkinson et al. (2000)](https://doi.org/10.3102/00346543070002181), [Shute (2008)](https://doi.org/10.3102/0034654307313795) and [How People Learn II (2018)](https://doi.org/10.17226/24783).

## 16. Maintainer evaluation checklist

Before updating or publishing this guide:

- [ ] Pin the newest stable `jj` version and compare its changelog with 0.44.0.
- [ ] Run `scripts/verify-examples.sh` with that exact version.
- [ ] Re-test interactive and remote commands changed by the release notes.
- [ ] Confirm every outcome still has aligned practice and performance evidence.
- [ ] Check that prompts require an overt attempt before answers.
- [ ] Check that examples fade support and recur in delayed, mixed practice.
- [ ] Preserve misconception checks, state-based diagnosis, safe recovery and novel transfer.
- [ ] Validate heading order, link purpose, code-block labels and non-colour communication.
- [ ] Pilot with representative Git users; record observed errors, delayed performance and resulting revisions.
- [ ] Treat satisfaction as usability evidence, not proof of learning.

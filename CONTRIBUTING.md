# Contributing

We would love for you to contribute to **KoliBri**and help make it even better than it is today! As a contributor, we ask that you follow the following guidelines:

- [Contributing](#contributing)
  - [Code of Conduct](#code-of-conduct)
  - [Questions and problems](#questions-and-problems)
  - [Report an error](#report-an-error)
  - [Further development](#further-development)
    - [Git flow](#git-flow)
    - [Pull Request Guidelines](#pull-request-guidelines)
    - [Developing](#developing)
    - [Develop new component](#develop-new-component)
    - [Switching between branches](#switching-between-branches)
    - [Back porting to older Major-Versions](#back-porting-to-older-major-versions)
    - [Snapshot Testing for Visual Changes](#snapshot-testing-for-visual-changes)
      - [How to Update Snapshots](#how-to-update-snapshots)

## Code of Conduct

Help us keep **KoliBri** open and inclusive. Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Questions and problems

Please do not create issue tickets for general support questions. We want to use the ticket system for tracking bug reports and feature requests.

Instead, we recommend first checking [Stack Overflow](https://stackoverflow.com/questions/tagged/kolibri) to see whether someone else has already solved the question or problem. You can also create new questions with the tag “hummingbird”.
To save your time and ours, we will close all general questions in the ticket system and redirect those asking to Stack Overflow.

If you would like to contact us, please send us an email to [kolibri@itzbund.de](mailto:kolibri@itzbund.de).

## Report an error

If you find an error in the source code, you can report it to our ticket system.

It would be even better if you suggested a solution to us as a pull request.

## AI-assisted contributions

Contributions created in whole or in part with AI tools are welcome — under the same quality bar as any other change. If your contribution contains a non-trivial AI share (substantial code, logic, or documentation produced by AI tools), you must:

- **Sign the CLA.** The CLA (v1.1) includes an AI chapter covering the right to submit AI-generated content and your full responsibility for it. Signatures from previous CLA versions do not carry over — every contributor signs the current version once. See [docs/CLA.md](docs/CLA.md).
- **Disclose the AI share.** State the tool and model in the pull request description, or per commit as an `Assisted-by: <tool>:<model>` trailer.
- **Review and test everything yourself.** Submit only output you have read, understood, and tested. AI-generated code meets the same security and test standards as any other change.
- **Respond as a human.** Reviewer feedback must be answered by you, not pasted through an AI.

Pull requests that do not disclose a non-trivial AI share may be closed without review. Unsolicited drive-by submissions without a signed CLA are closed without response after 14 days.

## Further development

You can request new features by submitting an issue to our ticket system. If you would like to implement a new function, please note the following steps for further action:

- It is helpful to read the KoliBri [architecture concept](https://public-ui.github.io/docs/concepts/architecture) before implementing.
- For major innovations, please create a ticket with the description of the new function.
- For small innovations, you can offer and justify the implementation directly as a pull request.

Also see our guides, recommendations and HowTos here [Docs](./docs)

### Git flow

We work according to the Git flow: https://medium.com/android-news/gitflow-with-github-c675aa4f606a

### Pull Request Guidelines

When creating a pull request, please follow these guidelines:

- **PR Title:** The pull request title must follow the [Conventional Commits](https://www.conventionalcommits.org/) specification. This is enforced by automated validation in our CI pipeline.
- **PR Title Format:** `<type>: <description>` or `<type>(<scope>): <description>`
- **Allowed Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`
- **Description:** The description must start with a letter (lowercase or uppercase) and clearly explain the change.

**Examples of valid PR titles:**

- `feat: add new button component`
- `fix: resolve navigation issue on mobile devices`
- `docs: update installation instructions`
- `refactor(components): simplify input validation logic`
- `test(visual-tests): Axe-Verstöße wieder als Build-Breaker auswerten`

**Examples of invalid PR titles:**

- `Add new feature` (missing type prefix)
- `feat: 1st feature` (description must start with a letter)
- `feature: add new button` (invalid type, should be `feat`)

### Developing

1. For contributing, you need a [GitHub account](https://github.com/login)
2. Fork [our repository](https://github.com/public-ui/kolibri) on GitHub
3. Open your preferred command line interface
4. Clone the forked repository via HTTPS to your local machine. The VS Code GitHub extension can handle authentication.
5. Navigate the project root directory
6. Create a new branch for your changes
7. Install Node.js version 22
8. [Install PNPM](https://pnpm.io/installation) on you local machine
9. Follow the [daily workflow](#daily-workflow) below

Run ESLint across the repository with `pnpm lint` (or `pnpm lint:eslint` to invoke ESLint directly); the configuration lives in `packages/*/eslint.config.cjs`. Formatting is handled by Prettier via `pnpm format`, so run format first to keep ESLint focused on code-quality rules rather than style drift.

### Daily workflow

Every package in the monorepo builds itself, and dependents always consume the built output of the
packages they reference. The chain is kolicons → components → adapters → themes → sample →
presentation. The order comes from the workspace dependencies: `pnpm -r build` builds every package
exactly once, topologically sorted, and no package's build builds another package. No `dev` or
`preview` script builds anything for you, so the workflow is always the same:

```bash
git pull
pnpm i
pnpm -r build

# One terminal per package you are changing
pnpm --filter @public-ui/components dev
pnpm --filter @public-ui/theme-default dev

# The app to look at, http://localhost:9191
pnpm --filter @public-ui/presentation dev
```

Then work on the code: each watcher rebuilds its own package and the presentation app reloads.

- A `dev` script exists in `@public-ui/components`, every theme package (`@public-ui/theme-bwst`,
  `-default`, `-desy`, `-ecl`, `-kern`) and `@public-ui/mcp`. Packages without one, such as the
  adapters or the icons, are rebuilt with `pnpm --filter <package> build` after a change.
- Never run a build while a watcher is active. `pnpm -r build`, `pnpm build:deps` and the
  components `build` start with `pnpm clear` and delete the output the watcher owns. Stop the
  watchers, build, then start `dev` again.

### VS Code Setup

We recommend using [Visual Studio Code](https://code.visualstudio.com/):

- Install the Prettier and ESLint extensions.
- Enable "Format on Save" in your settings.

### Tests

All tests run via GitHub Actions when you open a pull request. Monitor them under the **Actions** tab.

#### E2E tests (Playwright)

The Playwright tests of the components live next to the components as `*.e2e.ts` files (e.g. `packages/components/src/components/badge/badge.e2e.ts`). Run a single file or test from `packages/components`; the arguments are passed on to `playwright test`:

```bash
cd packages/components

pnpm test:e2e src/components/badge/badge.e2e.ts              # one file
pnpm test:e2e src/components/badge/badge.e2e.ts -g "title"   # one test by (part of) its title
pnpm test:e2e src/components/badge/badge.e2e.ts:42           # one test by line number
```

Useful flags: `--headed` (visible browser), `--ui` (Playwright UI mode), `--debug` (inspector). After a run, `pnpm exec playwright show-report` opens the HTML report.

### Develop new component

Refer to [new component](docs/tutorials/NEW_COMPONENT.md) tutorial.

### Switching between branches

After a branch switch, dependencies and build output may no longer match the code. Stop all
watchers and repeat the [daily workflow](#daily-workflow) from `pnpm i` on: reinstall, build
everything, then start `dev` in the packages you are working on.

### Back porting to older Major-Versions

By default, development is carried out in the `development` branch for the following version. However, if it becomes necessary to provide an issue for an older major release, such as version 1.x.x, the code change must also be merged into the corresponding release branch. In this case, it would be the `release/1` branch. It is important that the branch that was created from the `develop` is not merged into the release branch, as otherwise the next patch version will receive all the changes from the current development status.
The simplest procedure is therefore to create a new branch from the release branch (e.g. `release/1`) and transfer the individual commits of the feature branch from the `develop` to the new branch using cherry-picking. This branch can then be merged into the release branch as normal with a new pull request.

### Visual Review for Visual Changes

The Continuous Integration (CI) pipeline takes screenshots of the React sample app in every theme and compares them with the baseline of the base branch. The screenshots are **not** stored in git: every push to `develop`, `main` and `release/*` that can change a screenshot publishes them as the artifact `visual-baseline-<package>`, and a pull request compares against the artifact of the commit it is merged with, or of the nearest earlier commit that has one.

When you introduce visual modifications to components, themes or the React sample app:

1. The `visual-tests (<package>)` jobs report the differences. That is expected – there is nothing to regenerate or commit.
2. The bot comment **📸 Visual Review** on the pull request links the review page (`https://public-ui.github.io/kolibri/visual/?pr=<number>`), where every changed, added and removed screenshot can be inspected side by side, with a slider, as onion skin or as diff.
3. A reviewer with write access approves (or rejects) the screenshots there – directly with a fine-grained GitHub token, or by pasting the generated comment on the pull request, as a comment or as the text of a review. The commit status **Visual Review** turns green once everything is approved; approvals are bound to the screenshot content and survive later pushes that do not change the screenshot again.

The full process is described in [docs/visual-review.md](docs/visual-review.md).

#### Running the visual tests locally

```bash
pnpm snapshots:pull                          # download the current develop baseline into the snapshot folders (needs `gh auth login`)
pnpm --filter @public-ui/theme-default test  # compare; the result is written to packages/themes/default/visual-report/
pnpm test:update:docker default              # regenerate a baseline locally in the pinned Playwright container
```

Screenshots are platform specific (font rendering), so only the Docker variant produces files that match the CI.

#### Text snapshots of the unit tests

The `__snapshots__` files of the unit tests (components, hydrate, hydrate-server) stay in git. Update them with `pnpm test:update:unit`, or run the `03 - Update Snapshots` action on your branch:

```bash
gh workflow run update-snapshots.yml -r `git rev-parse --abbrev-ref HEAD`
```

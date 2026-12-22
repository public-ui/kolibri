# @public-ui/visual-review-gitlab

Visual review of Playwright screenshots in GitLab merge requests:

- **No screenshots in git.** The screenshots of protected branches live in the package registry of the project.
- **No deployed page.** The review page is one HTML file in the artifacts of the merge request pipeline and opens from the file system.
- **A gate for the merge.** The job `visual-gate` passes once a listed reviewer approved every changed screenshot.

The review page, the comment format and the approval rules are those of the [KoliBri Visual Review](../../../docs/visual-review.md).

## In one picture

```
push to a protected branch ──► visual-baseline ──► package registry: visual-baseline/<commit>

merge request ──► visual-compare   takes the screenshots, compares them with the baseline of the
                                   base commit and stores the review page as an artifact
              ──► visual-gate      reads the review comments of the merge request

reviewer ──► downloads the artifact, opens visual-review/index.html, approves or rejects,
             copies the comment into the merge request and retries visual-gate
```

## Requirements

- Playwright 1.50 or newer (`--update-snapshots=all`) and Node.js 22 or newer
- a runner with the Docker executor that can pull the Playwright image
- the package registry enabled in the project
- a GitLab version whose job token may read merge request notes (see _CI/CD job token_ in the documentation of your instance)

All tiers of GitLab work.

## Set-up

1. **Install the package.** It is not published on npm. Pack it in this repository and make the archive available to the project, for example in its repository or its package registry:

   ```bash
   pnpm --filter "@public-ui/visual-review-gitlab..." build
   ```

   ```bash
   pnpm --filter @public-ui/visual-review-gitlab pack
   ```

2. **Point Playwright at the snapshot folder** in `playwright.config.ts`. Platform and browser version come from the image, so the path needs no `{platform}`:

   ```ts
   export default defineConfig({
   	snapshotPathTemplate: '.visual-snapshots/{projectName}/{testFilePath}/{arg}{ext}',
   });
   ```

   The path is relative to the folder of the configuration file, which must be the project root.

3. **Ignore the generated files** in `.gitignore` and delete the committed screenshots:

   ```
   .visual-results.json
   .visual-snapshots/
   visual-review/
   ```

4. **Name the reviewers** in `.gitlab/visual-reviewers`, one user name per line. The gate reads the file from the target branch, so merge it before the first review.

5. **Include the template.** Copy `gitlab/visual-review.gitlab-ci.yml` from the package to `.gitlab/` and set the image to the Playwright version of the project:

   ```yaml
   include:
     - local: .gitlab/visual-review.gitlab-ci.yml

   variables:
     VISUAL_IMAGE: 'mcr.microsoft.com/playwright:v1.65.1-noble'
   ```

   The jobs use the stage `test` and need merge request pipelines. A project with `workflow: rules` must allow `$CI_PIPELINE_SOURCE == "merge_request_event"`.

6. **Turn on the gate**: _Settings → Merge requests → Pipelines must succeed_.

Until the target branch contains the set-up, there is nothing to compare with: the first merge request shows every screenshot as added.

## Settings

CI variables, all optional except `VISUAL_IMAGE`:

| Variable                 | Default                                                           | Meaning                                                                        |
| ------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `VISUAL_IMAGE`           | –                                                                 | Playwright image, same version as `@playwright/test`                           |
| `VISUAL_PREPARE`         | `npm ci`                                                          | Prepares a fresh checkout: dependencies and, if the tests need it, the build   |
| `VISUAL_TEST_COMMAND`    | `npx playwright test --update-snapshots=all --reporter=line,json` | Takes the screenshots; the reporter `json` is required, add a filter as needed |
| `VISUAL_THRESHOLD`       | `0.2`                                                             | Colour tolerance per pixel, 0 to 1 – as `threshold` of Playwright              |
| `VISUAL_MAX_DIFF_PIXELS` | `0`                                                               | Number of differing pixels that still counts as unchanged                      |
| `VISUAL_SNAPSHOT_DIR`    | `.visual-snapshots`                                               | Folder of `snapshotPathTemplate`; **every run empties it**                     |
| `VISUAL_REPORT_DIR`      | `visual-review`                                                   | Folder of the review page; the template has to publish the same path           |
| `VISUAL_REVIEWERS_FILE`  | `.gitlab/visual-reviewers`                                        | List of the reviewers on the target branch                                     |
| `VISUAL_PACKAGE`         | `snapshots`                                                       | Group name on the review page, kebab-case                                      |
| `VISUAL_KEEP_DAYS`       | `90`                                                              | Age after which `visual-baseline-prune` deletes a baseline                     |

The tolerances of `toHaveScreenshot` have no effect, because the comparison happens outside Playwright.

## Reviewing

1. Open **Visual Review** in the merge request widget, download the artifact and **unpack it** – inside the ZIP the page finds no images. On an instance with GitLab Pages the page also opens directly from the artifact browser.
2. Open `visual-review/index.html`, approve (`a`) or reject (`r`) each screenshot.
3. Select _Copy comment for the merge request_ and post it on the merge request.
4. Retry the job `visual-gate`.

Approvals bind to the content of a screenshot: a later push reopens only what it changes. The newest comment of a reviewer replaces the earlier ones. The browser keeps the draft, so a reviewer who continues on the same computer keeps the earlier decisions.

A failed test cannot be approved: the gate stays red until all tests of the capture run pass.

## Baselines

- A merge request is compared with the commit it is based on, not with the tip of the target branch. Changes others merged meanwhile never show up as differences.
- When that commit has no published baseline, `visual-compare` captures it in the same job. This takes about twice as long. The review page shows a warning.
- To limit storage, add a pipeline schedule with the variable `VISUAL_PRUNE=true`, owned by a maintainer.

## Limits

- **Trust:** the jobs run the pipeline definition and the code of the merge request. An author can change either, so the gate makes visual changes visible, but does not replace code review.
- **Forks:** merge requests from forks are not supported, because their job token belongs to the fork.
- **Retry by hand:** GitLab starts no pipeline when a comment is posted.
- The page asks for no access token. Its content comes from the merge request, which could read one.

# Releasing

[Back to README](../README.md)

| [Which Packages](#which-packages) | [Add a Changeset](#add-a-changeset) | [Prerelease Mode](#prerelease-mode) | [Cut a Release](#cut-a-release) | [Check Before You Release](#check-before-you-release) |

This page explains how package versions are chosen and published. It uses [Changesets](https://github.com/changesets/changesets). Publishing is done by the **Release** workflow.

## Which Packages

Six packages are released: `shared`, `persistence`, `core`, `nest`, `player`, and `admin`. Each has its own version and its own `CHANGELOG.md`. The two demo apps are private and are never versioned or published.

The root `CHANGELOG.md` is separate. It tells the story of the whole project and is written by hand.

[Back to Top](#releasing)

## Add a Changeset

A changeset is a small file in the `.changeset` folder. It says which packages changed, how big the change is, and what to tell readers. Add one to any pull request that changes what a user of a package would see.

1. Run `bunx changeset`.
2. Pick the packages that changed.
3. Pick `patch`, `minor`, or `major` for each one.
4. Write a short note. It goes into the changelog, so write it for a reader of the package.
5. Commit the new file with your pull request.

A change that needs no release, such as a docs fix, needs no changeset. If a check asks for one, run `bunx changeset --empty`.

[Back to Top](#releasing)

## Prerelease Mode

Until 1.0.0, the repository stays in prerelease mode with the tag `next`. The file `.changeset/pre.json` turns this on. Versions look like `0.4.1-next.0`, and every release is published under the `next` tag, never `latest`. The first `latest` release is 1.0.0.

The four packages start from version `0.4.0`, which was never published. The first changeset is a `patch`, so the first preview is `0.4.1-next.0`.

Before 1.0.0, run `bunx changeset pre exit`. Then the next release is a normal one.

[Back to Top](#releasing)

## Cut a Release

1. In a pull request, run `bunx changeset version`. It uses up the changeset files, raises the versions, and writes each package's `CHANGELOG.md`.
2. Merge that pull request into `dev`, then promote `dev` to `main`.
3. Optional check: in GitHub, open Actions, pick **Release**, and run it on `main` with **Dry run** on. It runs all checks and lists what would be published, and publishes nothing.
4. In GitHub, create a release. Choose a new tag that starts with `v`, such as `v0.4.1-next.1`, and target `main`. Publishing the release creates the tag and starts the **Release** workflow. A draft release, or a tag pushed with git, does not start it. The tag name is only a label. The versions that get published come from each package's `package.json`.

The workflow first checks that the tagged commit is on `main`, then runs all the checks. Next it publishes with `changeset publish` under the `next` tag and adds npm provenance. Only packages whose version is not on npm yet are published. It then checks that each version is on the npm registry, retrying for about three minutes while the registry catches up, and fails if one is missing. Last, it pushes a tag named `<package>@<version>` for each package. Tags that exist are skipped. If a run fails after a tag was created, fix the cause and run **Release** again from `main` by hand with **Dry run** off. The `v` tag and the release stay where they are, and the workflow does not delete tags.

A release run publishes for real, so create the release only after the **Version Packages** pull request is promoted to `main`. A release whose tag is on a commit that is not on `main` fails the first step and publishes nothing.

npm gives a new package the `latest` tag on its first publish, even with `--tag next`. After the first release, remove it with `npm dist-tag rm <package> latest` for each package.

### One-Time Setup

Only the project owner can do these steps:

1. Create an npm automation token that can publish to the `@richardmcquiston01` scope.
2. In the repository settings, create an environment named `npm`. Add yourself as a required reviewer if you want an approval step.
3. Add the token to that environment as a secret named `NPM_TOKEN`.

[Back to Top](#releasing)

## Check Before You Release

- Run `bun run verify:packages`. It packs the six packages, installs them into an empty project, and loads them with plain Node.
- Run `bunx changeset publish-plan`. It lists which packages would be published, at which version, and under which tag.
- Run `bunx changeset status --since=origin/main`. It lists the packages that will change and by how much.

[Back to Top](#releasing)

---

[Back to README](../README.md)

/**
 * Release helpers for the Release workflow.
 *
 * - `verify`: checks that every library version in the working tree is on the
 *   npm registry, retrying while the registry catches up. Fails when one is
 *   missing, so a publish that only looked successful is not missed.
 * - `tag`: creates and pushes a git tag named `<package>@<version>` for each
 *   library. Tags that already exist are left alone, so it is safe to re-run.
 *
 * Usage: `bun scripts/release-packages.ts verify|tag`
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const REPOSITORY_ROOT = path.resolve(import.meta.dirname, '..');
const LIBRARIES = [
  'shared',
  'persistence',
  'core',
  'nest',
  'player',
  'admin',
] as const;
const REGISTRY_ATTEMPTS = 12;
const REGISTRY_WAIT_MS = 15_000;

/** A package name with the version the working tree holds. */
export interface ReleasePackage {
  readonly name: string;
  readonly version: string;
}

/**
 * Builds the git tag Changesets uses for a package version.
 *
 * @param releasePackage - Package name and version
 * @returns Tag such as `@scope/name@1.2.3`
 */
export function tagNameFor(releasePackage: ReleasePackage): string {
  return `${releasePackage.name}@${releasePackage.version}`;
}

/**
 * Reads the name and version of each library from its `package.json`.
 *
 * @param root - Repository root
 * @returns One entry per library
 * @throws Error naming the file when a name or version is missing
 */
export function readReleasePackages(
  root: string = REPOSITORY_ROOT,
): ReleasePackage[] {
  return LIBRARIES.map((library) => {
    const manifestPath = path.join(root, 'packages', library, 'package.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      name?: string;
      version?: string;
    };
    if (!manifest.name || !manifest.version) {
      throw new Error(`${manifestPath} must have a "name" and a "version".`);
    }
    return { name: manifest.name, version: manifest.version };
  });
}

/**
 * Runs a command and returns its status and output without throwing.
 *
 * @param command - Program to run
 * @param args - Its arguments
 * @returns Exit code and combined output
 */
function run(
  command: string,
  args: string[],
): { status: number; output: string } {
  const result = spawnSync(command, args, {
    cwd: REPOSITORY_ROOT,
    encoding: 'utf8',
  });
  return {
    status: result.status ?? 1,
    output: `${result.stdout}${result.stderr}`.trim(),
  };
}

/**
 * Waits for a number of milliseconds.
 *
 * @param milliseconds - How long to wait
 */
function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/**
 * Checks that each package version is on the npm registry.
 *
 * @param packages - Packages to look for
 * @returns The packages still missing after every attempt
 */
async function findMissingFromRegistry(
  packages: ReleasePackage[],
): Promise<ReleasePackage[]> {
  let missing = packages;
  for (
    let attempt = 1;
    attempt <= REGISTRY_ATTEMPTS && missing.length > 0;
    attempt++
  ) {
    missing = missing.filter(
      (releasePackage) =>
        run('npm', [
          'view',
          `${releasePackage.name}@${releasePackage.version}`,
          'version',
        ]).status !== 0,
    );
    if (missing.length > 0 && attempt < REGISTRY_ATTEMPTS) {
      console.log(
        `Not on the registry yet: ${missing.map(tagNameFor).join(', ')} ` +
          `(attempt ${attempt}/${REGISTRY_ATTEMPTS}).`,
      );
      await sleep(REGISTRY_WAIT_MS);
    }
  }
  return missing;
}

/** Fails unless every library version is on the registry. */
async function verify(): Promise<void> {
  const packages = readReleasePackages();
  const missing = await findMissingFromRegistry(packages);
  if (missing.length > 0) {
    throw new Error(
      `These versions are not on the npm registry after ${REGISTRY_ATTEMPTS} attempts: ` +
        `${missing.map(tagNameFor).join(', ')}. The publish step may have failed silently.`,
    );
  }
  console.log(
    `All ${packages.length} package versions are on the npm registry.`,
  );
}

/** Creates and pushes a tag for each library version that has none. */
function tag(): void {
  for (const releasePackage of readReleasePackages()) {
    const tagName = tagNameFor(releasePackage);
    const existing = run('git', [
      'rev-parse',
      '--verify',
      '--quiet',
      `refs/tags/${tagName}`,
    ]);
    if (existing.status !== 0) {
      const created = run('git', ['tag', tagName]);
      if (created.status !== 0) {
        throw new Error(`Could not create tag ${tagName}: ${created.output}`);
      }
    }
    const pushed = run('git', ['push', 'origin', `refs/tags/${tagName}`]);
    if (pushed.status !== 0) {
      throw new Error(`Could not push tag ${tagName}: ${pushed.output}`);
    }
    console.log(`Tag ${tagName} is on origin.`);
  }
}

if (import.meta.main) {
  const command = process.argv[2];
  try {
    if (command === 'verify') {
      await verify();
    } else if (command === 'tag') {
      tag();
    } else {
      throw new Error(`Unknown command "${command}". Use "verify" or "tag".`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

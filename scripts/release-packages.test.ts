import { describe, expect, test } from 'bun:test';
import path from 'node:path';
import { readReleasePackages, tagNameFor } from './release-packages';

describe('release-packages', () => {
  test('tagNameFor uses the Changesets tag format', () => {
    expect(tagNameFor({ name: '@scope/name', version: '1.2.3-next.0' })).toBe(
      '@scope/name@1.2.3-next.0',
    );
  });

  test('readReleasePackages lists the six libraries with versions', () => {
    const packages = readReleasePackages(
      path.resolve(import.meta.dirname, '..'),
    );
    expect(packages.map((p) => p.name)).toEqual([
      '@richardmcquiston01/reactive-lms-shared',
      '@richardmcquiston01/reactive-lms-persistence',
      '@richardmcquiston01/reactive-lms-core',
      '@richardmcquiston01/reactive-lms-nest',
      '@richardmcquiston01/reactive-lms-player',
      '@richardmcquiston01/reactive-lms-admin',
    ]);
    for (const releasePackage of packages) {
      expect(releasePackage.version).toMatch(/^\d+\.\d+\.\d+/);
    }
  });
});

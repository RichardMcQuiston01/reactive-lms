# @richardmcquiston01/reactive-lms-core

- Author: [Richard McQuiston](mailto:richard.mcquiston@gmail.com)
- Website: https://richardmcquiston.com/

## Table of Contents

| [Overview](#overview) | [Installation](#installation) | [Usage](#usage) | [More Information](#more-information) | [License](#license) | [Copyright](#copyright) |

## Overview

This package is the core of ReactiveLMS, a learning management system (LMS) written in TypeScript. It has no web framework in it. It holds the logic that the other packages call.

It contains:

- Package import and format detection for HTML5, SCORM 1.2, and AICC ZIP files.
- Launch, progress, and completion services.
- The SCORM 1.2 and AICC runtimes.
- Course sections, modules, rules for when a module opens, and enrolment.
- Blob storage adapters for the file system and for memory.

Most apps use it through `@richardmcquiston01/reactive-lms-nest`, which adds the web routes.

**Preview.** This is a pre-1.0 preview, published under the `next` tag. The API can change between releases. Sharable Content Object Reference Model (SCORM) 1.2 and Aviation Industry Computer-Based Training Committee (AICC) support is not claimed as conformant yet. The Advanced Distributed Learning (ADL) Test Suite has not been run, and no AICC package from an independent tool has been checked against this LMS.

[Back to Top](#table-of-contents)

## Installation

You need Node 20 or later. TypeORM is a peer dependency, so your app and this package share one copy. Only a preview exists, so ask for the `next` tag:

```bash
npm install @richardmcquiston01/reactive-lms-core@next typeorm
```

[Back to Top](#table-of-contents)

## Usage

Detect the format of a package from its file list:

```ts
import {
  createMemoryFileIndex,
  detectPackageType,
} from '@richardmcquiston01/reactive-lms-core';

const files = createMemoryFileIndex({
  'index.html': '<html><body>Hello</body></html>',
});
console.log(detectPackageType(files)); // html5
```

For a real ZIP file, use `createZipFileIndex` with the bytes of the file. It checks the size and file count limits before it reads anything.

The `@richardmcquiston01/reactive-lms-core/testing` entry holds test suites for blob storage and cache adapters. It works only in the Bun test runner.

[Back to Top](#table-of-contents)

## More Information

- [ReactiveLMS on GitHub](https://github.com/RichardMcQuiston01/reactive-lms): the project home, with the roadmap and the changelog.
- [Packages](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/PACKAGES.md): what each package does and how the pieces fit.
- [Authorization](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/AUTHORIZATION.md): how the host decides who can do what.
- [SCORM 1.2 conformance](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/SCORM_1_2_CONFORMANCE.md): what was checked and what was not.

[Back to Top](#table-of-contents)

## License

MIT. See the [LICENSE](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/LICENSE) file.

[Back to Top](#table-of-contents)

## Copyright

(c)2026 Richard McQuiston. All rights reserved.

[Back to Top](#table-of-contents)

# @richardmcquiston01/reactive-lms-shared

- Author: [Richard McQuiston](mailto:richard.mcquiston@gmail.com)
- Website: https://richardmcquiston.com/

## Table of Contents

| [Overview](#overview) | [Installation](#installation) | [Usage](#usage) | [More Information](#more-information) | [License](#license) | [Copyright](#copyright) |

## Overview

This package holds the shared contracts of ReactiveLMS, a learning management system (LMS) written in TypeScript. It has no NestJS, Angular, or TypeORM code, so any project can use it.

It contains:

- Adapter contracts that a host app implements, such as identity, capability checks, blob storage, and cache.
- Data transfer objects (DTOs), enums, and the `LmsError` type.
- Launch and progress models.
- `CmiStore`, a SCORM 1.2 run-time data store with the rules of the specification.

**Preview.** This is a pre-1.0 preview, published under the `next` tag. The API can change between releases. Sharable Content Object Reference Model (SCORM) 1.2 and Aviation Industry Computer-Based Training Committee (AICC) support is not claimed as conformant yet. The Advanced Distributed Learning (ADL) Test Suite has not been run, and no AICC package from an independent tool has been checked against this LMS.

[Back to Top](#table-of-contents)

## Installation

You need Node 20 or later. Only a preview exists, so ask for the `next` tag:

```bash
npm install @richardmcquiston01/reactive-lms-shared@next
```

[Back to Top](#table-of-contents)

## Usage

`CmiStore` works like the `API` object that a SCORM 1.2 course calls. It refuses a value that the specification does not allow, and it keeps the error code.

```ts
import { CmiStore } from '@richardmcquiston01/reactive-lms-shared';

const store: CmiStore = new CmiStore();
store.LMSInitialize('');

store.LMSSetValue('cmi.core.score.raw', '85');
console.log(store.LMSGetValue('cmi.core.score.raw')); // 85

// A raw score must be from 0 to 100.
console.log(store.LMSSetValue('cmi.core.score.raw', '999')); // false
console.log(store.LMSGetLastError()); // 405

store.LMSFinish('');
```

[Back to Top](#table-of-contents)

## More Information

- [ReactiveLMS on GitHub](https://github.com/RichardMcQuiston01/reactive-lms): the project home, with the roadmap and the changelog.
- [Packages](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/PACKAGES.md): what each package does and how the pieces fit.
- [SCORM 1.2 conformance](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/SCORM_1_2_CONFORMANCE.md): what was checked and what was not.

[Back to Top](#table-of-contents)

## License

MIT. See the [LICENSE](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/LICENSE) file.

[Back to Top](#table-of-contents)

## Copyright

(c)2026 Richard McQuiston. All rights reserved.

[Back to Top](#table-of-contents)

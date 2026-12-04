# @richardmcquiston01/reactive-lms-persistence

- Author: [Richard McQuiston](mailto:richard.mcquiston@gmail.com)
- Website: https://richardmcquiston.com/

## Table of Contents

| [Overview](#overview) | [Installation](#installation) | [Usage](#usage) | [More Information](#more-information) | [License](#license) | [Copyright](#copyright) |

## Overview

This package holds the database layer of ReactiveLMS, a learning management system (LMS) written in TypeScript. It has the TypeORM entities, the migrations, and a factory that builds a `DataSource`. Postgres is supported first.

All tables and the migrations ledger start with `rlms_`, so they sit safely beside the tables of a host app.

**Preview.** This is a pre-1.0 preview, published under the `next` tag. The API can change between releases. Sharable Content Object Reference Model (SCORM) 1.2 and Aviation Industry Computer-Based Training Committee (AICC) support is not claimed as conformant yet. The Advanced Distributed Learning (ADL) Test Suite has not been run, and no AICC package from an independent tool has been checked against this LMS.

[Back to Top](#table-of-contents)

## Installation

You need Node 20 or later. TypeORM and `reflect-metadata` are peer dependencies, so your app and this package share one copy. Install the Postgres driver too. Only a preview exists, so ask for the `next` tag:

```bash
npm install @richardmcquiston01/reactive-lms-persistence@next typeorm reflect-metadata pg
```

[Back to Top](#table-of-contents)

## Usage

Build the `DataSource`, then start it. With `migrationsRun` set, pending migrations run on start.

```ts
import 'reflect-metadata';
import { createPersistenceDataSource } from '@richardmcquiston01/reactive-lms-persistence';

const dataSource = createPersistenceDataSource({
  url: 'postgres://user:password@localhost:5432/mydb',
  migrationsRun: true,
});
await dataSource.initialize();
```

The `url` is required. Use a database that your app owns, and give it an account that can create tables.

[Back to Top](#table-of-contents)

## More Information

- [ReactiveLMS on GitHub](https://github.com/RichardMcQuiston01/reactive-lms): the project home, with the roadmap and the changelog.
- [Packages](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/PACKAGES.md): what each package does and how the pieces fit.
- [Configuration](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/CONFIGURATION.md): database settings and migrations.

[Back to Top](#table-of-contents)

## License

MIT. See the [LICENSE](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/LICENSE) file.

[Back to Top](#table-of-contents)

## Copyright

(c)2026 Richard McQuiston. All rights reserved.

[Back to Top](#table-of-contents)

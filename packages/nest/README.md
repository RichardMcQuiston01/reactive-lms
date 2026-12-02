# @richardmcquiston01/reactive-lms-nest

- Author: [Richard McQuiston](mailto:richard.mcquiston@gmail.com)
- Website: https://richardmcquiston.com/

## Table of Contents

| [Overview](#overview) | [Installation](#installation) | [Usage](#usage) | [Choices to Make](#choices-to-make) | [More Information](#more-information) | [License](#license) | [Copyright](#copyright) |

## Overview

This package is a NestJS module for ReactiveLMS, a learning management system (LMS) written in TypeScript. It adds the web routes for importing, launching, and tracking courses to your app. It also adds the route that Aviation Industry Computer-Based Training Committee (AICC) content calls.

Your app keeps control of people and sign-in. You give the module an identity adapter, and it asks that adapter who is calling.

**Preview.** This is a pre-1.0 preview, published under the `next` tag. The API can change between releases. Sharable Content Object Reference Model (SCORM) 1.2 and Aviation Industry Computer-Based Training Committee (AICC) support is not claimed as conformant yet. The Advanced Distributed Learning (ADL) Test Suite has not been run, and no AICC package from an independent tool has been checked against this LMS.

[Back to Top](#table-of-contents)

## Installation

You need Node 20 or later. NestJS, TypeORM, `reflect-metadata`, and `rxjs` are peer dependencies, so your app and this package share one copy. Install the Postgres driver too. Only a preview exists, so ask for the `next` tag:

```bash
npm install @richardmcquiston01/reactive-lms-nest@next \
  @nestjs/common @nestjs/core @nestjs/platform-express @nestjs/swagger \
  reflect-metadata rxjs typeorm pg
```

[Back to Top](#table-of-contents)

## Usage

Register the module with a `DataSource` that you own. The routes start with `/lms`.

```ts
import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { createPersistenceDataSource } from '@richardmcquiston01/reactive-lms-persistence';
import { ReactiveLmsModule } from '@richardmcquiston01/reactive-lms-nest';

@Module({
  imports: [
    ReactiveLmsModule.registerAsync({
      routePrefix: 'lms',
      useFactory: async () => {
        const dataSource = createPersistenceDataSource({
          url: 'postgres://user:password@localhost:5432/mydb',
          migrationsRun: true,
        });
        await dataSource.initialize();
        return {
          identityAdapter: {
            resolveLearner: async () => ({
              externalId: 'user-1',
              displayName: 'Example User',
              email: 'user@example.com',
            }),
          },
          allowUnrestrictedAdmin: true,
          dataSource,
          dataRoot: './data',
          routePrefix: 'lms',
        };
      },
    }),
  ],
})
class AppModule {}

const app = await NestFactory.create(AppModule);
await app.listen(3000);
```

Then `GET /lms/packages` lists the imported packages. The Postgres user needs the right to create tables when `migrationsRun` is set.

[Back to Top](#table-of-contents)

## Choices to Make

- **Identity.** The example returns one fixed user. In a real app, read the person from the request.
- **Admin routes.** Without a `capabilityAdapter`, the admin routes answer 403. The example sets `allowUnrestrictedAdmin`, which opens them to every identified caller and logs a warning. Use it only to evaluate. In production, give the module a `capabilityAdapter`.
- **Files.** Uploaded packages are stored under `dataRoot`. Pass a `blobStorage` adapter to store them somewhere else.
- **Cache.** The default cache lives in memory, which is safe for one API process only. Pass a shared `cache` adapter when you run several.
- **AICC address.** AICC content calls the API back. Set `publicBaseUrl` when a proxy changes the host or scheme that the API sees.

[Back to Top](#table-of-contents)

## More Information

- [ReactiveLMS on GitHub](https://github.com/RichardMcQuiston01/reactive-lms): the project home, with the roadmap and the changelog.
- [Packages](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/PACKAGES.md): what each package does and how the pieces fit.
- [Configuration](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/CONFIGURATION.md): the standalone API settings, which show the same options in use.
- [Authorization](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/AUTHORIZATION.md): how the host decides who can do what.

[Back to Top](#table-of-contents)

## License

MIT. See the [LICENSE](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/LICENSE) file.

[Back to Top](#table-of-contents)

## Copyright

(c)2026 Richard McQuiston. All rights reserved.

[Back to Top](#table-of-contents)

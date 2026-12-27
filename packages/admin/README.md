# @richardmcquiston01/reactive-lms-admin

- Author: [Richard McQuiston](mailto:richard.mcquiston@gmail.com)
- Website: https://richardmcquiston.com/

## Table of Contents

| [Overview](#overview) | [Installation](#installation) | [Usage](#usage) | [More Information](#more-information) | [License](#license) | [Copyright](#copyright) |

## Overview

This package holds the Angular admin screens for ReactiveLMS, a learning management system (LMS) written in TypeScript. You mount its routes under any path of your app, and you can replace any screen or menu item.

It contains:

- A shell with a navigation menu.
- Screens to import packages, manage sections and modules, manage enrolments, and view progress and answers.
- `provideReactiveLmsAdmin`, which sets the extension points: your own API client, menu items, a visibility check, and replacement screens.

The menu hides links that the user cannot use. The server still checks every action, so hiding a link is only a convenience.

**Preview.** This is a pre-1.0 preview, published under the `next` tag. The API can change between releases.

[Back to Top](#table-of-contents)

## Installation

You need Angular 20 (version 20.x). Newer major versions are not supported yet. The package lists Angular and RxJS as peer dependencies, so your app supplies them. It builds on the player package, which is installed with it. Only a preview exists, so ask for the `next` tag:

```bash
npm install @richardmcquiston01/reactive-lms-admin@next
```

[Back to Top](#table-of-contents)

## Usage

Register the admin package next to the player configuration. Both share one API address:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, type Routes } from '@angular/router';
import {
  reactiveLmsAdminRoutes,
  provideReactiveLmsAdmin,
} from '@richardmcquiston01/reactive-lms-admin';
import {
  provideReactiveLms,
  type ReactiveLmsConfig,
} from '@richardmcquiston01/reactive-lms-player';
import { AppComponent } from './app.component';

const config: ReactiveLmsConfig = {
  apiBaseUrl: 'http://localhost:3000/lms',
  getAccessToken: (): string => '',
};

const routes: Routes = [{ path: 'admin', children: reactiveLmsAdminRoutes }];

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideReactiveLms(config),
    provideReactiveLmsAdmin(),
  ],
});
```

To hide menu links, pass a visibility check. It receives the action name that the link needs:

```ts
import type { Provider } from '@angular/core';
import { provideReactiveLmsAdmin } from '@richardmcquiston01/reactive-lms-admin';

const allowedActions: ReadonlySet<string> = new Set(['section.manage']);

const adminProviders: Provider[] = provideReactiveLmsAdmin({
  capabilityCheck: (action: string): boolean => allowedActions.has(action),
});
```

[Back to Top](#table-of-contents)

## More Information

- [ReactiveLMS on GitHub](https://github.com/RichardMcQuiston01/reactive-lms): the project home, with the roadmap and the changelog.
- [Packages](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/PACKAGES.md): what each package does and how the pieces fit.
- [`@richardmcquiston01/reactive-lms-player`](https://www.npmjs.com/package/@richardmcquiston01/reactive-lms-player): the Angular player and the API configuration that this package shares.
- [Authorization](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/AUTHORIZATION.md): how the host decides who can do what.

[Back to Top](#table-of-contents)

## License

MIT. See the [LICENSE](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/LICENSE) file.

[Back to Top](#table-of-contents)

## Copyright

(c)2026 Richard McQuiston. All rights reserved.

[Back to Top](#table-of-contents)

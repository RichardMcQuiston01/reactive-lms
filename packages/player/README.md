# @richardmcquiston01/reactive-lms-player

- Author: [Richard McQuiston](mailto:richard.mcquiston@gmail.com)
- Website: https://richardmcquiston.com/

## Table of Contents

| [Overview](#overview) | [Installation](#installation) | [Usage](#usage) | [More Information](#more-information) | [License](#license) | [Copyright](#copyright) |

## Overview

This package is the Angular player for ReactiveLMS, a learning management system (LMS) written in TypeScript. It launches a course module in a frame and sends the learner's progress to the LMS API.

It contains:

- `RlmsPlayerComponent`, the `<rlms-player>` element that launches a module.
- A Sharable Content Object Reference Model (SCORM) 1.2 runtime. It installs the `API` object that a SCORM course looks for, then loads the course in a frame.
- A message bridge for HTML5 content. The content posts progress and completion messages to the player.
- `provideReactiveLms`, which sets the API address and the access token.

**Preview.** This is a pre-1.0 preview, published under the `next` tag. The API can change between releases. SCORM 1.2 support is not claimed as conformant yet. The Advanced Distributed Learning (ADL) Test Suite cannot run on a current system, so the independent check is third-party test content played in ReactiveLMS. That check is not done.

[Back to Top](#table-of-contents)

## Installation

You need Angular 20 (version 20.x). Newer major versions are not supported yet. The package lists Angular and RxJS as peer dependencies, so your app supplies them. Only a preview exists, so ask for the `next` tag:

```bash
npm install @richardmcquiston01/reactive-lms-player@next
```

[Back to Top](#table-of-contents)

## Usage

Register the player once, when the app starts. Give it the address of the ReactiveLMS API and a function that returns an access token:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import {
  provideReactiveLms,
  type ReactiveLmsConfig,
} from '@richardmcquiston01/reactive-lms-player';
import { AppComponent } from './app.component';

const config: ReactiveLmsConfig = {
  apiBaseUrl: '/lms',
  getAccessToken: (): string => '',
};

bootstrapApplication(AppComponent, {
  providers: [provideReactiveLms(config)],
});
```

The API gives the player a relative content address, such as `/lms/content/...`, and the player loads it in a frame. The browser resolves that address against your app's origin. So serve your app and the API from one origin, or proxy `/lms` to the API, as shown above with `apiBaseUrl: '/lms'`. With the Angular development server, add a proxy rule for `/lms` that points at your API.

Then use the component. It needs the registration and the course module to launch:

```ts
import { Component } from '@angular/core';
import { RlmsPlayerComponent } from '@richardmcquiston01/reactive-lms-player';

@Component({
  selector: 'app-lesson',
  standalone: true,
  imports: [RlmsPlayerComponent],
  template: `
    <rlms-player
      registrationId="registration-id-from-the-api"
      courseModuleId="course-module-id-from-the-api"
    ></rlms-player>
  `,
})
export class LessonComponent {}
```

The player asks the API for a launch, shows the content in a frame, and reports progress as the learner works. If the launch fails, it shows the error text.

[Back to Top](#table-of-contents)

## More Information

- [ReactiveLMS on GitHub](https://github.com/RichardMcQuiston01/reactive-lms): the project home, with the roadmap and the changelog.
- [Packages](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/docs/PACKAGES.md): what each package does and how the pieces fit.
- [`@richardmcquiston01/reactive-lms-admin`](https://www.npmjs.com/package/@richardmcquiston01/reactive-lms-admin): the Angular admin screens that build on this package.
- [`@richardmcquiston01/reactive-lms-shared`](https://www.npmjs.com/package/@richardmcquiston01/reactive-lms-shared): the contracts and the SCORM 1.2 data store that this package uses.

[Back to Top](#table-of-contents)

## License

MIT. See the [LICENSE](https://github.com/RichardMcQuiston01/reactive-lms/blob/main/LICENSE) file.

[Back to Top](#table-of-contents)

## Copyright

(c)2026 Richard McQuiston. All rights reserved.

[Back to Top](#table-of-contents)

# CHANGELOG

[Back to README](./README.md)

| [Unreleased](#unreleased) | [0.2.0 - 2026-10-29](#020---2026-10-29) | [0.1.0 - 2026-10-20](#010---2026-10-20) |

## Unreleased

### Changed

- Moved `player`, `admin` and `standalone-web` to Angular 20 (peer range
  `^20.0.0`). The Angular 18 compiler needs TypeScript below 5.6, and the repo
  uses 5.9.
- The `Release` workflow now also starts when a GitHub release is published with
  a tag that starts with `v`, as well as by hand. A tag pushed with git does not
  start it. The tagged commit must be on `main`. The by-hand run keeps its
  dry-run switch.

### Added

- Build and pack setup for the `player` and `admin` Angular libraries with
  `ng-packagr`, in partial compilation mode, so they can be published as a
  second `next` preview. `bun run build` and `bun run verify:packages` now cover
  all six libraries, and the Release workflow verifies and tags all six.
- The `Release` workflow now checks that each package is on the npm registry
  after publishing, and tags each version itself (`scripts/release-packages.ts`).
  The first run reported success but pushed no tags.
- A manual `Release` workflow that checks the four npm packages, then
  publishes them from `main` under the `next` tag with npm provenance. It
  defaults to a dry run and needs an `NPM_TOKEN` secret in the `npm`
  environment.
- Build and pack setup for `shared`, `persistence`, `core` and `nest`, the
  libraries planned for the first npm preview (D4). Each is bundled with
  `tsup` into one ES module plus type declarations that load in plain Node;
  the old `dist` output had extensionless imports that Node cannot resolve,
  and `exports` pointed at `.ts` source. Decorator metadata, which TypeORM and
  Nest read at run time, is kept. Packing points `exports` at `dist`, pins
  `workspace:*` ranges to the real version, and restores `package.json`
  afterwards, so the workspace still runs from source with no build step.
  `typeorm`, `reflect-metadata` and, for `nest`, NestJS and `rxjs` are now peer
  dependencies so a host and the library share one copy; `pg` is an optional
  peer. The four packages are no longer `private`, and publish with the `next`
  tag. Nothing is published yet.
- `bun run build` and `bun run verify:packages`. The second packs the four
  libraries, installs the tarballs into an empty project, loads them under
  plain Node, checks that decorator metadata survived, and (with
  `RLMS_TEST_DATABASE_URL`) boots the Nest module against Postgres. CI runs it.
- Changesets for versioning and release notes (D4). `.changeset` holds the
  config and the first changeset, and the repository is in prerelease mode
  with the tag `next`. `shared`, `persistence`, `core` and `nest` start from
  version `0.4.0` (never published), so `changeset version` gives
  `0.4.1-next.0` as the first preview, with a `CHANGELOG.md` for each package.
  Private packages are not versioned. New `docs/RELEASING.md` explains how to
  add a changeset and cut a release. The publish workflow is not added yet.
- A `README.md` for each of `shared`, `persistence`, `core` and `nest`, which
  npm shows on the package page. Each says the package is a preview under the
  `next` tag, that SCORM 1.2 and AICC are not claimed as conformant yet, how to
  install it (with the peer dependencies), and a code example that was
  compiled and run against the packed packages. Links point at GitHub, since
  relative links do not work on npm. The root README no longer shows a stale
  version number and now lists AICC.

### Planned

- AICC (HACP) support added to the roadmap as 0.4.1 (D16), replacing the earlier
  decision to leave AICC out of scope. See `ROADMAP.md`.

### Fixed

- A session that exits with `cmi.core.exit` = `suspend` (or the AICC `Suspend`
  flag) is no longer marked `failed` by the mastery score. A unit with mastery
  score 80 and a partial raw score of 40 stayed `incomplete` in the content's
  own words but was recorded as `failed` when the session ended, and the
  registration could show failed until the learner returned. The status the
  SCO wrote is now kept on a suspend; the mastery score still decides pass or
  fail when a session ends with `logout`, `time-out`, or no exit value. See
  `docs/SCORM_1_2_CONFORMANCE.md`.

- The SCORM 1.2 save route (`PUT /scorm/attempts/:id/cmi`) no longer trusts the
  browser's values. It stored whatever it was sent, so a raw score of 999
  became a scaled score of 9.99 and a 5,000-character location was kept,
  although the roadmap says the server re-validates every commit. Each value a
  snapshot changes is now replayed through the same CMI store the SCORM API
  uses, and a snapshot with a value the API would have refused (out of range,
  too long, outside its vocabulary, an element that does not exist) is
  refused with a 400 `CMI_VALUE_INVALID` that names every such value and the
  SCORM error for it, and saves nothing. Read-only values the browser sends
  back are ignored, and the total time is worked out on the server from the
  session time when the session finishes, once: a finish that is sent again
  for a closed attempt adds nothing. A real player session was played in a
  browser to check that legitimate saves are unaffected.

- A request body that a body parser refused (too large, or not readable) was
  reported as a 500 `INTERNAL_ERROR` and logged as a server error. It now keeps
  its 4xx status (413 `PAYLOAD_TOO_LARGE`, 400 `BAD_REQUEST`).

- A SCORM asset can now be completed. An asset (`adlcp:scormtype="asset"`)
  has no script that talks to the LMS, so its module stayed incomplete
  forever, and with it any prerequisite or section completion that depended
  on it. Launching an asset in a normal session now marks the module
  completed and closes the attempt, keeping any success status or score
  already recorded; Browse and Review launches record nothing.

- The HTML5 player no longer lets an old lesson report as the new one. When
  the host changed the registration or module, the previous frame stayed on
  screen while the next launch loaded, and its messages were labelled with the
  new registration and module. The previous launch now stops speaking and its
  frame is removed the moment the inputs change; each launch reports with the
  ids it was started with, and a launch that finishes after a newer one began
  is dropped.
- Progress reports from HTML5 content are sent in the order the content sent
  them. Sent together they could arrive out of order, and now that the server
  keeps stored statuses a late "incomplete" could have undone a "completed".
- SCORM saves are ordered and failures are no longer hidden. A slow debounced
  commit could finish after `LMSFinish` and overwrite the final bookmark,
  score, or completion; saves now go through a queue that sends one at a time,
  newest state last. A rebind used to start loading the new CMI before the old
  bridge had finished saving, so a resume could read stale values; it now
  waits (`ScormApiBridge.uninstall` returns a promise). A failed save used to
  be discarded while the lesson was told it succeeded; the state is now kept,
  the player shows "Your progress could not be saved" with a Retry button,
  and it is sent again with the next save or on exit.
- A progress report no longer erases what it leaves out. A completion-only
  report used to overwrite the saved score, bookmark, time, and suspend data
  with null, and a bookmark-only report sent `unknown` statuses that undid
  completion. Omitted fields now keep their stored value and `unknown` means
  "not reported". An empty string is a reported value and still clears text.
  Progress for a registration that does not exist is now 404
  `REGISTRATION_NOT_FOUND` instead of a database error.
- Several writes that could collide now run one after another instead of
  failing or leaving bad data. Verified against a real Postgres, where each of
  these failed without the fix:
  - progress writes for one registration lock it, so two first reports for a
    node no longer insert twice and two modules completing together both count
    toward the registration status;
  - enrolling the same person at the same time returns one registration
    instead of a unique-constraint error;
  - launching the same module at the same time leaves one open attempt;
  - tree changes in a section lock it, so two opposite moves can no longer
    leave a cycle and simultaneous placements no longer share a sort position;
  - the first requests for a new learner create one person row instead of
    failing with a unique-constraint error.
- A launch no longer accepts an activity node from another package. The node
  must belong to the package placed in the module, otherwise 400
  `ACTIVITY_NODE_INVALID`; before, its file was looked up under the wrong
  package and its id recorded on the attempt.
- Removing a module that learners have launched, or deleting a package that is
  still placed, now returns 409 `MODULE_IN_USE` or `PACKAGE_IN_USE` with the
  counts, instead of a 500 from a database reference. Removing used modules
  safely (archiving) is a later decision.
- A database password containing `/`, `#`, `?`, `@`, `:` or `%` no longer
  breaks standalone startup with "Invalid URL"; the user, password, and name
  are URL-encoded when the connection string is built.
- The importer's configured archive limits (`maxFileCount`,
  `maxUncompressedBytes`) now apply at the first look at the archive, so a
  lowered limit rejects before anything is stored or parsed, and a raised one
  is honoured.
- Blob keys ending `.rlms-tmp` are reserved by the filesystem adapter and
  refused with `invalid_key`, so a stored file can no longer be hidden from
  listing.
- The in-memory cache now frees expired keys that are never read again, with a
  periodic sweep on write.
- The admin section and package pickers page through results with a "Load
  more" button instead of silently stopping at the first 100.
- SCORM 1.2 manifests from real authoring tools import correctly:
  - `&amp;`, `&lt;` and numeric character references in titles are decoded
    (a title read "Fish &amp; Chips"), and CDATA is read literally;
  - `xml:base` on the manifest, `resources`, and `resource` is applied to the
    launch path, so the launch address no longer points one folder too high;
  - the course launches its first SCO, not an asset that happens to come
    first, and `scormtype="SCO"` in capitals counts as a SCO;
  - an item's `parameters` are added to its launch address;
  - a launch file that is not in the package, differs only by letter case, or
    sits outside the package is refused at import with the item and file
    named, instead of a blank page at launch.
- `cmi.core.entry` follows SCORM 1.2: `ab-initio` the first time, `resume`
  after a session that set `cmi.core.exit` to `suspend`, and empty otherwise.
  Before, it was never empty, and a saved `suspend` made every later session
  look like a resume.
- A raw score with no `score.min` or `score.max` now counts: SCORM 1.2 defines
  it on a 0 to 100 scale, so 85 is 0.85. Before, it had no scaled score.
- A registration's score and time are now written. They were never filled in,
  so the Progress screen's score and time columns were always empty. The
  section score is the mean of each module's best scaled score (modules with
  no score are left out), and the time is the sum of the modules' time.
- The SCORM 1.2 API follows the run-time specification where it did not:
  - an invalid value, range, or vocabulary answers 405 (it answered 351, and
    an unset optional value answered 391, neither of which is a SCORM 1.2
    code); an unset score now reads as blank with no error;
  - scores are limited to 0 to 100, `lesson_location` to 255 characters, and
    `suspend_data` to 4096;
  - `_children` on an element with none answers 202, `_count` on a non-array
    answers 203, and writing `cmi.objectives._count` answers 402;
  - a second `LMSFinish` answers 301, and `LMSGetErrorString` of an unknown
    code is an empty string, with the 202, 203, and 405 strings added.

### Added

- AICC packages can be launched and tracked. A launch opens the unit's file
  with `AICC_SID` (the attempt's session id) and `AICC_URL` (the HACP endpoint,
  `<API root>/aicc/hacp`). The endpoint, `POST /aicc/hacp`, answers `GetParam`,
  `PutParam`, and `ExitAU` from the content (and accepts and ignores the other
  `Put*` commands), holding the values in the SCORM 1.2 data store so they get
  the same checks, progress roll-up, and mastery score. It needs no sign-in:
  the session id is the only credential, and it stops working when `ExitAU`
  ends the attempt or a newer launch replaces it. Every outcome is an HTTP 200
  reply with an error code, as HACP requires, including a body that cannot be
  read or is too large and a method other than POST; a refused value is error 1
  with the reason, and an unknown or ended session is error 3. Only a server
  fault is a 5xx. Packages exported by
  `lms-package-maker` were played in a browser against it: import, launch,
  score, complete, resume, and refuse after exit all work.
- `LaunchRequest.callbackBaseUrl`, the address of the API root that content
  calls back, which the launch route works out from the request. The new
  `publicBaseUrl` module option sets the scheme and host when a proxy changes
  them. `createContentRuntimes()` gives the importer and the launch service one
  list of formats, so a format cannot be importable and not launchable.
- AICC (level 1) packages can be imported. A package with a `.crs` course
  file and a `.au` unit file at its root is detected as the new `aicc` package
  type (checked before plain HTML5, since AICC packages also hold HTML). The
  four course description files are read into the course title and version,
  its assignable units with their launch files, parameters, mastery score,
  score range, time limit, and launch data, and the blocks they nest in under
  `ROOT`. A package that cannot be launched as described is refused with the
  unit and the problem named.

- An Answers screen in the admin package (`registration-answers`, overridable
  like the others). Each row of the Progress screen links to it, and it lists
  what that person's SCOs reported, grouped by attempt: question, type,
  answer, correct answer, result, weight, and time to answer, with a count of
  correct and wrong answers per attempt.

- Interaction answers are kept for review. Each answer a SCO reports through
  `cmi.interactions` is stored as its own row (`rlms_interaction_response`,
  added by migration `0002`), tied to its attempt, with the id, type,
  objectives, correct patterns, learner response, result, weighting, and
  latency. `GET /registrations/:id/interactions` lists them, optionally for one
  module, with the same `grade.view` check as progress.

- `cmi.interactions` for SCORM 1.2: quiz tools record each answer (id,
  objectives, time, type, correct responses, weighting, student response,
  result, latency) and the answers are stored with the attempt. Fields are
  write only, as the specification says, and are checked for type, vocabulary,
  and length. A session that records interactions replaces the earlier ones, a
  session that records none keeps them, and the SCO is never shown a previous
  session's. Array indexes are limited to 9999. Nothing shows the answers yet.
  A three-question quiz fixture (`quiz-interactions`) was run in a browser
  against the standalone API and Postgres.
- An automated SCORM 1.2 run-time conformance suite
  (`scorm12-rte-conformance.test.ts`) written from the specification, and
  `docs/SCORM_1_2_CONFORMANCE.md` listing what it covers, what the LMS does not
  implement, and how to run the official ADL Test Suite. The official suite
  has not been run, so SCORM 1.2 is not claimed as certified.
- SCORM 1.2 fixture packages (`packages/core/test-fixtures/scorm12`): a single
  SCO; a course with two organizations, a chapter, an asset, shared files,
  entities, comments, CDATA, and unicode; a SCO that bookmarks and resumes;
  and courses that use `xml:base` and launch parameters. Tests import each one
  and check what was stored. They were also run end to end in a browser
  against the standalone API and Postgres: upload, place, enrol, launch,
  bookmark, leave, relaunch with `entry=resume`, complete with a score, and
  launch again with the bookmark intact.
- The manifest parser now keeps `masteryscore`, `maxtimeallowed`, and
  `timelimitaction` on each item, and the SCO can read them as
  `cmi.student_data.mastery_score`, `max_time_allowed`, and
  `time_limit_action` (read-only; empty when the manifest sets none).
- Mastery score: when a SCO finishes with a raw score and the manifest set a
  `masteryscore`, the LMS now sets `cmi.core.lesson_status` to `passed` (score
  at or above it) or `failed`, whatever the SCO wrote, as SCORM 1.2 requires.
  It does not apply in browse mode, without a raw score, or on a commit
  before the SCO finishes. The registration status follows.
- An availability-rule editor on the module-tree screen. A **Rules** button on
  each module or block opens a form to add, change, and remove conditions
  (another module completed; another module's score at least a percentage; a
  date window; membership of a group), joined by "all" or "any". It offers only
  valid modules (never a block, the module itself, or, for a block, anything
  inside it), checks scores and dates before sending, and shows the server's
  message if the rules are refused. Saving with no conditions removes the
  rules. Rules that nest one group inside another cannot be shown in a flat
  list, so they are left alone unless the administrator chooses to start over.
- A person picker on the Enrolments screen: search by name, email, or host
  identifier, select a result, and enrol, instead of typing a person's UUID.
  Results come twenty at a time with "More results", and a person id can still
  be typed.
- `GET /people?search=`: finds people for pickers, ignoring case and treating
  `%`, `_`, and `\` as plain characters. It returns only id, name, email, and
  host identifier, and needs the `enrol.manage` capability.
- Admin enrolment and progress screens for one section, replacing the two
  "arrives in a later release" placeholders. Enrolments lists who is
  registered and enrols a person by id (manual or group); progress shows a
  count per status and each person's status, score, and time. Both page with
  "Load more". The Enrolments and Progress menu items open the section picker,
  which now opens whichever screen the item stands for.
- `GET /course-sections/:id/registrations`: a section's roster with each
  person's name, email, status, score, and time, paged like the other lists.
  It needs the `enrol.manage` capability on the section.
- Host screen overrides gain `section-enrolments` and `section-progress` for
  the section screens; `enrolments` and `progress` now override the pickers.

### Changed

- SCORM 1.2 manifests are now checked against the Content Aggregation Model
  rules that decide whether a course can be launched and tracked. An import
  is refused, naming the item or resource, when the default organization does
  not exist, an item or resource has no identifier or repeats one, an item
  refers to a resource the manifest does not define, a launched resource has
  no `href`, a resource has a `type` other than `webcontent` or a `scormtype`
  other than `sco` or `asset`, a dependency names no resource, or an ADL
  extension is out of range (`masteryscore` outside 0 to 100, an unknown
  `timelimitaction`, a `maxtimeallowed` that is not a time span, or
  `datafromlms` over 255 characters). Before, these imported and failed, or
  silently did the wrong thing, at launch.

- **Breaking:** without a `capabilityAdapter`, `ReactiveLmsModule` now refuses
  administrative routes (import and delete packages, create sections and
  modules, enrol people, search people, list rosters) with 403 `FORBIDDEN`.
  Before, they were open to any caller the identity adapter recognised, so a
  host that forgot the adapter exposed them silently. The message names the
  fix. Hosts that want the old behaviour while evaluating can set
  `allowUnrestrictedAdmin: true`, which logs a warning at start; an adapter,
  when set, always decides. Learner routes are unchanged. The standalone API
  sets the option, since it has one demo user and no adapter. `ADMIN_LMS_ACTIONS`
  and `isAdminAction` are exported from the shared package.
- Availability rules that can never be met are now refused when they are saved
  (400 `AVAILABILITY_INVALID`, naming each problem) instead of locking a module
  forever. Refused: a condition on a module that is not in the section; a
  condition on a block (a block never records completion or a score); a module
  that waits on its own completion or score, including a minimum score with no
  module named; a block that waits on a module inside it; and modules that
  wait on each other, directly or through the blocks around them. Rules inside
  an `any` group only have to name real modules. This applies to placing a
  module, adding a block, and editing a module. Rules already stored are not
  touched.
- Donations now point at Ko-fi instead of PayPal: the README badge, the
  `package.json` funding link and a new `.github/FUNDING.yml`. The PayPal QR
  image is removed.
- Migration `0001` adds the unique constraint
  `uq_rlms_normalized_progress_slot` on (registration, module, activity node).
  It was edited in place because `0001` has not been released; after the tag,
  schema changes need a new migration. A database that already applied the old
  `0001` must be recreated or given the constraint by hand.

### Security

- `GET /packages/:id` now checks `module.manage` for that package. It was the
  only route without a permission check, so with a `CapabilityAdapter`
  configured a caller denied the package list could still read a known
  package's details and activity tree.
- Package uploads are checked for `package.import` before the file is read
  (a guard now runs ahead of the upload interceptor), and are capped. The new
  `maxUploadBytes` option defaults to 200 MiB; a larger upload is refused with
  413 `PAYLOAD_TOO_LARGE` while streaming, so it cannot fill memory.
- Learner routes are now limited to the learner who owns the registration when
  no `CapabilityAdapter` is configured. Launching (`POST
  /registrations/:id/launches`), reporting and reading progress, and the
  SCORM CMI routes (`GET`/`PUT /scorm/attempts/:id/cmi`) previously only
  called `assertCan`, which does nothing without an adapter, so anyone who
  knew a registration or attempt id could launch it or read and write its
  progress. A non-owner now gets 403, and a caller with no person record is
  refused without one being created. With an adapter the host still decides
  (it may allow staff), and being the owner does not bypass a host that
  denies. Admin routes are unchanged and open without an adapter; the README
  now says so.
- Progress reported by content (`POST /registrations/:id/progress`) no longer
  trusts the module and node it names. The module must belong to the
  registration's section and have an open launch attempt (otherwise 409
  `LAUNCH_REQUIRED`, or 404 for another section's module), and the activity
  node is the one that was launched; a different node is refused with 400
  `ACTIVITY_NODE_INVALID`. Previously a learner could mark a locked,
  never-launched module complete and so unlock later work. **Breaking:**
  content must be launched before it reports progress. The
  `ProgressSinkService.upsertFromLaunch` method carries these checks, and
  `CatalogService.moduleActivityNodeId` and `packageEntryActivityNodeId` are
  removed because the attempt now supplies the node.

[Back to Top](#changelog)

## 0.2.0 - 2026-10-29

### Added

- Admin package upload: the `packages` screen imports a ZIP archive, shows the
  detected type, and reloads the list. A file that is empty or not a `.zip` is
  refused before sending, and the server's message (for example "Uploaded file
  is not a valid ZIP archive.") is shown when it refuses an import.
  `lmsFetch` now sets `Content-Type: application/json` only for string bodies,
  so a `FormData` body gets its multipart boundary from the browser.
  `POST packages` is typed as `ImportPackageResultDto` in `shared`.
- Admin section list, package list, and package placement. The `sections`
  screen lists sections and opens a section's module tree (the open-by-id box
  stays for long lists); the `packages` screen lists imported packages; the
  module-tree screen can place a package, with an optional title and target
  block. New `GET course-sections` (optional `courseOfferingId`) and
  `GET packages`, both paged with `limit` (default 200, at most 500) and
  `offset`; unusable paging values fall back to the defaults. Enrolment and
  progress screens remain.
- Admin module-tree screen (`sections/:sectionId/modules`): shows a section's
  modules and blocks as an indented tree with each module's availability
  summary, and lets an administrator add blocks, rename, move earlier or
  later, move into another block (only valid blocks are offered), and remove.
  The server's message is shown when it refuses a change. It resolves through
  `ADMIN_SCREEN_OVERRIDES` as `module-tree`.
- `GET course-sections/:id/modules` returns a section's modules as
  `CourseModuleDto` (flat; the client builds the tree), flagging blocks and
  reporting stored rules that cannot be read (`availabilityInvalid`).
  `MAX_MODULE_DEPTH` moved to `shared` so the admin screen applies the same
  limit.
- ROADMAP records D14, an opt-in learner engagement extension package
  (spaced repetition and lightweight gamification) targeted at 1.5.0, and
  narrows the "social/gamification" non-goal to allow it in that package only.
- `CacheAdapter` (D7) and `ErrorSink` (D12) contracts in `shared`. The cache
  holds small string state with expiry and offers atomic `setIfAbsent` and
  `take` for cmi5 one-time tokens and LTI nonces. `MemoryCacheAdapter` is the
  default (single API process only) and `runCacheConformance` is the pass bar
  for shared adapters such as Redis. Without an injected sink, unexpected
  (5xx) errors are written as one JSON line to `console.error`; the entry
  fields match `error-log-adapter`'s `ErrorLogEntry`, so its `log` can be
  passed as `errorSink`. A failing sink never changes a response. New
  `ReactiveLmsModule` options `cache` and `errorSink`.
- `@richardmcquiston01/reactive-lms-admin` (D2): theme-free Angular admin
  scaffold styled only through `--rlms-admin-*` CSS custom properties.
  `provideReactiveLmsAdmin` and `reactiveLmsAdminRoutes` expose the extension
  points: navigation items, replaceable screens (`ADMIN_SCREEN_OVERRIDES`),
  header and footer content slots, a wrappable API client
  (`wrapAdminApiClient`), and a capability check that hides navigation the
  user cannot use. Screens are placeholders until 0.3.0. `standalone-web`
  re-exports it alongside the player.
- Module tree (D5): `parent_module_id` on `course_module` and container
  modules ("blocks") with no content package, nested up to five levels
  (`MODULE_TREE_INVALID`). A module is available only if every ancestor block's
  rules hold; a failed launch names the blocking block. Blocks are not
  launchable (`MODULE_NOT_LAUNCHABLE`), do not count toward section
  completion, and cannot be deleted while they hold modules
  (`MODULE_HAS_CHILDREN`). New `POST course-sections/:id/blocks` endpoint;
  `PATCH` on a module can re-parent it. Migration `0001` was edited in place.
- Versioned module availability conditions (D5): `{ version: 1, all | any: [...] }`
  with nested groups and four condition types: `module_completed`,
  `date_window`, `min_score`, and `group_member`. Rules are validated on write
  (`AVAILABILITY_INVALID`, 400, listing every problem with its path) and
  evaluated at launch; a failed launch reports every unmet condition in
  `details.unmet`. The older single-object shape is still accepted, upcast on
  write, and read as version 1; invalid stored rules fail closed.
- `BlobStorageAdapter` (D11) replaces `StorageAdapter`: stream-based and
  key-based, with `put`, `get` (optional byte range), `head`, `list`, `remove`,
  and `removePrefix`. It returns results instead of throwing, exposes no local
  paths and no public URLs, and shares key normalization (`normalizeBlobKey`)
  across adapters.
- `FilesystemBlobStorageAdapter` (atomic writes, lazily opened reads, pruned
  empty directories) and `MemoryBlobStorageAdapter`, both passing the shared
  conformance suite exported from `@richardmcquiston01/reactive-lms-core/testing`
  as `runBlobStorageConformance`. It is the pass bar for the 1.0.0 S3 adapter.
- `extractZipToStorage`: ZIP extraction moved out of storage adapters so every
  store gets the same zip-bomb limits, path checks, and content types.
- The standalone content endpoint streams files and supports a single `Range`
  header (206 and 416 responses), so media can seek without buffering.
- `PersistenceDialect` contract and `DialectRegistry` (D8). Postgres ships as
  the built-in dialect; a host can register another or replace one.
  `createPersistenceDataSource` takes a dialect object or registered name.
- CI now runs the persistence integration tests against a Postgres 16 service,
  including a round trip of JSON, UTC timestamps, and binary document bodies.
- ESLint (flat config, typescript-eslint) and Prettier with an `.editorconfig`;
  `bun run lint`, `lint:file`, `format`, and `format:check`. A lint rule keeps
  the shared package free of Nest, Angular, TypeORM, Redis, and Tailwind
  imports.
- GitHub Actions CI running typecheck, lint, format check, and tests on pull
  requests and pushes to `main` and `dev`.
- `GROK_PLAN.md` implementation plan and `docs/TECHNOLOGY.md` stack spec
  (Postgres first / multi-DB later, Redis behind a cache adapter, Angular 18+
  with Tailwind and Material on the demo app)
- SCORM 1.2 import, launch, CMI store, and `window.API` player bridge:
  parse `imsmanifest.xml` activity trees, persist CMI (`cmi.core.*`,
  suspend_data, comments; objectives in extras), `GET`/`PUT
  /scorm/attempts/:id/cmi`, map `lesson_status` and `score.raw` onto
  `ProgressSink`, debounce Commit 500ms
- `@richardmcquiston01/reactive-lms-nest` `ReactiveLmsModule.registerAsync` with REST + OpenAPI
  for packages, course templates/offerings/sections, modules, enrolment,
  launches, and progress; `LmsError` filter returns `{ code, message }`
- `@richardmcquiston01/reactive-lms-standalone-api` boots that module with a filesystem dataroot
  (`RLMS_DATAROOT`), `GET /health`, `/lms/content/**`, and a fixed demo learner
- `@richardmcquiston01/reactive-lms-player` Angular standalone `RlmsPlayerComponent` plus
  `provideReactiveLms`; HTML5 `postMessage` mapper posts launch progress
- `@richardmcquiston01/reactive-lms-core` course spine: `ModuleService` places/reorders imported
  packages as course modules; `EnrolmentService` supports `manual`, `self`
  (open window + optional key), and `group` methods; `LaunchService` launches
  HTML5 modules in an iframe; `ProgressSinkService` rolls up
  `registration.status` from module completion; `event_log` records
  `package.imported`, `enrol.joined`, `launch.started`, `progress.committed`
- Shared error codes for module availability, enrolment gates (403), and
  package/module/registration not-found (404)
- `@richardmcquiston01/reactive-lms-core` HTML5 import pipeline: deterministic package detection,
  `Html5Runtime`, `FilesystemStorageAdapter` (ZIP-bomb limits + optional
  antivirus hook), and `PackageImporter` that stores a ZIP and persists a
  `ContentPackage` + `ActivityNode`
- `@richardmcquiston01/reactive-lms-persistence` LIS-shaped `rlms_*` TypeORM schema, host-safe
  `createPersistenceDataSource` factory, and `0001-initial-schema` migration
- `@richardmcquiston01/reactive-lms-shared` LMS contracts: package/registration enums, `LearnerRef`,
  `NormalizedProgress`, launch models, adapter interfaces (`ContentRuntime`,
  identity/capability/enrolment/storage), content package / registration / launch
  DTOs, and `LmsError` with HTTP status mapping
- Bun workspaces monorepo with eight packages: `shared`, `persistence`, `core`,
  `nest`, `player`, `admin`, `standalone-api`, and `standalone-web` (all
  `@richardmcquiston01/reactive-lms-*`)
- Root scripts: `typecheck`, `test`, `test:file`, `lint`, `lint:file`
- `tsconfig.base.json`, `.env.example`, and `docs/STANDARDS.md`
- `docs/PLAN_0.2.0.md`: plan for reconciling the foundation workspace with the
  roadmap decisions.
- `ROADMAP.md` with milestones, exit criteria, and open design decisions.
- Roadmap adopts `@richardmcquiston01/error-log-adapter` and
  `@richardmcquiston01/storage-adapters`.

### Changed

- Breaking, pre-release: the Nest module option `storageAdapter` is now
  `blobStorage`, the token `RLMS_STORAGE_ADAPTER` is `RLMS_BLOB_STORAGE_ADAPTER`,
  the antivirus hook and zip-bomb limits are options on `PackageImporter` (and
  `ReactiveLmsModule`), and `LaunchService` no longer takes a storage argument.
- Entities use portable TypeORM column types (D9): `json`, `decimal`, and
  `Date` replace `jsonb`, `numeric`, and `timestamptz`; xAPI document bodies are
  stored as base64 `text`. Native Postgres types stay in the Postgres migration,
  which keeps `jsonb` and `timestamptz` (UTC instants).
- The Postgres migration moved to `migrations/postgres/` and was edited in
  place (never applied): its name now carries the timestamp TypeORM requires,
  and `rlms_xapi_document.body` is `text`.
- Packages renamed from `@reactive-lms/*` to
  `@richardmcquiston01/reactive-lms-*` (D4) and versioned 0.2.0.
- Roadmap: decided to keep an own `BlobStorageAdapter` for package files (D11).
- Roadmap: `error-log-adapter` is optional (D12); implementation starts once
  `storage-adapters` and `error-log-adapter` reach stable 1.0 (D13).
- Roadmap: decided the git workflow (D10).
- Roadmap: decided the standards-support approach (D1).
- Roadmap: decided the reusable `@richardmcquiston01/reactive-lms-admin` package, first screens in
  0.3.0 (D2).
- Roadmap: decided portable TypeORM column types in entities (D9).
- Roadmap: decided filesystem blob storage first and S3-compatible storage
  in 1.0.0 (D3).
- Roadmap: decided to publish under the `@richardmcquiston01` npm scope (D4).
- Roadmap: decided learning paths: module tree and conditions in 0.3.0, reusable
  path entity in 1.2.0 (D5).
- Roadmap: decided certificates: completion events in 0.9.0, built-in
  certificates in 1.3.0, Open Badges 3.0 in 1.4.0 (D6).
- Roadmap: decided Redis in standalone: in-memory through 1.0, opt-in Redis in
  1.1.0 (D7).
- Roadmap: decided MySQL/MariaDB then SQLite, behind an extensible dialect
  contract hosts can override (D8).
- Roadmap: standalone-api logs to console plus a rotating JSON file by default
  when `error-log-adapter` is installed (D12).

### Fixed

- `standalone-api` now runs pending migrations on start, so a fresh empty
  database works without a separate step. Set `RLMS_RUN_MIGRATIONS=false`
  (or `0`, `no`, `off`) to apply migrations yourself; an unrecognised value
  stops the process with a message naming the variable. Previously the app
  started against an empty database and every request failed.
- Admin list loading could show stale data when two loads overlapped. On the
  packages screen, importing a package while the first list was still loading
  could let the older response overwrite the refreshed list and hide the new
  package. The module-tree screen had the same flaw, including when switching
  sections quickly. Only the newest response is applied now, and the import
  form is disabled until the first list has loaded.
- SCORM 1.2: a stale attach no longer deletes a newer `window.API`
- SCORM 1.2: flush a pending Commit on player destroy; coerce numeric
  CMI values so `score.raw` hydrates; accept empty / `null` /
  `undefined` Initialize-Commit-Finish args; re-apply LMS-owned CMI
  keys after hydrate; reload the SCO when launch inputs change; show
  CMI hydrate errors instead of a blank frame
- HTML5 `complete` writes progress when a module has no stored
  `activityNodeId` by resolving the package entry node and putting it on
  launch `runtimeConfig`
- Nest catch-all exception filter returns `{ code, message }` for
  HttpException, TypeORM, and unexpected errors
- Angular player ignores `postMessage` events that are not from the
  content iframe
- HTML5 import detects ZIP types from central-directory names without inflating
  payloads; a failed persist deletes the original ZIP and extract prefix
- Shared `LMS_ERROR_HTTP_STATUS` maps `PACKAGE_ZIP_BOMB`, `PACKAGE_INVALID_ZIP`,
  `STORAGE_KEY_*`, and `LAUNCH_NOT_IMPLEMENTED`

[Back to Top](#changelog)

## 0.1.0 - 2026-10-20

### Added

- Root `package.json` (v0.1.0) with `funding` link.
- `donate.svg` QR code and "Buy Me a Coffee" README section.

### Changed

- Rewrote `README.md`.
- Locked the stack in `docs/TECHNOLOGY.md`: NestJS + TypeORM for the
  API; Angular 18+ + TailwindCSS + RxJS for the demo. Angular Material
  is no longer a required demo dependency.

[Back to Top](#changelog)

---

[Back to README](./README.md)

# ROADMAP

[Back to README](./README.md)

| [Adopted packages](#adopted-packages) | [Principles](#principles) | [Milestones](#milestones) | [0.1.0 — Foundation ✅](#010--foundation-) | [0.2.0 — Scaffold, contracts, schema ✅](#020--scaffold-contracts-schema-) | [0.3.0 — Course container + HTML5](#030--course-container--html5) | [0.4.0 — SCORM 1.2](#040--scorm-12) | [0.4.1 — AICC (HACP) (D16)](#041--aicc-hacp-d16) | [0.5.0 — xAPI LRS + cmi5](#050--xapi-lrs--cmi5) | [0.6.0 — SCORM 2004 (CMI, navigation, sequencing spike)](#060--scorm-2004-cmi-navigation-sequencing-spike) | [0.7.0 — H5P](#070--h5p) | [0.8.0 — LTI 1.3 Platform + Advantage](#080--lti-13-platform--advantage) | [0.9.0 — Integration story](#090--integration-story) | [1.0.0 — First stable release](#100--first-stable-release) | [1.1.0 — Portability](#110--portability) | [1.2.0 — Learning paths (D5, option C)](#120--learning-paths-d5-option-c) | [1.3.0 — Built-in certificates (D6, option C)](#130--built-in-certificates-d6-option-c) | [1.4.0 — Open Badges 3.0 credentials (D6, option D)](#140--open-badges-30-credentials-d6-option-d) | [1.5.0 — Learner engagement extension (D14)](#150--learner-engagement-extension-d14) | [Later](#later) | [Non-goals (v1)](#non-goals-v1) | [Open design decisions](#open-design-decisions) |

Release plan for ReactiveLMS, derived from [GROK_PLAN.md](GROK_PLAN.md).
The plan holds the detail (domain model, API surface, step lists); this file
holds the order, the exit criteria, and the decisions still open.

Status key: ✅ done · 🚧 in progress (partly built) · ⬜ planned · ⏸ waiting · ❓ blocked on a decision

## Adopted packages

| Package | Role in ReactiveLMS | Where |
| ------- | ------------------- | ----- |
| `@richardmcquiston01/error-log-adapter` | Optional (D12): operational error logging behind an injected `ErrorLogAdapter`, with a built-in console fallback. Adapters never throw, which fits the "catch everything, exit gracefully" rule. `LmsError` maps onto `ErrorLogEntry` (`code`, `message`, `cause`, `source`). Host chooses the sink (console, webhook, Postgres, S3, ...). | 0.2.0 |
| `@richardmcquiston01/storage-adapters` | Small key-value state behind `CacheAdapter` (`memoryAdapter` in v1; its Postgres/other adapters and `withReadCache`/`withRetry` wrappers for later). Typed results with revisions suit cmi5 token and LTI nonce handling. | 0.3.0 / 1.1.0 |

Boundaries, so the two don't blur:

- **`event_log` (database) stays.** It is the product's audit trail (import,
  launch, grade, enrol, GDPR export). The error-log adapter is for operational
  failures and does not replace it.
- **Package files do not go through `storage-adapters`.** It is a string
  key-value contract (some backends cap values around 1 MB). Imported ZIPs,
  extracted trees, and H5P libraries need streaming binary I/O, so
  `BlobStorageAdapter` stays our own interface (D11).
- Both packages are Apache-2.0 and zero-dependency at the core. Our MIT
  license is unaffected; we depend on them, we don't redistribute them.

[Back to Top](#roadmap)

## Principles

- **Prove the spine first.** HTML5 plus the course container ships before the
  hard standards.
- **Don't claim a format until its fixture test is green.**
- **Own the domain, borrow the runtimes.** No commercial LMS engine.
- **Not a campus VLE.** Quizzes, forums, certificates, and similar features
  are out of scope for v1 (see [Non-goals](#non-goals-v1)).
- **Host-safe.** Tables are prefixed `rlms_`; identity, authorization, storage,
  and cache are injected adapters.

[Back to Top](#roadmap)

## Milestones

| Version | Theme                       | PRs (GROK_PLAN §14) | Status |
| ------- | --------------------------- | ------------------- | ------ |
| 0.1.0   | Specs, stack, repo hygiene  | —                   | ✅     |
| 0.2.0   | Scaffold + contracts + schema | 0, 1, 2           | ✅ released 2026-10-29 (see `docs/PLAN_0.2.0.md`) |
| 0.3.0   | Course container + HTML5 + first admin screens | 3 | 🚧 course spine, HTML5, Nest API, module tree and conditions, blob conformance suite, and the admin module-tree, section list, package list and upload, placement, enrolment, progress, and interaction-answer screens built |
| 0.4.0   | SCORM 1.2                   | 4                   | 🚧 runtime, CMI store, player bridge, and fixture packages, `masteryscore`, and an automated run-time conformance suite, `cmi.interactions` with stored answers, asset completion, and Content Aggregation Model checks built and run end to end in a browser; the official ADL Test Suite could not be run on a current system (see `docs/SCORM_1_2_CONFORMANCE.md`) |
| 0.4.1   | AICC (HACP)                 | —                   | 🚧 (D16) import, launch, and the HACP endpoint built, and packages exported by `lms-package-maker` import, launch, score, complete, and resume in a browser; the format is not claimed until a package from an independent tool passes (see the spec gap) |
| 0.5.0   | xAPI LRS + cmi5             | 5                   | ⬜     |
| 0.6.0   | SCORM 2004 (CMI, nav, sequencing spike) | 6a, 6b  | ⬜     |
| 0.7.0   | H5P                         | 7                   | ⬜     |
| 0.8.0   | LTI 1.3 Platform + Advantage| 8                   | ⬜     |
| 0.9.0   | Nest module, Angular player, standalone demo, reporting | 9, 10 | ⬜     |
| 1.0.0   | Hardening, docs, first stable release | —         | ⬜     |
| 1.1.0   | MySQL/MariaDB and SQLite dialects, opt-in Redis | 11 | ⬜     |
| 1.2.0   | Reusable learning paths (D5)  | —                 | ⬜     |
| 1.3.0   | Built-in certificates (D6, option C) | —               | ⬜     |
| 1.4.0   | Open Badges 3.0 credentials (D6, option D) | —         | ⬜     |
| 1.5.0   | Learner engagement extension (D14) | —         | ⬜     |
| later   | SCORM 2004 sequencing, only if the 0.6.0 spike fails | 6b | ⬜     |

Order notes: after 0.3.0, the cmi5, SCORM 2004, H5P, and LTI work depends only
on the shared pipeline and can run in parallel; the order above is a default,
not a constraint. LTI depends only on the schema (PR 2). AICC (0.4.1) depends only on the
SCORM 1.2 CMI store.

[Back to Top](#roadmap)

## 0.1.0 — Foundation ✅

- Design spec, technology stack, implementation plan
- MIT license, README, CHANGELOG, funding metadata

[Back to Top](#roadmap)

## 0.2.0 — Scaffold, contracts, schema ✅

**Delivers**

- Bun workspace with eight packages: `shared`, `persistence`, `core`, `nest`,
  `player`, `admin`, `standalone-api`, `standalone-web`
- `docs/STANDARDS.md` pinning exact spec versions
- `@richardmcquiston01/reactive-lms-shared`: enums, DTOs, `LmsError`, `ContentRuntime`,
  `IdentityAdapter`, `CapabilityAdapter`, `BlobStorageAdapter`, `CacheAdapter`
- Optional `@richardmcquiston01/error-log-adapter` support as the operational
  error sink (see [Adopted packages](#adopted-packages))
- `@richardmcquiston01/reactive-lms-persistence`: LIS-shaped TypeORM entities, `0001` migration,
  `createPersistenceDataSource`, and the `PersistenceDialect` contract with a
  dialect registry (D8). Postgres ships as the first dialect, and is
  overridable like any other.

**Done when:** migrations apply to an empty Postgres and the unique
constraints exist; another package can import from `@richardmcquiston01/reactive-lms-shared`.

**Verified:** CI applies the migration to an empty Postgres 16 and runs the
persistence integration tests, including the unique constraints.

**Not included:** the `storage-adapters`-backed cache and the
`error-log-adapter` wiring, which D13 holds until both packages reach 1.0.
`CacheAdapter` ships with an in-memory implementation and `ErrorSink` with a
console fallback, so nothing else waits on them.

**Guardrail:** dump the database and get an explicit OK before running
migrations against any shared database.

[Back to Top](#roadmap)

## 0.3.0 — Course container + HTML5

**Delivers:** package import (ZIP limits, antivirus hook), filesystem storage
outside the web root, course sections and modules, enrolment (`manual`,
`self`, `group`), launch, the HTML5 `postMessage` contract, event log, and
the first Angular player.

**Admin library (D2):** the first `@richardmcquiston01/reactive-lms-admin` screens ship here:
package upload, section and module placement, enrolment, and a basic section
progress view. The extension points (navigation token, replaceable screens,
content-projection slots, wrappable API client, `CapabilityAdapter`
permissions) exist from this release so they are exercised before more
formats arrive. `standalone-web` is a thin app composing `admin` and `player`.

**Module structure and conditions (D5, option B):** modules form a tree
through an optional `parent_module_id` (chapters or blocks), and
`availability_json` is a versioned condition list, for example
`{ version: 1, all: [...] }` with `any` also allowed. Condition types: previous
module complete, date window, minimum score, group membership. Conditions are
evaluated at launch, and the admin screens show the module tree. If 0.3.0
grows, the chapter tree may slip to 0.9.0; the condition list stays.

**Done when:** a section with one HTML5 module that posts `complete` marks the
module and section `completed`; a two-module section requires both; a module
with an unmet condition refuses to launch; and the
same flow works end to end through the admin screens in `standalone-web`; and
the filesystem `BlobStorageAdapter` passes the shared adapter conformance
suite (D3).

[Back to Top](#roadmap)

## 0.4.0 — SCORM 1.2

**Delivers:** manifest parsing, CMI store with error codes, `window.API`
bridge, resume of `lesson_location` and `suspend_data`.

**Done when:** a known-good SCORM 1.2 sample launches, bookmarks, scores, and
completes, and a refresh resumes.

[Back to Top](#roadmap)

## 0.4.1 — AICC (HACP) (D16)

**Delivers:** an `aicc` package type. Import detects the course description
files (`*.crs`, `*.au`, `*.des`, `*.cst`) at the package root and parses them
into the course, its assignable units, and each unit's launch file and mastery
score. A HACP endpoint answers `GetParam`, `PutParam` and `ExitAU` from the
content, on top of the SCORM 1.2 CMI store and its validation (status, score,
location, suspend data, time). A launch gives the content `AICC_SID` and
`AICC_URL`, with a session id the LMS makes and ends at `ExitAU`.

**Done when:** the AICC packages exported by `lms-package-maker` (D15) import,
launch, bookmark, score, complete, and resume after a refresh, and a session
that has been exited refuses further requests with an AICC error.

**Notes**

- Content is served from our origin (D3), so the content's POST to the HACP
  endpoint is same-origin and needs no CORS handling here.
- The server re-validates every `PutParam` (D1); a second `ExitAU` or a
  request for an unknown session returns an AICC error, never a crash.
- **Spec gap:** the AICC CMI001 document is not in this repo. The HACP details
  (exit flags such as `Incomplete,Suspend`, the `Score` field order, the
  `version` value, the `.au` column set) come from public descriptions and
  sample implementations, and `lms-package-maker`'s AICC export was written
  from the same sources. Agreement between the two proves consistency, not
  correctness. Before the format is claimed (see Principles), check the
  details against the CMI001 text or a real AICC package from another tool.
  **Partly checked (2026-11):** `lms-package-maker`'s AICC packages import and
  run on SCORM Cloud, a third-party LMS: view-all completion, quiz `passed`
  (100%) and `failed` (40%, pass mark 80%), resume, and the exit. That shows
  one independent LMS accepts the exit flags, `Score` order, `version` 3.5 and
  `.au` layout the exporter uses and this LMS serves. It tested the exporter
  against another LMS, not this LMS against another tool's package, so the
  CMI001 text is still unread and the format claim still waits.
- **HACP choices** (also unchecked against CMI001): the launch gives the
  content `AICC_SID`, which is the attempt's session id, and `AICC_URL`, the
  absolute address `<API root>/aicc/hacp` (the content needs an absolute
  address; set `publicBaseUrl` behind a proxy that changes the host or scheme).
  The endpoint has no sign-in: the session id is the only credential, and it
  works only while the attempt is open. Every outcome is an HTTP 200 reply with
  an error code in the body, as HACP defines, including a request whose body
  cannot be read or is too large and a method other than POST (error 1 with the
  reason); only a server fault is a 5xx. An unknown, ended, replaced, or
  non-AICC session is always error 3 with the same words; an unknown command,
  an empty `PutParam`, or a value the CMI store refuses is error 1 naming the
  value, and nothing is saved. `PutParam` reads `[Core]` location, status with
  an exit flag (`Time-out`, `Suspend`, `Logout`, or `T`, `S`, `L`), score
  (`raw[,max[,min]]`), and time, and `[Core_Lesson]` as suspend data; keys only
  the LMS sets are ignored. `GetParam` also sends `Lesson_Mode` in `[Core]`,
  `[Core_Vendor]` (launch data), and `[Student_Data]` (mastery score, time limit
  and action). `ExitAU` adds the session time to the total, applies the mastery
  score, and ends the attempt. `au_password` is not checked.
- **Import choices** (also unchecked against CMI001): `core_vendor` becomes the
  launch data the content reads back; `web_launch` is appended to `file_name`
  as launch parameters; `time_limit_action` (`E,M`, `E,N`, `C,M`, `C,N`) is
  stored as the SCORM 1.2 words so the CMI store applies it unchanged; a
  `max_time_allowed` of all zeros means no limit; `au_password` is not stored.
  The import is refused, naming the unit, for a missing launch file, a
  `mastery_score` outside 0 to 100, a malformed time, a unit or block placed
  twice, or a `.cst` without a `ROOT` block. A unit the `.cst` leaves out is
  placed after the others.
- Not in scope: the optional `.ort`, `.pre` and `.cmp` files, blocks beyond
  `ROOT`, and `PutComments`, `PutObjectives`, `PutInteractions`, `PutPath` and
  `PutPerformance` (answered with a success response and ignored).

[Back to Top](#roadmap)

## 0.5.0 — xAPI LRS + cmi5

**Delivers:** statement and document resources, `cmi5.xml` import (1000+
AUs), one-time auth tokens, statement guard, `abandoned` handling, `moveOn`
and `satisfied` statements.

**Done when:** a cmi5 sample AU initializes, passes, terminates, and the
registration satisfies per `moveOn=Passed`.

[Back to Top](#roadmap)

## 0.6.0 — SCORM 2004 (CMI, navigation, sequencing spike)

**Delivers:** `window.API_1484_11`, independent `completion_status` and
`success_status`, Next/Previous/TOC from the activity tree.

**Done when:** a SCORM 2004 sample without complex sequencing reports both
statuses independently.

[Back to Top](#roadmap)

## 0.7.0 — H5P

**Delivers:** `.h5p` import, shared libraries by `machineName-major.minor`,
iframe runtime, xAPI events forwarded into the LRS and progress.

**Done when:** an official multiple-choice sample records a score.

[Back to Top](#roadmap)

## 0.8.0 — LTI 1.3 Platform + Advantage

**Delivers:** deployment registry, OIDC login, resource-link launch, Deep
Linking 2.0, AGS 2.0, NRPS 2.0, single-use nonces.

**Done when:** an LTI 1.3 reference tool launches and posts a grade that
appears on the registration.

[Back to Top](#roadmap)

## 0.9.0 — Integration story

**Delivers**

- `ReactiveLmsModule.registerAsync` with a copy-paste host example
- Embeddable vs standalone migrations split
- Complete OpenAPI
- Packaged Angular libraries (`provideReactiveLms`, `provideReactiveLmsAdmin`),
  both theme-free
- Admin screens extended for every implemented format, plus reports and
  transcripts
- Standalone Angular + Tailwind demo (Tailwind lives only here)
- Progress stream (SSE), accessibility pass on the player
- Completion events (D6, option B): `registration.completed`, module
  completion, and similar events delivered to the host through an injected
  event hook, so a host can issue its own certificates
- GDPR export/forget, section export, section report and transcript endpoints

**Done when:** a fresh clone can `bun install`, start standalone, and import
one package of each implemented type; a host app can add the Nest module and
Angular player without forking.

[Back to Top](#roadmap)

## 1.0.0 — First stable release

- Publish strategy executed: stable 1.0.0 published as `latest` (D4)
- S3-compatible `BlobStorageAdapter` (S3, MinIO, R2, Spaces), passing the
  shared adapter conformance suite (D3)
- Conformance fixtures green for every claimed format
- Security review: ZIP handling, token scoping, LTI key handling
- Docs: embedding guide, adapter guide, upgrade notes

[Back to Top](#roadmap)

## 1.1.0 — Portability

- MySQL/MariaDB dialects, then SQLite (D8), built on the dialect contract
  from 0.2.0. MySQL and MariaDB are separate TypeORM drivers and both run in
  CI. SQLite is documented as non-production for LRS-heavy workloads.
- Dialect extension guide: how a host adds another TypeORM-supported database
  (for example SQL Server) or overrides a built-in dialect
- Opt-in Redis for `standalone-api` (D7): when `REDIS_URL` is set, the cache
  uses `redisAdapter` from `@richardmcquiston01/storage-adapters` through an
  `ioredis` client; unset, it stays in-memory. Docs say when to turn it on
  (more than one API process).
- Per-driver integration tests behind env flags

[Back to Top](#roadmap)

## 1.2.0 — Learning paths (D5, option C)

**Delivers:** a reusable, versioned `learning_path` entity with
`learning_path_item` rows, attached to `course_template`. The item structure
is the module tree and condition list from 0.3.0, extracted. A section either
links to a path version or keeps ad-hoc modules as before.

- Nullable `learning_path_id` (and pinned version) on `course_section`, so
  sections built in 0.3.0 keep working untouched
- Path API, admin screens, and section-to-path linking
- Intentional post-1.0 scope addition: GROK_PLAN listed learning paths as a
  non-goal for v1

**Done when:** one path is linked to two sections; editing the path publishes
a new version that sections can adopt; unlinked sections are unchanged.

[Back to Top](#roadmap)

## 1.3.0 — Built-in certificates (D6, option C)

**Delivers:** a certificate template per course or offering, issued on
completion, with a unique verification code and a public verification
endpoint. Optional expiry. Files stored through `BlobStorageAdapter`; admin
screens for templates; PDF output with a lightweight library such as
`pdf-lib` rather than a headless browser.

- GDPR: the learner's name on a certificate is PII, so "forget" must
  anonymise or revoke issued certificates; designed up front
- Intentional post-1.0 scope addition: certificates were a v1 non-goal

**Done when:** completing a section issues a certificate whose code verifies
at the public endpoint, and forgetting the learner anonymises it.

[Back to Top](#roadmap)

## 1.4.0 — Open Badges 3.0 credentials (D6, option D)

**Delivers:** signed, verifiable credentials built on the 1.3.0 issuing flow,
using the 1EdTech Open Badges 3.0 standard: issuer key management, credential
signing, and a verification path. Extends C; it does not replace it.

[Back to Top](#roadmap)

## 1.5.0 — Learner engagement extension (D14)

**Delivers:** an opt-in package, `@richardmcquiston01/reactive-lms-engagement`,
with spaced-repetition review and lightweight gamification. The core never
depends on it.

- `ReviewScheduler` interface with an SM-2 implementation; FSRS later with
  fixed default parameters (no per-tenant training)
- Instructor-curated review items per content module (never per block); items
  derived from H5P or xAPI statements are a later option
- Every review attempt is logged; the server computes the next due date from
  the learner's grade, never the browser
- Small daily sessions (3 to 10 items) with overdue items spread out, and a
  link back to the source module after repeated lapses
- Streaks (with freezes), an append-only point ledger, and milestone badges
  that reuse the 1.3.0 issuing flow and can become Open Badges 3.0
  credentials at 1.4.0; leaderboards are opt-in and scoped to a section
- Owns its own `rlms_` tables (portable entity types per D9), included in
  `GET /people/:id/export` and `DELETE /people/:id/forget`
- UI as replaceable Angular components through the D2 extension points,
  which gain slots for extra course tabs and report columns here

**Done when:** a learner reviews due items in the player, the next due date
follows the scheduler, a streak and a badge are awarded, and forgetting the
learner removes their review state and logs.

[Back to Top](#roadmap)

## Later

- SCORM 2004 sequencing, only if the 0.6.0 spike fails ADL conformance (own
  plan; no commercial engine unless the owner decides otherwise)

[Back to Top](#roadmap)

## Non-goals (v1)

Native quizzes/QTI, forums/assignments/calendar/chat, competencies,
content bank, plugin themes/blocks/formats, authoring, marketplace/e-commerce,
social features (feeds, chat; gamification is allowed only in the D14 extension package), built-in IdP, LIS SOAP/LDAP, LTI 1.1, LTI dynamic
registration/proctoring/Caliper, acting as an LTI Tool, Moodle `.mbz`,
multi-tenant billing, native mobile apps.

[Back to Top](#roadmap)

## Open design decisions

Recommendations are defaults, not agreements. Each blocks the milestone shown.

| #  | Decision | Blocks | Recommendation |
| -- | -------- | ------ | -------------- |

### Decided

- **D11 — Own `BlobStorageAdapter`** (decided 2026-10-20). Package files
  (ZIPs, extracted trees, H5P libraries) go through a ReactiveLMS-owned
  streaming binary interface in `@richardmcquiston01/reactive-lms-shared`.
  `@richardmcquiston01/storage-adapters` is used only for small key-value
  state behind `CacheAdapter`. Revisit if that package gains a binary/stream
  adapter.
- **D12 — `error-log-adapter` is an optional dependency** (decided
  2026-10-20). `core` and `nest` code against an `ErrorLogAdapter` interface
  and run without the package installed, falling back to a built-in console
  logger. Hosts that want other sinks install the package and inject an
  adapter.
  - **Standalone default sink:** when the package is installed,
    `standalone-api` logs through a `CompositeErrorAdapter` of
    `ConsoleErrorAdapter` plus `JsonFileErrorAdapter` in NDJSON mode with size
    rotation (`maxBytes`, `maxFiles`). The log directory is configurable and
    defaults to a `logs` folder under the data directory, outside the web
    root. Without the package, the built-in console fallback applies.
  - Caveat from the package: file rotation assumes a single writing process.
    Running several `standalone-api` processes (see D7) needs a different
    sink per process or a shared one such as a webhook or database adapter.
- **D13 — Start gate** (decided 2026-10-20). ReactiveLMS implementation
  (0.2.0) starts once both `@richardmcquiston01/storage-adapters` and
  `@richardmcquiston01/error-log-adapter` have stable 1.0 releases (currently
  0.20.0 and 0.15.0). No pre-1.0 version pinning or wrapping is needed as a
  result; depend on released 1.x versions.
- **D14 — Learner engagement extension** (recorded 2026-10-21 at the
  owner's request). Design only; no work starts before 1.0.0 (target 1.5.0).
  - **Package:** opt-in `@richardmcquiston01/reactive-lms-engagement`. Hosts
    register it in their Nest module configuration; nothing runs otherwise.
    It consumes the 0.9.0 completion events hook and progress stream, and
    never writes to `event_log`, which stays the audit trail.
  - **Scope:** spaced-repetition review (SM-2 behind a `ReviewScheduler`
    interface, FSRS later) and lightweight gamification (streaks, points,
    milestone badges). Moves "gamification" out of the v1 non-goals for this
    package only; feeds, chat, and forums remain non-goals. Overrides the
    GROK_PLAN "no gamification" default.
  - **Review items:** instructor-curated and tied to `course_module`, because
    curation is per placement; blocks cannot have items. H5P/xAPI-derived
    items are a later option.
  - **Dependencies:** state caching goes through the injected `CacheAdapter`
    only, with no direct `storage-adapters` dependency, so the D13 gate does
    not reach this package.
  - **GDPR:** review state, logs, streaks, points, and badge awards are
    personal data. Export includes them; forget deletes them. Only genuinely
    anonymised aggregates may remain.
  - **Guardrails:** reward consistency over speed; opt-in leaderboards scoped
    to a section or cohort; streak freezes; points weighted by difficulty or
    lapse history; measure effect (daily active reviewers, completion rate,
    retention on due items, A/B against a no-review control) before launch.
  - **Open:** whether FSRS ever justifies parameter training for a
    multi-tenant host (default: no).
- **D15 — Tandem development with `lms-package-maker`** (recorded
  2026-11-04, a note for later). The owner is building a package exporter
  (a Captivate-style authoring tool) in
  `RichardMcQuiston01/lms-package-maker`. Its exported packages (SCORM 1.2,
  HTML5, later others) are intended as real test content for this LMS, so the
  two projects can evolve together.
  - **Scope:** authoring stays a non-goal here; the exporter is a separate
    project. This LMS only imports, launches, and tracks its output.
  - **Revisit** when the exporter repo has more code. Then: try its packages
    through import and launch, and consider using them as the SCORM 1.2
    fixtures for 0.4.0 alongside the ADL conformance check.
  - **No work is planned or blocked** on this until then.
- **D16 — AICC support** (recorded 2026-11-08 at the owner's request).
  Moves AICC from the v1 non-goals into the plan, as 0.4.1, and answers
  GROK_PLAN §13 question 6 ("out of scope unless requested") with "requested".
  - **Why:** `lms-package-maker` now exports AICC packages (D15) and this LMS
    is the test target for its output; AICC packages also remain in use in
    older course libraries.
  - **Scope:** AICC level 1 over HACP, one assignable unit under `ROOT`, built
    on the SCORM 1.2 CMI store (see 0.4.1). No JavaScript-API AICC.
  - **Risk:** the protocol details are not yet checked against CMI001 (see the
    0.4.1 notes). No format claim until a fixture from an independent tool
    passes, per the Principles.
  - **Sequencing:** after the 0.4.0 conformance run, in parallel with 0.5.0
    work if wanted; nothing else waits on it.
- **D10 — Git workflow** (decided 2026-10-20, per the owner's git-workflow
  skill). Long-lived branches: `main` (production) and `dev` (development);
  there is no `staging` branch. New work goes on `feature/<name>` off `dev`
  and merges back to `dev` by PR; `dev` reaches `main` by PR. Fixes use
  `hotfix/<name>` off the affected branch and merge back to it; a hotfix off
  `main` is also merged into `dev`. PRs merge with a merge commit (no squash
  or rebase), `dev` is fast-forwarded to `main` after a promotion, and
  branches are not deleted after merging. Commits use Conventional Commits
  with a subject of 50 characters or fewer and a body that explains why.
  Supersedes the "after confirmation" wording in GROK_PLAN.md.
- **D1 — Standards support** (decided 2026-10-20). One `ContentRuntime`
  interface per format, mixing libraries with our own code. The server never
  trusts the browser for scoring or completion; it re-validates every commit.

  | Standard | Browser side | Server side (ours) |
  | -------- | ------------ | ------------------ |
  | SCORM 1.2 | `scorm-again` (MIT) | CMI validation and persistence |
  | SCORM 2004 | `scorm-again`, including its sequencing | Manifest parser feeding the activity tree and sequencing rules; CMI persistence |
  | xAPI | `@xapi/xapi` (MIT) | Own LRS |
  | cmi5 | Own launch and token flow, `@xapi/xapi` | `cmi5.xml` import, statement guard, `moveOn` |
  | H5P | `h5p-standalone` (MIT) | `.h5p` import; events forwarded to the LRS |
  | LTI 1.3 | Own platform | `jose` (MIT) for JWT/OIDC; own AGS, NRPS, Deep Linking |
  | AICC | None; the content's own code POSTs to the HACP endpoint | Own HACP endpoint on the SCORM 1.2 CMI store; `.crs`/`.au`/`.des`/`.cst` import (D16) |
  | HTML5 | Own `postMessage` contract | Own |

  Rules that follow from it:
  - `scorm-again` sits behind a thin wrapper in `core` (single-maintainer
    dependency; limits the blast radius).
  - No format is called supported until its fixture test is green; SCORM 1.2
    and 2004 also pass ADL conformance before release.
  - The 0.6.0 spike checks `scorm-again`'s sequencing against the ADL suite.
    If it fails, 2004 CMI and linear navigation still ship and sequencing
    moves to "Later".
  - H5P uses `h5p-standalone` only. `@lumieducation/h5p-server` is
    GPL-3.0-or-later and is excluded because this project is MIT.
  - Supersedes GROK_PLAN §13 question 3 and its reference to
    `feature/lms-foundation`, a branch that does not exist in this repo.
- **D2 — Admin UI as a reusable package** (decided 2026-10-20).
  `@richardmcquiston01/reactive-lms-admin` is an Angular 20+ library of admin screens, usable
  as-is or extended inside a larger app. It is theme-free: styling uses CSS
  custom properties, and Tailwind stays in `standalone-web` only. First
  screens ship in 0.3.0; later formats extend them. Extension points:
  - a navigation injection token to add or hide menu items
  - screens as standalone components that a host can replace through a token
  - content-projection slots (extra report columns, extra course tabs)
  - a typed API client service a host can wrap, for example to add auth
    headers
  - screen and action visibility through `CapabilityAdapter`
  Hosts embed it with `reactiveLmsAdminRoutes` and
  `provideReactiveLmsAdmin(config)`.
- **D9 — Portable column types** (decided 2026-10-20). Entities use
  TypeORM's portable column types: `json` / `simple-json` in place of
  `jsonb`, and `blob` in place of `bytea`. Native Postgres types (`jsonb`,
  `bytea`, UUID defaults) appear only in the Postgres migration. This keeps
  the entity set usable by the later MySQL/MariaDB and SQLite drivers (D8) and
  overrides the `jsonb` / `bytea` in GROK_PLAN §4.1.
- **D3 — Object storage** (decided 2026-10-20). Filesystem
  `BlobStorageAdapter` ships first; an S3-compatible adapter is a committed
  1.0.0 deliverable. Constraints that follow:
  - The contract is stream-based and key-based with prefix listing, and
    exposes no local file paths, so a second adapter drops in.
  - A shared adapter conformance suite ships with the filesystem adapter
    (0.3.0) and is the pass bar for S3.
  - SCORM and cmi5 content must be served from our origin, so the content
    controller streams objects through the API; no redirects to presigned
    URLs.
  - Extraction to S3 batches uploads, and serving caches small files, since
    packages are often hundreds of small objects.
- **D4 — Publish strategy** (decided 2026-10-20). Packages are published to
  public npm under the `@richardmcquiston01` scope, the same scope as
  `storage-adapters` and `error-log-adapter`. Names replace the
  `@reactive-lms/*` names used in GROK_PLAN.md:

  | Workspace package | npm name |
  | ----------------- | -------- |
  | `shared` | `@richardmcquiston01/reactive-lms-shared` |
  | `persistence` | `@richardmcquiston01/reactive-lms-persistence` |
  | `core` | `@richardmcquiston01/reactive-lms-core` |
  | `nest` | `@richardmcquiston01/reactive-lms-nest` |
  | `player` | `@richardmcquiston01/reactive-lms-player` |
  | `admin` | `@richardmcquiston01/reactive-lms-admin` |

  `standalone-api` and `standalone-web` are apps and stay private. Names for
  the six libraries were unused on npm when checked.

  Confirmed 2026-11-18:

  - **First preview scope:** `shared`, `persistence`, `core` and `nest`. The
    Angular packages (`player`, `admin`) waited for their own packaging work
    (ng-packagr). That is done (2026-12-17): the repo moved to Angular 20,
    because the Angular 18 compiler needs TypeScript below 5.6. They publish
    as a second preview.
  - **Dist-tags:** every pre-1.0 release is published with `--tag next`, never
    as `latest`. npm gives a package's first publish the `latest` tag unless
    told otherwise, so the publish script always passes the tag. 1.0.0 is the
    first `latest`.
  - **First version:** `0.4.1-next.0`, which is where the code is (SCORM 1.2
    and AICC). Versions before that stay as workspace references and were
    never published.
  - **Versioning:** independent per-package versions, managed with
    Changesets in prerelease mode, with a release PR and a changelog for each
    package.
  - **Tags:** releases are tagged from `main`, and the publish workflow runs
    from the tag with npm provenance.
  - **Build:** each library is bundled with `tsup` into ESM plus type
    declarations that load in plain Node, with `exports`, `files` and
    `publishConfig` set. The current source-only `exports` and the
    extensionless imports in `dist/` do not load under Node ESM.
  - **Claims:** the README of each preview package says that SCORM 1.2 and
    AICC are not claimed as conformant. The ADL Test Suite cannot run on a
    current system, so the independent check is third-party test content
    (for example the SCORM Cloud sample courses) played in ReactiveLMS, plus
    an AICC package from an independent tool. Nothing is published as
    `latest` before that.
  - **Order of work:** build setup, then package READMEs and metadata, then
    the release workflow, then the first publish. The first publish needs an
    npm token that only the project owner can add.
  - **Status (2026-11-20):** build setup and Changesets are done (the four
    packages start from `0.4.0`, so the first preview is `0.4.1-next.0`). The
    package READMEs, the release workflow, and the first publish remain.
- **D5 — Learning paths** (decided 2026-10-20). Build option B in 0.3.0,
  then option C in 1.2.0.
  - **B (0.3.0):** `parent_module_id` tree plus a versioned, all/any
    `availability_json` condition list; no path entity.
  - **C (1.2.0):** reusable `learning_path` entity, extracted from B's
    structure so nothing is discarded.
  - **Reuse semantics:** a section links live to a pinned path version, not a
    copy. Editing a path creates a new version; sections adopt it explicitly.
  - Overrides GROK_PLAN §13 question 8 and its "no separate path entity"
    default.
- **D6 — Certificates** (decided 2026-10-20). Staged path B, then C, then D.
  - **B (0.9.0):** completion events and transcript data for the host to
    issue its own certificates.
  - **C (1.3.0):** built-in certificates with verification codes, a public
    verification endpoint, and GDPR handling designed up front.
  - **D (1.4.0):** Open Badges 3.0 signed credentials, extending C.
  - Overrides GROK_PLAN §13 question 7 ("v1.1, not v1") and moves
    certificates and badges out of the v1 non-goals.
- **D7 — Redis in standalone** (decided 2026-10-20). Stage A, then B.
  - **A (through 1.0):** `standalone-api` uses the in-memory `CacheAdapter`.
    A host embedding the Nest module can inject any `CacheAdapter`, Redis
    included.
  - **B (1.1.0):** opt-in via `REDIS_URL`, using `redisAdapter` from
    `storage-adapters`. In-memory remains the default; Redis is never
    required. No Redis client in the lockfile before 1.1.0.
  - Without a shared cache, cmi5 one-time tokens and LTI nonces break across
    multiple API processes, so the docs must say that.
- **D8 — Databases** (decided 2026-10-20). MySQL/MariaDB first, then SQLite,
  both in 1.1.0 after Postgres. The database layer is extensible and
  overridable so a host can pick or replace a database to suit its needs.
  - **Dialect contract (0.2.0):** a `PersistenceDialect` bundles the TypeORM
    driver `type`, its connection options, and its migration set.
    `createPersistenceDataSource({ url, dialect })` takes one, and a registry
    resolves built-ins by name. Entities stay portable (D9); all
    database-specific differences live in the dialect's migrations and
    options, so they can be replaced without touching entities.
  - **Overriding:** a host can register its own dialect under a new name
    (SQL Server, CockroachDB, Oracle, or anything else TypeORM supports), or
    replace a built-in one, including Postgres, by supplying different
    migrations or options. A host may also skip our migrations and run its
    own pipeline against the same entities.
  - **Built-ins:** `postgres` (0.2.0), `mysql`, `mariadb`, `better-sqlite3`
    (1.1.0).
  - **Per-dialect care:** MySQL needs `char(36)` UUIDs, explicit timestamp
    handling, and `longtext`/`longblob` for `suspend_data` and xAPI document
    bodies. Each dialect passes the shared persistence test suite (unique
    `(person_id, course_section_id)`, one package in two modules, no update
    path for statements) behind env flags.
  - Not scheduled: SQL Server and others, on demand through the extension
    guide.

AICC is in scope from 0.4.1 (D16). Angular version is closed by
`docs/TECHNOLOGY.md` (18+, standalone APIs).

[Back to Top](#roadmap)

---

[Back to README](./README.md)

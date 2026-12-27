# Dark Sloth Archive ↔ Library Service Integration V1

Status: DESIGN CONTRACT — NOT IMPLEMENTED OR ENABLED

## 1. Boundary

The Archive is the publication producer. The Library is the canonical publication
authority and the only service permitted to mutate canonical Library content.

The current integration is a local filesystem/child-process bridge. It resolves a
Library root on the same machine, writes `library-publication.json`, and invokes
`scripts/publish-from-studio.mjs`. This is not a deployable serverless integration:
a Vercel Archive deployment must not assume a sibling Library checkout exists.

No remote publication endpoint currently exists in the Library application. Do not
configure a production URL or claim remote publication is available until the Library
endpoint and its security tests have shipped.

## 2. Non-negotiable publication controls

A remote adapter MUST preserve the current Library publication gate:

- Validate the registered publication manifest entry and its disposition.
- Require exact title, series, volume and canonical publication ID agreement.
- Require a non-empty chapter set and validate every chapter.
- Bind the handoff to the exact manuscript fingerprint and SHA-256 handoff digest.
- Require passing verification evidence, an explicit approval, and a fresh passing
  preflight bound to the same manuscript, handoff, LKR recovery and approver.
- Require LKR status VERIFIED and preserve the recovery ID as provenance.
- Preserve the no-side-effect preflight guarantees.
- Promote atomically, retain the prior canonical publication as backup, and read
  the canonical files back before returning success.
- Record an immutable audit event for accepted, rejected and completed requests.

The remote endpoint must call the same canonical validation/promotion implementation
as the existing local script. Do not duplicate or weaken its checks in an API route.

## 3. Proposed transport

Archive-to-Library service request:

- HTTPS only.
- Service-to-service authentication using a dedicated rotating credential.
- Credential stored only in server-side environment variables; never exposed to
  browser code, logs, response bodies or source control.
- Strict request size limits, schema validation and bounded execution time.
- An idempotency key derived from the publication ID and handoff digest.
- Replay protection: the same key and digest returns the original result; the same
  key with a different digest is rejected.
- No client-supplied filesystem paths. Cover assets, if required, are transferred as
  bounded bytes or through a short-lived signed object reference.

Logical request envelope:

```json
{
  "schemaVersion": "1.0",
  "idempotencyKey": "<publication-id>:<handoff-sha256>",
  "handoff": {},
  "releaseEvidence": {
    "state": {},
    "verificationEvidence": {},
    "publicationGate": {},
    "releaseAuthorization": {},
    "releasePreflight": {}
  }
}
```

The example is a contract sketch, not an implemented API schema. Evidence fields
must be validated against the exact current Library release contract; the Library
must not trust Archive-provided booleans or status labels without recomputing and
cross-checking their fingerprints.

## 4. Library endpoint responsibilities

1. Authenticate the Archive service identity.
2. Validate the request envelope and enforce payload limits.
3. Reconstruct the canonical handoff in an isolated staging area.
4. Recompute manuscript and handoff fingerprints.
5. Run the existing manifest, LKR, verification, approval and preflight checks.
6. Reject before mutation if any check fails.
7. Invoke the shared atomic promotion service.
8. Read back canonical metadata and every chapter; compare exact values.
9. Persist an audit record and idempotent result.
10. Return a receipt containing publication ID, digest, canonical status, audit ID
    and completion timestamp. Never return internal filesystem paths.

The existing `publish-from-studio.mjs` script currently expects adjacent pipeline
evidence files and uses a CLI argument path. Before an HTTP endpoint can call the
same logic, extract its validation and promotion into an importable Library service
module. Keep the CLI as a thin wrapper around that module.

## 5. Archive adapter responsibilities

- Keep local CLI publication available for trusted local workflows.
- Introduce a separate remote adapter; do not make the local child-process bridge
  pretend to be remote.
- Select remote mode only when an explicit Library service URL and credential are
  configured on the server.
- Fail closed when remote mode is requested but configuration is incomplete.
- Never silently fall back from a failed remote request to local publication.
- Treat only a verified Library receipt as success.
- Do not automatically retry non-idempotent requests.

Suggested server-only configuration:

- `DARK_SLOTH_LIBRARY_SERVICE_URL`
- `DARK_SLOTH_LIBRARY_SERVICE_TOKEN`

These names are proposed and are not currently consumed by the application.

## 6. Rollout and acceptance gates

A. Library service extraction: existing CLI tests pass unchanged.

B. Library endpoint: authentication, schema, replay, request-size, authorization,
   LKR, preflight, manifest, atomicity, backup and read-back tests pass.

C. Archive remote adapter: unit tests cover missing configuration, timeout,
   rejected response, duplicate request, digest mismatch and invalid receipt.

D. Staging integration: a deliberately authorized test publication passes end to
   end; rejected and stale evidence leave canonical Library content unchanged.

E. Production activation: deploy Library endpoint first, configure server-only
   credentials in Archive, verify health and authorization, then enable remote mode.
   No books are republished as part of infrastructure activation.

Until A–D pass, the local bridge remains the only supported publication path and
production remote publication remains disabled.

## 7. Explicit exclusions

- No weakening or bypassing of LKR verification.
- No automatic publication of partial manuscripts.
- No direct writes to Library content from the Archive deployment.
- No client-side credentials.
- No automatic republishing of existing books.
- No tracing exclusions intended to hide the local bridge dependency.

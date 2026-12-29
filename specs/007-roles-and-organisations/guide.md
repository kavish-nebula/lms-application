# Phase 6 coding guide: Roles and organisations

**Goal:** Real staff roles, and organisations whose managers see only their own people.

**Needs first:** Phase 5.

**Branch:** `007-roles-and-organisations`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../001-platform-baseline/data-model.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. Say on each operation which role it needs, and check it in one guard
2. Second sign-in step with recovery codes
3. Staff invitations and the People page
4. Organisations, members, managers and leaving
5. One organisation-scope service that every manager operation must use
6. Audit log page

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

New code. The one place to extend is the guard from phase 3.

**Tables used:** `organisations`, `memberships`, `invitations`, `second_steps`, `user_roles`, `audit_log`.

**New API operations:**

| Operation | Who | Does |
|---|---|---|
| `POST /api/auth/second-step` | staff | Confirm the authenticator code or a recovery code |
| `POST /api/auth/second-step/setup` | staff | Get the secret to add to an authenticator app |
| `POST /api/auth/second-step/setup/confirm` | staff | Confirm the first authenticator code and get recovery codes |
| `GET /api/invitations/{token}` | anyone | Show an invitation |
| `POST /api/invitations/{token}/accept` | account | Accept an invitation |
| `GET /api/studio/people` | admin | List people with their roles |
| `PATCH /api/studio/people/{userId}` | admin | Change roles, or suspend or restore a person |
| `GET /api/studio/invitations` | admin | List staff invitations |
| `POST /api/studio/invitations` | admin | Invite a staff member |
| `DELETE /api/studio/invitations/{invitationId}` | admin | Cancel a staff invitation |
| `GET /api/studio/audit` | admin | Read the audit log |
| `GET /api/studio/organisations` | admin | List organisations |
| `POST /api/studio/organisations` | admin | Create an organisation and invite its first manager |
| `PATCH /api/studio/organisations/{organisationId}` | admin | Rename, suspend or restore an organisation |
| `GET /api/organisation` | manager | Show my organisation |
| `GET /api/organisation/members` | manager | List members with their progress |
| `GET /api/organisation/members/{userId}` | manager | Show one member's progress |
| `DELETE /api/organisation/members/{userId}` | manager | Remove a member |
| `GET /api/organisation/invitations` | manager | List invitations of my organisation |
| `POST /api/organisation/invitations` | manager | Invite people to my organisation |
| `DELETE /api/organisation/invitations/{invitationId}` | manager | Cancel an invitation |
| `GET /api/organisation/progress.csv` | manager | Download members' progress as a table |
| `GET /api/studio/organisations/{organisationId}/members` | admin | List an organisation's members with their progress |
| `DELETE /api/studio/organisations/{organisationId}/members/{userId}` | admin | Remove a learner or manager |
| `PATCH /api/studio/organisations/{organisationId}/members/{userId}` | admin | Make a member a manager or a learner |
| `GET /api/studio/organisations/{organisationId}/invitations` | admin | List an organisation's invitations |
| `POST /api/studio/organisations/{organisationId}/invitations` | admin | Invite learners or managers to an organisation |
| `DELETE /api/studio/organisations/{organisationId}/invitations/{invitationId}` | admin | Cancel an organisation's invitation |
| `GET /api/studio/organisations/{organisationId}/progress.csv` | admin | Download an organisation's progress as a table |
| `DELETE /api/account/organisation` | account | Leave my organisation |

## Watch out for

- A new role must not open the Studio on an old session: ask for the second step and start a 12-hour staff session.
- Answer "not found", not "not allowed", for people outside the manager's organisation.
- Never let the last admin be removed.
- Give managers one neutral reason when an address cannot be invited.

## Prove it works

- Every operation tried as every role, from a table made from the contract
- Every manager operation tried on another organisation
- Suspension applies at the next click
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

The email address of the first admin.

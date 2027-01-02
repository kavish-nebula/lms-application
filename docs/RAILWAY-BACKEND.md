# Plan: the backend and PostgreSQL on Railway

Written 2026-12-31. **Nothing here has been done yet, and the live site has not been touched.** The way the live site works today is in [RAILWAY.md](./RAILWAY.md).

## The result

| Service | What it does | Open to the internet? | Keeps data? |
|---|---|---|---|
| `knowlab` (there today) | Every page, lessons, progress | Yes | Yes, files on the `/data` volume |
| `api` (new) | Emailed codes, sessions, the account page | No | No |
| `Postgres` (new) | Accounts, sessions, codes | No | Yes, a volume of its own |
| `dbsetup` (new) | Makes the database users and tables, then stops | No | No |

People still use one address. `knowlab` passes sign-in requests to `api` over Railway's private network. The background worker has no jobs yet, so it is not deployed.

## Decide first

1. **The plan.** This needs two volumes. The trial allows three and Hobby ten, but the Free plan allows only one, so **the trial cannot be followed by Free**. The trial ends on 2027-01-27, or earlier if its $5 runs out. Hobby costs $5 a month and includes $5 of use. A trial account that Railway has not verified through GitHub also has limits on outgoing traffic, which may stop the emails.
2. **A web address for email.** Resend sends to other people only from a domain you own and have verified. Before that, codes reach only the email address of the Resend account. A `railway.app` address cannot be verified. So you can test without a domain, but **cannot open sign-in to others without one**. Resend's free plan stops at 100 emails a day.
3. **People who already have an account on the live site.** Their passwords stop working, and signing in with a code gives them a new, empty account. Their old records stay on the volume, but the app does not show them. If real learners have progress there, build a step that carries it over by email address before switching.
4. **The Content Studio.** It opens for an admin who signs in with the emailed code. Make the first admin with `npm run admin:create -- name@company.com`. Whoever can read that inbox can open the Studio, so switch on two-step sign-in for the mailbox itself.

If 3 or 4 is a problem, do Parts 1 and 2 and wait with Part 3.

## Part 1: Changes in the code

On a branch, by pull request. Claude can do all of these.

1. **Specification first.** Feature 012 plans a server of its own and closes Railway. Record that Railway runs the backend until then.
2. **`apps/api/Dockerfile`.** The image today holds only the web app. Draft, not built yet:

   ```dockerfile
   FROM node:26-slim AS build
   WORKDIR /app
   COPY . .
   RUN npm ci --no-audit --no-fund && npm run build -w @knowlab/api && npm prune --omit=dev --no-audit --no-fund

   FROM node:26-slim
   WORKDIR /app
   ENV NODE_ENV=production
   COPY --from=build /app /app
   USER node
   CMD ["node", "apps/api/dist/main.js"]
   ```

3. **`Dockerfile` of the web app.** Add `ARG BACKEND_URL` before the build line. The address is fixed when the app is *built*; without this line the new sign-in stays off for good in that image.
4. **A command for a hosted database, `db:prepare`.** `db:setup` works only on a developer's computer. The new one reads its settings from variables, makes the four users and the `knowlab` database, and adds missing tables. Running it again must change nothing. Without the administrator's address it only adds tables. The code it needs is already in `packages/db/src/roles.ts` and `migrate.ts`.
5. **GitHub checks.** Build both images, start them with a temporary PostgreSQL, and sign in with a stand-in for Resend.

Do not add a `railway.toml` or `railway.json`: Railway stops reading them on 2027-01-01.

## Part 2: A test copy

Use a **separate project**. It cannot reach the live site's data, and its steps are the rehearsal for Part 3. It uses the same credit as the live site while it runs, so delete it afterwards.

**2.1 Make the project.** Run these in a new, empty folder, so that the link to the live project stays as it is:

```powershell
railway.cmd init --name nebula-knowlab-test
```

```powershell
railway.cmd add --database postgres
```

```powershell
railway.cmd add --service dbsetup
```

```powershell
railway.cmd add --service api
```

```powershell
railway.cmd add --service knowlab
```

```powershell
railway.cmd volume add --mount-path /data
```

The volume must belong to `knowlab`; check this on the website. Then make its address:

```powershell
railway.cmd domain --service knowlab
```

Give `api`, `dbsetup` and `Postgres` no address.

**2.2 Make the secrets.** You need six: four database passwords, `JWT_SECRET` and `CODE_SECRET`. This puts a new one on the clipboard without showing it. Run it once for each, and paste it straight into Railway and your password manager:

```powershell
node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))" | Set-Clipboard
```

**2.3 Fill in the variables** on Railway's website. You do this part; do not put a value in a chat or a file.

`dbsetup`

| Variable | Value |
|---|---|
| `RAILWAY_DOCKERFILE_PATH` | `apps/api/Dockerfile` |
| `DATABASE_ADMIN_URL` | `${{Postgres.DATABASE_URL}}` |
| `DATABASE_HOST` | `${{Postgres.RAILWAY_PRIVATE_DOMAIN}}` |
| `OWNER_PASSWORD`, `API_PASSWORD`, `AUTH_PASSWORD`, `WORKER_PASSWORD` | one secret each |

`api`

| Variable | Value | Why |
|---|---|---|
| `RAILWAY_DOCKERFILE_PATH` | `apps/api/Dockerfile` | |
| `PORT` | `4000` | `knowlab` needs a fixed port |
| `HOST` | `::` | The default answers only inside its own container |
| `TRUST_PROXY` | `uniquelocal, 100.64.0.0/10` | The default counts all visitors as one person: 20 codes an hour for the whole site |
| `PUBLIC_URL` | the `https://` address from 2.1 | The address of the platform. Another address works only when a proxy named in `TRUST_PROXY` passes it on |
| `DATABASE_URL` | `postgresql://knowlab_api:${{dbsetup.API_PASSWORD}}@${{Postgres.RAILWAY_PRIVATE_DOMAIN}}:5432/knowlab` | |
| `DATABASE_AUTH_URL` | `postgresql://knowlab_auth:${{dbsetup.AUTH_PASSWORD}}@${{Postgres.RAILWAY_PRIVATE_DOMAIN}}:5432/knowlab` | |
| `JWT_SECRET`, `CODE_SECRET` | one secret each | |
| `MAIL_MODE` | `resend` | Anything else is refused on a real server |
| `RESEND_API_KEY` | your key | |
| `MAIL_FROM` | `Nebula KnowLab <onboarding@resend.dev>` for the test, your own domain when live | |

`knowlab`

| Variable | Value |
|---|---|
| `BACKEND_URL` | `http://api.railway.internal:4000` |

Never give `api` the owner's or the administrator's database address.

**2.4 Settings on the website**

- `dbsetup`: start command `node packages/db/src/commands/run.ts prepare`, restart policy *Never*.
- `api`: health check path `/api/health`. It passes only when the database answers.
- `knowlab`: health check path `/login`. This page also works while the backend is away.
- All services in the same region.

**2.5 Deploy in this order:** `Postgres`, `dbsetup`, `api`, `knowlab`. Wait for each one to succeed. Claude prepares two upload copies from Git: a small one without the web app's recordings for `dbsetup` and `api`, and the usual reduced one for `knowlab`, because Railway refused uploads of 240 MB. Each goes up with:

```powershell
railway.cmd up <copy> --path-as-root --project <test project id> --environment production --service <name>
```

When `dbsetup` has succeeded, delete its `DATABASE_ADMIN_URL`.

**2.6 Check, all on the test address**

- [ ] `/api/health` says `ok`
- [ ] Ask for a code with the Resend account's own email address. It arrives, and it signs you in
- [ ] A wrong code is refused, and signing out works
- [ ] The first questions, one lesson, and the account page work. After a restart of `knowlab` the progress is still there
- [ ] Try the free demo on a computer and on a phone using mobile data. `request_limits` must then hold two rows that start with `demo:`. One row means `TRUST_PROXY` is wrong for Railway: do not go live
- [ ] `api` and `Postgres` have no public address
- [ ] The logs of `api` show no code, password or email text
- [ ] Restore a database backup into a new service once, and sign in with it
- [ ] Look at the use after two days, to know the monthly cost

## Part 3: The live site

Only after Part 2 passes, the decisions above are made, and you say so.

1. **Move to Hobby** and set a spending limit on Railway's usage page. At the limit Railway stops the site, so leave some room.
2. **Verify your domain in Resend** and send one code to an address outside your company.
3. **Back up.** Make a manual backup of the `knowlab` volume in its *Backups* tab. It works only while the volume is less than half full.
4. **Add `Postgres`, `dbsetup` and `api`** to the project `nebula-knowlab` as in Part 2, with **new secrets**, the live address as `PUBLIC_URL`, and your own domain in `MAIL_FROM`. Learners notice nothing yet.
5. **Turn on daily and weekly backups** for `Postgres`. They are off by default on Hobby. Do the same for `knowlab`.
6. **Tell learners:** everyone is signed out, and from now on they sign in with a code.
7. **Switch:** add `BACKEND_URL` to `knowlab` and deploy the new version. The site is away for a short time, because two copies may not share the volume.
8. **Repeat the checks of 2.6** on the live address, then delete the test project.

## Going back

The switch is only in `knowlab`. The old accounts and progress stay in their files, so the old sign-in works again at once.

- **Within 72 hours on Hobby (24 on the trial):** `knowlab` → *Deployments* → the version before → *Rollback*. This also puts its old variables back.
- **Later:** delete `BACKEND_URL` and deploy again. It must be a new build; a restart is not enough.

Leave `Postgres` and `api` running, so that nothing is lost. What people did with the new sign-in is not visible in the old one.

## Every release after that

1. `dbsetup`, if there are new tables. 2. `api`. 3. `knowlab`.

Each database change must also work with the version before it, or going back fails. Never run two copies of `knowlab`.

## Cost

Railway charges $10 for each GB of memory and $20 for each processor in use for a month, $0.15 for each GB stored and $0.05 for each GB sent. In its own measurement, a small Next.js app with PostgreSQL used about $3 a month. This plan adds one more service, and the slide recordings add traffic, so expect Hobby's $5 or somewhat more. The two days of the test copy will show the real number.

## What was tested, and what was not

Tested on 2026-12-31 on a developer's computer, with a temporary PostgreSQL 17 that needs passwords and the web app and backend in production mode:

- The four users, the database and both migrations are made from a database named `railway`, as on Railway. A second run changes nothing, and no password appears in the server's log.
- With the default `HOST` the backend does not answer on the private address. With `::` it answers over IPv4 and IPv6.
- With the default `TRUST_PROXY`, two visitors share one limit. With the value above each has their own, and an invented address in front of the real one does not help.
- A web app built with `BACKEND_URL` passes sign-in on; one built without it does not.
- The backend refuses to start with a wrong `PUBLIC_URL`, `MAIL_MODE` or a short secret, or without `TRUST_PROXY`.
- When the backend is away, the sign-in page still opens.

Not tested: the Docker images, Railway itself, a real email, and how Railway passes on the visitor's address. Part 2 checks all four.

## Sources

Railway, read on 2026-12-31: [prices](https://railway.com/pricing), [plans](https://docs.railway.com/pricing/plans), [Free plan and trial](https://docs.railway.com/pricing/free-plan), [volumes](https://docs.railway.com/volumes/reference), [backups](https://docs.railway.com/volumes/backups), [private network](https://docs.railway.com/networking/private-networking/how-it-works), [Dockerfiles](https://docs.railway.com/builds/dockerfiles), [PostgreSQL](https://docs.railway.com/databases/postgresql), [visitor's address](https://docs.railway.com/networking/public-networking/specs-and-limits), [rollback](https://docs.railway.com/deployments/deployment-actions), [end of railway.toml](https://docs.railway.com/infrastructure-as-code). Resend's limits are from [feature 004](../specs/004-backend-sign-in/spec.md).

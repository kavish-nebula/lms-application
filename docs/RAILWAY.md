# Putting Nebula KnowLab on Railway

The app keeps accounts, progress and the module library as files, so it needs one permanent disk (a "volume") and must run as a single copy.

Deployed on 2026-12-28 as the project **nebula-knowlab**, service **knowlab**: https://knowlab-production.up.railway.app

The plan for adding the backend and PostgreSQL is in [RAILWAY-BACKEND.md](./RAILWAY-BACKEND.md). It has not been carried out.

## Your part

1. Create an account at https://railway.com. Connecting GitHub there gives the full trial; no card is needed.
2. Choose an admin code: long, hard to guess, and not used anywhere else. Anyone who has it can create an admin account. Do not put it in a chat or a commit.

## First deploy

Run these in PowerShell, in this folder, one at a time. The `.cmd` is needed because Windows blocks the plain `railway` script.

```powershell
npm install -g @railway/cli
railway.cmd login
railway.cmd init --name nebula-knowlab
railway.cmd add --service knowlab
railway.cmd volume add --mount-path /data
```

Now set the admin code on the Railway website: open the project, then the **knowlab** service, then **Variables**, and add `STUDIO_PASSCODE`. Then:

```powershell
railway.cmd up
railway.cmd domain
```

`railway.cmd domain` prints the link to share. Open it, choose **Admin or reviewer**, and create your admin account with the code.

## What happens at each start

`deploy/load-content.mjs` runs before the app.

- **First start, empty volume:** it copies the published course from `deploy/content`: five modules, their healthcare, finance and IT versions, and the goal project. No accounts or progress from this computer are included.
- **A deploy with newer content:** it updates the course and nothing else. First it copies the whole volume to `/data/backups` (the last three copies are kept). It then writes the course files, and checks that every other file is still the same.
- **Any other start:** it changes nothing.

What an update never does:

- It never writes to accounts, progress or uploads. A finished module stays finished. Anyone part-way through a module that got a new version starts that module again.
- It never overwrites work done in the Studio on the live site. Such a module is left as it is, and the log says which one and why.
- It never stops the app. If something goes wrong, the old course is put back and the log gives the reason.

`railway.cmd logs` shows what happened, in lines that begin with `[start]`.

If the service has no volume, the app refuses to start and says so in the logs, because every account would be lost at the next deploy.

## Settings

| Variable | Needed? | What it does |
|---|---|---|
| `STUDIO_PASSCODE` | Yes | The code for creating an admin account. Without it nobody can become an admin |
| `STUDIO_SELF_REVIEW` | No | Set to `1` if there is only one admin. Otherwise a second admin must publish what the first one sends for review |
| `ANTHROPIC_API_KEY` | No | Turns on the Claude features. They cost money per use |

`PORT` and the volume's location are set by Railway.

## Later

- **New app version:** run `railway.cmd up` again. The link and the data stay; the app is away for a moment while it restarts.
- **Course changes made on this computer:** publish them in your local app, run `node scripts/export-content.mjs`, then `railway.cmd up`.
- **Course changes made on the live site:** use the Studio there. That module is then yours: later deploys leave it alone.
- **After changing the update script:** run `node --test scripts/load-content.test.mjs`.
- **Problems:** `railway.cmd logs` shows the running app, `railway.cmd logs --build` the last build.
- **Do not** add replicas: two copies would overwrite each other's files.
- **End of the trial:** it stops after 30 days or $5 of use. Move to the Free or Hobby plan soon after; Railway deletes the volume 30 days after the credit expires.

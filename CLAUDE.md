# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Zacatzontli is a small JWT authentication/user-management REST API built on **Sails.js 1.x** (Node 24 LTS, `>=24` in `package.json` `engines`). PostgreSQL is the runtime datastore (`sails-postgresql`).

## Commands

```bash
npm install          # also runs `postinstall` → `npm run apidoc` (generates API docs into assets/)
npm start            # node app.js — serves on port 1337
npm test             # lint + all specs
npm run lint         # eslint (flat config, eslint.config.js) with --max-warnings=0
npm run spec         # mocha test/**/*.spec.js
npm run coverage     # c8 + mocha → coverage/lcov.info (what CI runs)
npm run apidoc       # regenerate apidoc HTML from controller comments into assets/
```

Run a single spec file — `test/lifecycle.spec.js` **must** be included, since it holds the global `before`/`after` hooks that lift and lower Sails:

```bash
npx mocha test/lifecycle.spec.js test/integration/auth/sign-in.spec.js
```

Tests do not need PostgreSQL: `test/lifecycle.spec.js` lifts Sails with an in-memory `sails-disk` datastore and seeds a fixture user (`test@test.com` / `t3st4d0`) that the integration specs look up. `.mocharc.yml` sets the timeout and enables `check-leaks`; a new intentional global (e.g. a new model's globalId) must be added to its `global` list.

Specs use chai 6 with chai-http 5 (both ESM-only, loaded with `require` on Node 24). `chai.request(app)` no longer exists:

```js
const { default: chaiHttp, request } = require('chai-http');
chai.use(chaiHttp);
const res = await request.execute(sails.hooks.http.app).get('/api/users/profile');
```

## Configuration

- `DATABASE_URL` — Postgres URL (dev default in `config/datastores.js`; production config in `config/env/production.js` requires it and sets `migrate: 'safe'`). Dev uses `migrate: 'alter'`.
- `JWT_SECRET_KEY` — read via `jwt.js`. Falls back to a hardcoded default, except with `NODE_ENV=production`, where it is required. Used both by `config/passport.js` (verification) and `sails.config.custom.jwtSecretKey` (signing in `create-token` helper). Huitzilopochtli, tepoztecatl and yacatecuhtli verify the same tokens.
- `BCRYPT_PASSWORD_SALT` — bcrypt salt **rounds** (integer, default 12), exposed as `sails.config.custom.bcryptSaltRounds`.
- `config/bootstrap.js` seeds two demo users when the `users` table is empty, but never in the production environment.
- The `Dockerfile` sets `NODE_ENV=production`; Compose overrides it with `development`.
- Roles and permission strings live in `api/utils/permissions.js`; the other services check the same strings. `api/utils/sessions.js` writes `auth::<user_id>` to Redis (`REDIS_URL`) on sign-in, sign-up and role change. Tests swap `sessions.store` for a `Map`.
- `ADMIN_EMAIL` names the user promoted to `System Admin` at startup. Production has `migrate: 'safe'`, so add the column by hand (see the README).

## Architecture

Standard Sails layout; the pieces that span multiple files:

- **Routing**: all routes are explicit in `config/routes.js` and map to standalone action files `api/controllers/<controller>/<action>.js` (Sails "actions2" format: `inputs`, `exits`, `fn`). Errors are raised by `throw '<exitName>'`, which maps to the exit's `statusCode`.
- **Auth flow**: `sign-in` verifies the bcrypt hash (`helpers/security/is-valid-password`) and issues a 12h JWT with payload `{ user_id }` (`helpers/security/create-token`). Protected requests pass through the `is-authenticated` policy → `passport.authenticate('jwt')`, whose strategy is registered in `config/passport.js` and loads the `User` into `req.user`. `passport.initialize()` is wired as `passportInit` in the middleware order in `config/http.js`.
- **Policies** (`config/policies.js`): `auth/*` is public; `users/*` requires `is-authenticated`, and the actions taking `:userId` also require `is-self`. New controllers need an entry here. Blueprint routes are off (`config/blueprints.js`) because they skip these policies.
- **User model** (`api/models/User.js`): password is hashed in `beforeCreate` (note: not in `beforeUpdate` — `update-user-password` must hash explicitly). Lifecycle callbacks must be plain functions that call `proceed`, not `async function`: `createEach` runs them through `async.each`, which passes no `proceed` to async functions. and stripped from JSON output via `customToJSON`.
- **Helpers** are invoked as `sails.helpers.<folder>.<camelCaseName>(...)` (e.g. `sails.helpers.security.createToken`).
- **API docs**: apidoc annotations live in comments in controllers; the shared `@apiDefine UserModel` and `@apiDefine ErrorHandler` blocks are in `api/models/User.js`; `apidoc.json` configures generation, and the output in `assets/` is served statically by the `www` middleware.
- Sails hooks `grunt` and `session` are disabled in `.sailsrc`.

## CI

CircleCI (`.circleci/config.yml`) on Node 24 runs `npm run lint`, then `npm run coverage`, and uploads `coverage/lcov.info` to Codecov with the `codecov/codecov` orb. The upload token comes from the `CODECOV_TOKEN` environment variable in the CircleCI project settings; do not commit it.

# Zacatzontli

[![CircleCI](https://dl.circleci.com/status-badge/img/gh/huasteka/zacatzontli/tree/main.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/gh/huasteka/zacatzontli/tree/main)
[![codecov](https://codecov.io/gh/huasteka/zacatzontli/branch/main/graph/badge.svg)](https://codecov.io/gh/huasteka/zacatzontli)

Zacatzontli is an open source lightweight authentication manager API developed with [Node JS](https://nodejs.org).

## Setup

The minimum requirements are:

- [PostgreSQL](http://www.postgresql.org) (>= 9.3)
- [Node JS](https://nodejs.org) (>= 24)
- [Sails JS](https://sailsjs.com/) (~ 1.5, installed by `npm install`)

## Installation

To download and build the project, open a terminal and execute:

```
git clone https://github.com/huasteka/yacatecuhtli.git
cd yacatecuhtli
npm install
```

With this, all dependencies will be installed at `node_modules` directory.

## Configuration

Change the default values at `config/datastores.js` or set the required environment variables:

```
DATABASE_URL=[postgres_db_connection_url]
JWT_SECRET_KEY=[jwt_secret_key]
BCRYPT_PASSWORD_SALT=[bcrypt_salt_rounds, defaults to 12]
```

## Roles

New users are `Guest` and can only see and change their own record. A `System Admin` gives them a role with
`PUT /api/users/:userId/role`. To create the first administrator, register the account, set `ADMIN_EMAIL` to its
email and restart the service. `REDIS_URL` points at the Redis that the other services read permissions from.

Production databases are not altered automatically. Before deploying this version, run:

```sql
ALTER TABLE users ADD COLUMN role text NOT NULL DEFAULT 'Guest';
```

## Tests

To execute all tests, open a terminal and execute:

```
npm test
```

## Run

To run the server, open a terminal and execute:

```
node app.js
```

## License

Zacatzontli is Copyright © 2017 Huasteka.

It is free software, and may be redistributed under the terms specified in the [LICENSE.md](LICENSE.md)

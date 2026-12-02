---
title: "Scalable APIs with Nitro"
description: "How I structure a Nitro API so it grows without becoming a mess and handles more traffic: file-based routes, validation, ports and adapters, Redis cache and cluster deploys."
date: "2026-11-02"
tags: [nitro, backend, nodejs, typescript, arquitetura]
---

::alert{type="success" title="TL;DR"}
- File-based routes, and everything that comes from outside goes through a Zod schema.
- One database connection per instance, opened only once.
- External services (email, payments) sit behind *ports and adapters*. Switching providers, or running two at once during a migration, does not touch the routes.
- Cache with `swr` before thinking about more machines, and in Redis once there is more than one.
- Nothing important in the process memory. After that, it is `node_cluster`, Docker or serverless.
::

Nitro is the server that runs under Nuxt, but you can use it on its own, with no front end at all. I use it in the back end of Flaggle Versus and Easy Finance, and it was the first time I built an API in Node without missing Express or Nest.

When I say scalable API here, I mean two things. The first is handling more traffic by adding instances, without rewriting code. The second is the project going from 5 to 50 routes without anyone getting lost in it. Nitro helps with both, as long as you follow a few rules I show below.

::alert{type="info" title="Version"}
The examples use Nitro 2, which is the one that comes with Nuxt 4. In a Nuxt project, everything works the same inside the `server/` folder.
::

## Creating the project

```bash
npx giget@latest nitro my-api --install
cd my-api
npm run dev
```

I like to keep the server code in a `server/` folder, apart from the config:

```ts [nitro.config.ts]
export default defineNitroConfig({
  srcDir: "server",
  compatibilityDate: "2025-01-01",
});
```

```text
my-api/
├── nitro.config.ts
└── server/
    ├── routes/      # each file becomes a route
    ├── middleware/  # runs before every route
    ├── plugins/     # runs once, when the server starts
    └── utils/       # functions imported automatically
```

## File-based routes

The file name sets the path and the method. There is no central routes file that keeps growing until nobody wants to open it, and that alone solves half of the organization.

| File                        | Route                                 |
| --------------------------- | ------------------------------------- |
| `routes/index.ts`           | `/` (any method)                      |
| `routes/users/index.get.ts` | `GET /users`                          |
| `routes/users/index.post.ts`| `POST /users`                         |
| `routes/users/[id].get.ts`  | `GET /users/:id`                      |
| `routes/[...path].ts`       | anything that matched no other route  |

A handler is a function that gets the `event` and returns the response. If it is an object, it becomes JSON on its own. `useDb` shows up further down.

```ts [server/routes/users/[id].get.ts]
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const db = await useDb();
  const user = await db.collection("users").findOne({ id });

  if (!user) {
    throw createError({
      statusCode: 404,
      statusMessage: "User not found",
    });
  }

  return user;
});
```

## Validate everything that comes in

Body, query and params come from outside and can hold anything. h3[^1] already has helpers that take a validator, and with Zod it looks like this:

```ts [server/routes/users/index.post.ts]
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email(),
});

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, schema.parse);
  const db = await useDb();
  await db.collection("users").insertOne({ ...body, createdAt: new Date() });

  setResponseStatus(event, 201);
  return body;
});
```

If the body does not pass the schema, `readValidatedBody` answers **400** with the Zod errors and the handler never runs. `z.object` also drops fields that are not in the schema, so nobody can send an `isAdmin: true` along. For the query string there is `getValidatedQuery`, which works the same way.

::alert{type="warning" title="Careful"}
Avoid unvalidated `readBody` spread around the project. When the API grows, it gets very hard to find which route accepts a field it should not.
::

## One connection per instance

Opening a database connection on every request is the fastest way to bring the database down when traffic goes up. The right way is to open it once per instance and reuse it. Since Nitro imports everything in `utils/` on its own, one function is enough:

```ts [server/utils/db.ts]
import { MongoClient } from "mongodb";

let connecting: Promise<MongoClient> | undefined;

export async function useDb() {
  // Keep the promise, not the client: two requests on a cold start
  // do not open two connections
  connecting ??= new MongoClient(useRuntimeConfig().mongoUrl)
    .connect()
    .catch((err) => {
      connecting = undefined; // the next request tries again
      throw err;
    });

  return (await connecting).db();
}

export async function closeDb() {
  const client = await connecting?.catch(() => undefined);
  await client?.close();
}
```

The URL comes from `runtimeConfig`. In production, the `NITRO_MONGO_URL` environment variable fills the value without touching the code:

```ts [nitro.config.ts]
export default defineNitroConfig({
  srcDir: "server",
  compatibilityDate: "2025-01-01",
  runtimeConfig: {
    mongoUrl: "", // NITRO_MONGO_URL
  },
});
```

And to close the connection when the server shuts down, a plugin with the `close` hook:

```ts [server/plugins/db.ts]
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("close", closeDb);
});
```

## Ports and adapters for external services

Every API ends up talking to outside services: email, SMS, banks, payment gateways. If the route calls the provider's SDK directly, switching providers becomes a hunt for imports across the whole project. In the payments API I work on today, I solved this with *ports and adapters*, also called hexagonal architecture. The application knows only an interface, the **port**, and each provider is an **adapter** that implements it.

```text
server/
├── services/
│   ├── mail/
│   │   ├── mail.port.ts
│   │   └── adapters/       # mailjet.ts, nodemailer.ts...
│   └── payments/
│       ├── payments.port.ts
│       └── adapters/       # one file per bank
└── utils/
    ├── mail.ts             # picks the email adapter
    └── payments.ts         # picks the payment adapter
```

For email, the port is small and the adapter comes from an environment variable. There I have three email providers, and switching from one to another is just changing `NITRO_MAIL_PROVIDER`:

```ts [server/services/mail/mail.port.ts]
export interface MailPort {
  send(data: { to: string; subject: string; html: string }): Promise<void>;
}
```

```ts [server/utils/mail.ts]
import { mailjetAdapter } from "~/services/mail/adapters/mailjet";
import { nodemailerAdapter } from "~/services/mail/adapters/nodemailer";
import type { MailPort } from "~/services/mail/mail.port";

const adapters: Record<string, MailPort> = {
  mailjet: mailjetAdapter,
  nodemailer: nodemailerAdapter,
};

export function useMail(): MailPort {
  return adapters[useRuntimeConfig().mailProvider] ?? nodemailerAdapter;
}
```

The route calls `useMail().send(...)` and does not know who is on the other side. In tests, a fake adapter keeps the emails in an array, without sending anything anywhere.

### Payments: two providers at the same time

Payments are where this pays off the most. Moving to a new bank does not happen in a day: old payments still need to be looked up and refunded where they were created, while new ones can already go to the new provider. Since the application only knows the port, both adapters can stay on together during the migration.

```ts [server/services/payments/payments.port.ts]
export interface PaymentsPort {
  readonly name: string;
  sendPayment(data: NewPayment): Promise<{ id: string }>;
  refund(paymentId: string): Promise<void>;
}

export type NewPayment = {
  document: string;
  amount: number; // in cents
  description: string;
};
```

A simple way to split the traffic is by customer, with a percentage that goes up little by little:

```ts [server/utils/payments.ts]
import { createHash } from "node:crypto";
import { oldBankAdapter } from "~/services/payments/adapters/old-bank";
import { newBankAdapter } from "~/services/payments/adapters/new-bank";
import type { PaymentsPort } from "~/services/payments/payments.port";

const adapters: Record<string, PaymentsPort> = {
  [oldBankAdapter.name]: oldBankAdapter,
  [newBankAdapter.name]: newBankAdapter,
};

// New payment
export function paymentsForCustomer(document: string): PaymentsPort {
  // NITRO_NEW_BANK_SHARE: from 0 to 100, goes up little by little
  const share = Number(useRuntimeConfig().newBankShare);
  // The same customer always lands on the same bank during the migration
  const hash = createHash("sha256").update(document).digest("hex");
  const bucket = parseInt(hash.slice(0, 8), 16) % 100;
  return bucket < share ? newBankAdapter : oldBankAdapter;
}

// Existing payment: always the provider that created it
export function paymentsByName(name: string): PaymentsPort {
  const adapter = adapters[name];
  if (!adapter) {
    throw createError({
      statusCode: 500,
      statusMessage: `Unknown provider: ${name}`,
    });
  }
  return adapter;
}
```

```ts [server/routes/payments/index.post.ts]
import { z } from "zod";

const schema = z.object({
  document: z.string().regex(/^\d{11}$|^\d{14}$/),
  amount: z.number().int().positive(), // in cents
  description: z.string().max(140),
});

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, schema.parse);
  const provider = paymentsForCustomer(body.document);
  const { id } = await provider.sendPayment(body);

  const db = await useDb();
  await db.collection("payments").insertOne({
    ...body,
    providerId: id,
    provider: provider.name,
  });

  setResponseStatus(event, 201);
  return { id };
});
```

The detail that makes this work is saving `provider` with the payment. On a refund, the route looks the payment up in the database and calls `paymentsByName(payment.provider).refund(payment.providerId)`, so each payment goes back to where it came from. When the migration is over, set `NITRO_NEW_BANK_SHARE=100` and, once the last old payment needs nothing else, delete the old adapter.

::alert{type="info" title="Without touching the routes"}
None of this touched the routes that already existed. The whole migration happens in `utils/payments.ts` and one environment variable, and going back is lowering the percentage.
::

## Middleware

Files in `server/middleware/` run before any route, in alphabetical order. I use them for what applies to every request, like putting an id on each one so I can follow it in the logs:

```ts [server/middleware/request-id.ts]
export default defineEventHandler((event) => {
  event.context.requestId = crypto.randomUUID();
  setResponseHeader(event, "x-request-id", event.context.requestId);
});
```

::alert{type="error" title="Do not return anything"}
If the middleware returns a value, Nitro uses it as the response and the route never runs. To block a request, like one without a token, use `throw createError(...)`.
::

## Cache before a new machine

Before adding instances, look at which routes return almost the same thing every time. Rankings, category lists and public settings can stay in cache for a few seconds or minutes, and the database will thank you.

```ts [server/routes/ranking.get.ts]
export default defineCachedEventHandler(
  async () => {
    const db = await useDb();
    return db
      .collection("scores")
      .find()
      .sort({ score: -1 })
      .limit(50)
      .toArray();
  },
  { name: "ranking", maxAge: 60, swr: true },
);
```

With `swr: true`, when the cache expires Nitro still answers with the old value and refreshes it in the background, so nobody waits for the query. For routes you do not want to touch in code, you can do the same through `routeRules`:

```ts [nitro.config.ts]
export default defineNitroConfig({
  // ...
  routeRules: {
    "/categories/**": { cache: { maxAge: 60 * 60 } },
  },
});
```

The detail that matters when scaling: in production this cache lives *in the memory of each instance*. With three instances there are three different caches, and the database gets the same query three times. Mounting the `cache` storage on Redis makes all of them share one:

```ts [server/plugins/storage.ts]
import redisDriver from "unstorage/drivers/redis";

export default defineNitroPlugin(() => {
  const { redisUrl } = useRuntimeConfig(); // NITRO_REDIS_URL

  // In dev Nitro already mounts the cache on disk, and mounting again fails
  if (!import.meta.dev && redisUrl) {
    useStorage().mount("cache", redisDriver({ url: redisUrl }));
  }
});
```

::alert{type="info" title="Why a plugin?"}
You can set Redis up in the `storage` of `nitro.config.ts`, but those options are written at build time. If the URL comes from an environment variable that only exists on the server, it arrives empty. In the plugin it is read when the server starts.
::

## Before the second instance

The cache is just one case of a bigger rule: anything that has to be the same across requests cannot live in the process memory. With one instance nobody notices. With two behind a load balancer, each request lands on a machine and things start disappearing.

This is the list I check first. I marked what is already solved if you followed the article this far:

- [x] Database connection opened once per instance
- [x] Route cache in Redis
- [ ] Session in a signed cookie or in Redis, never in an in-memory `Map`
- [ ] Rate limit counting in Redis (an in-memory counter lets twice as much through with two instances)
- [ ] Uploads going to storage like S3, not to the machine's disk

> First make it work on one instance. Then take the state out of memory. Only then think about more machines.

## Deploy

The build creates an `.output` folder with the dependencies the server uses, so there is no need for `node_modules` in production. What changes from one target to another is the *preset*:

```bash
# plain Node server, one process
npx nitro build
node .output/server/index.mjs

# one process per CPU core, on the same machine
NITRO_PRESET=node_cluster npx nitro build
node .output/server/index.mjs
```

`node_cluster` is the cheapest way to use the whole machine, because a single Node process uses only one core. For serverless there are the `vercel`, `netlify` and `cloudflare_module` presets, and then the platform takes care of starting instances. With Docker, the final image carries only `.output`:

```dockerfile [Dockerfile]
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx nitro build

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

---

## Wrapping up

The [Nitro documentation](https://nitro.build) is short and worth reading in full. The back end of [Flaggle Versus](https://flaggle-versus.vercel.app) follows this structure, with file-based routes, utils and plugins. If anything is unclear, reach me through the [contact form](/#contact-me).

[^1]: h3 is the HTTP framework Nitro uses underneath. Helpers like `getRouterParam` and `readValidatedBody` come from it. The docs are at [h3.unjs.io](https://h3.unjs.io).

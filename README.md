<div align="center">

# 🧬 BoolTS Entities

**Decorator-based entities for TypeScript, validated by [Zod](https://zod.dev).**

[![npm version](https://img.shields.io/npm/v/@bool-ts/entities?color=f472b6&label=npm)](https://www.npmjs.com/package/@bool-ts/entities)
[![npm downloads](https://img.shields.io/npm/dm/@bool-ts/entities?color=60a5fa)](https://www.npmjs.com/package/@bool-ts/entities)
[![license](https://img.shields.io/npm/l/@bool-ts/entities?color=34d399)](https://github.com/BoolTS/entities/blob/main/LICENSE)

[Quick start](#-quick-start) · [Decorators](#-decorators) · [Errors](#-errors) · [Migration to 2.0](#-migration-from-1x) · [Issues](https://github.com/BoolTS/entities/issues)

</div>

Declare the shape of your data once, on a class. `instanceOf` and `arrayOf` then turn unknown data, such as a database document or an API response, into validated instances of that class.

## ✨ Features

- 🎯 **Decorators** for numbers, bigints, objects, and any Zod schema
- 🔗 **Relations** between entities, including circular ones
- 🧬 **Real instances**, so getters and methods of the class work
- 🔍 **Readable errors** which name the entity and the path of each invalid value
- 📦 **ESM, CommonJS, and types** for Bun and Node.js

## 📦 Installation

```bash
bun add @bool-ts/entities zod
```

Zod 4.6.7 or later is required. Enable legacy decorators in `tsconfig.json`:

```json
{
    "compilerOptions": {
        "experimentalDecorators": true
    }
}
```

## 🏁 Quick start

```typescript
import { ArrayOf, arrayOf, Entity, instanceOf, Int, ZodSchema } from "@bool-ts/entities";
import { email, string } from "zod";

@Entity()
class Post {
    @ZodSchema(string().min(1))
    title!: string;
}

@Entity()
class User {
    @ZodSchema(email())
    email!: string;

    @Int({ gte: 0, default: 0 })
    loginCount!: number;

    @ArrayOf(() => Post, { default: [] })
    posts!: Post[];

    get domain() {
        return this.email.split("@")[1];
    }
}

const user = instanceOf({ email: "neo@example.com", posts: [{ title: "Hello" }] }, User);

console.log(user.domain, user.loginCount, user.posts[0] instanceof Post);

const users = arrayOf([{ email: "a@example.com" }, { email: "b@example.com" }], User);

console.log(users.length);
```

```text
example.com 0 true
2
```

Keys without a decorator are removed from the result.

## 📖 API

### `instanceOf(data, Entity, options?)`

Validates one object and returns an instance of the entity.

### `arrayOf(data, Entity, options?)`

Validates an array and returns an array of instances.

Both throw an [`EntityValidationError`](#-errors) when the data is invalid. Their options also change the return type:

| Option | Effect |
| :--- | :--- |
| `nullable: true` | accepts `null` and returns it |
| `optional: true` | accepts `undefined` and returns it |

```typescript
import { Entity, instanceOf, ZodSchema } from "@bool-ts/entities";
import { string } from "zod";

@Entity()
class Tag {
    @ZodSchema(string())
    name!: string;
}

const tag: Tag | null = instanceOf(null, Tag, { nullable: true });
```

## 🎯 Decorators

Every class passed to `instanceOf` or `arrayOf` needs `@Entity()`.

| Decorator | Validates |
| :--- | :--- |
| `@ZodSchema(schema)` | anything a Zod schema can describe |
| `@ZodShape(shape, options?)` | an object with the given keys |
| `@Number(options?)` | a number |
| `@Int(options?)` | a safe integer |
| `@Int32(options?)` | a 32-bit integer |
| `@BigInt(options?)` | a bigint |
| `@Int64(options?)` | a 64-bit bigint |
| `@InstanceOf(() => Entity, options?)` | an instance of another entity |
| `@ArrayOf(() => Entity, options?)` | an array of another entity |

`Number` and `BigInt` have the same names as JavaScript globals. Rename them on import if the file also needs the globals: `import { Number as NumberField } from "@bool-ts/entities"`.

### Common options

| Option | Available in | Effect |
| :--- | :--- | :--- |
| `nullable` | all except `@ZodSchema` | accepts `null` |
| `optional` | all except `@ZodSchema` | accepts `undefined` |
| `default` | numbers, bigints, `@ZodShape`, `@ArrayOf` | replaces `undefined`; a value or a function |
| `message` | numbers, bigints, `@ZodShape`, `@ArrayOf` | replaces the error messages of the property |

- `default` does not replace `null`, and is not validated.
- In `@ZodShape` and `@ArrayOf`, `message` covers the object or array itself. Its keys and items keep their own messages.

### Numbers and bigints

| Option | Effect |
| :--- | :--- |
| `gt` `gte` `lt` `lte` | limits of the value |
| `multipleOf` | the value must be a multiple of it |
| `positive` `nonnegative` `negative` `nonpositive` | sign of the value |
| `coerce` | converts other types first, `false` by default |

Limits of `@BigInt` and `@Int64` are bigints, such as `{ gte: 0n }`.

> [!NOTE]
> `coerce` follows Zod: an empty string becomes `0`. For numbers, `null` also becomes `0`, unless `nullable` is set.

### Objects

```typescript
import { Entity, ZodShape } from "@bool-ts/entities";
import { string } from "zod";

@Entity()
class Company {
    @ZodShape({ city: string(), street: string() }, { partial: true, unknownKeys: "strict" })
    address!: { city?: string; street?: string };
}
```

| Option | Effect |
| :--- | :--- |
| `partial` | makes every key optional |
| `unknownKeys` | `"strip"` removes unknown keys (default), `"strict"` rejects them, `"loose"` keeps them |

### Relations

Pass a function which returns the entity, so that entities can refer to each other:

```typescript
import { ArrayOf, Entity, InstanceOf, ZodSchema } from "@bool-ts/entities";
import { string } from "zod";

@Entity()
class Author {
    @ZodSchema(string())
    name!: string;

    @ArrayOf(() => Book, { min: 1, max: 100, optional: true })
    books?: Book[];
}

@Entity()
class Book {
    @ZodSchema(string())
    title!: string;

    @InstanceOf(() => Author, { nullable: true })
    author!: Author | null;
}
```

`@ArrayOf` limits the number of items with `min`, `max`, and `length`.

Several schemas or relations on one property are alternatives. For example, a reference can be an id or the populated entity:

```typescript
import { Entity, InstanceOf, ZodSchema } from "@bool-ts/entities";
import { string, uuid } from "zod";

@Entity()
class Media {
    @ZodSchema(string())
    url!: string;
}

@Entity()
class Article {
    @ZodSchema(uuid())
    @InstanceOf(() => Media)
    cover!: string | Media;
}
```

### Inheritance

A child entity gets every schema and relation of its parents:

```typescript
import { Entity, ZodSchema } from "@bool-ts/entities";
import { string, uuid } from "zod";

@Entity()
class BaseEntity {
    @ZodSchema(uuid())
    id!: string;
}

@Entity()
class Product extends BaseEntity {
    @ZodSchema(string())
    name!: string;
}
```

## 🔍 Errors

Invalid data throws an `EntityValidationError`, whose message lists the invalid values:

```text
EntityValidationError: Validation of entity "User" failed with 2 issue(s):
  - email: Invalid email address (invalid_format)
  - posts[0].title: Invalid input: expected string, received number (invalid_type)
```

| Property | Content |
| :--- | :--- |
| `message` | the first 50 issues |
| `issues` | every issue, in the format of Zod |
| `cause` | same as `issues` |

### With `@bool-ts/core`

Errors which a request handler does not catch are logged by the application, and the client gets a `500` response. This fits data from your own database, so repositories do not need a `try/catch`.

When the data comes from the client, answer with a `400` instead:

```typescript
import type { TConstructor } from "@bool-ts/entities";

import { HttpClientError } from "@bool-ts/core";
import { EntityValidationError, instanceOf } from "@bool-ts/entities";

const parseInput = <T extends Object>(data: unknown, entity: TConstructor<T>) => {
    try {
        return instanceOf(data, entity);
    } catch (error) {
        if (error instanceof EntityValidationError) {
            throw new HttpClientError({
                httpCode: 400,
                message: "Invalid data",
                data: error.issues
            });
        }

        throw error;
    }
};
```

> [!NOTE]
> The ESM and CommonJS builds each have their own `EntityValidationError` class. If one app loads both, compare `error.name` instead of using `instanceof`.

## 📊 Performance

| Data | v1.6.1 | v2.0.0 |
| :--- | ---: | ---: |
| 1 object, 2 properties | 145 ns | 66 ns |
| 1 object, 20 properties | 0.94 µs | 0.81 µs |
| 10,000 objects, 20 properties | 8.8 ms | 8.3 ms |
| 10,000 objects, 20 properties and 4 related entities | 13.5 ms | 11.6 ms |

<sub>Median times on an Apple M2 Pro with Bun 1.5.0, for valid plain objects. Of two runs, each row shows the one with the smaller gain.</sub>

Schemas are created on the first call and reused, so that call is slower. Validation is synchronous: load large lists page by page to keep a server responsive.

## 🔄 Migration from 1.x

- **Errors:** `instanceOf` and `arrayOf` throw an `EntityValidationError` instead of an array. Read the array from `error.issues`.
- **`coerce`:** `@Int` and `@Number` no longer convert values by default. Set `coerce: true` to keep the old behavior. In 1.x the option worked the wrong way round.
- **`@ZodShape`:** `partial` now also works together with `nullable` or `optional`.
- **Inheritance:** a child entity without relations of its own now gets the relations of its parent, and validates them.
- **`Reflect`:** the package no longer adds metadata functions to the global `Reflect`. Import `reflect-metadata` yourself if your code needs them.
- **Files:** `dist/index.js` is replaced by `dist/index.mjs` and `dist/index.cjs`. Import from `@bool-ts/entities` only.

## 🛠️ Development

```bash
bun install
bun run build
bun run test
```

Tests run against `dist`, so build first.

## 📄 License

[MIT](https://github.com/BoolTS/entities/blob/main/LICENSE) © BoolTS

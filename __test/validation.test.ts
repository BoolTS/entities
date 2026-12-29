import { expect, test } from "bun:test";
import { array, map, object, string, uuid } from "zod";

import {
    ArrayOf,
    arrayOf,
    BigInt as BigIntOf,
    Entity,
    EntityValidationError,
    InstanceOf,
    instanceOf,
    Int,
    Int32,
    Int64,
    Keys,
    Number as NumberOf,
    ZodSchema,
    ZodShape
} from "@src";

@Entity()
class Media {
    @ZodSchema(string())
    url!: string;
}

@Entity()
class Parent {
    @ZodSchema(uuid())
    id!: string;

    @InstanceOf(() => Media, { optional: true })
    cover?: Media;
}

@Entity()
class Child extends Parent {}

@Entity()
class Post {
    @ZodSchema(object({ tags: array(object({ name: string() })) }))
    info!: { tags: Array<{ name: string }> };

    @ZodSchema(string())
    @InstanceOf(() => Media)
    avatar!: string | Media;

    @ArrayOf(() => Media)
    medias!: Media[];

    @ZodSchema(map(string(), string()).optional())
    labels?: Map<string, string>;
}

/**
 * Runs a function which must throw a validation error
 * @param run function to run
 * @returns error which the function threw
 */
const catchError = (run: () => unknown): EntityValidationError => {
    try {
        run();
    } catch (error) {
        if (error instanceof EntityValidationError) {
            return error;
        }

        throw error;
    }

    throw Error("The function did not throw.");
};

test("does not add metadata functions to the global Reflect", () => {
    expect("defineMetadata" in Reflect).toBe(false);
    expect("getOwnMetadata" in Reflect).toBe(false);
});

test("the error lists every issue, including the nested ones", () => {
    const error = catchError(() =>
        instanceOf(
            {
                info: { tags: [{ name: 1 }] },
                avatar: { url: 5 },
                medias: [{ url: 5 }],
                labels: new Map([["a", 1]])
            },
            Post
        )
    );

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("EntityValidationError");
    expect(error.message).toContain('"Post" failed with 4 issue(s)');
    expect(error.message).toContain("- info.tags[0].name: ");
    expect(error.message).toContain("- avatar.url: ");
    expect(error.message).toContain("- medias[0].url: ");
    expect(error.message).toContain("- labels.a: ");
    expect(error.issues).toHaveLength(4);
    expect(error.cause).toBe(error.issues);
    expect(JSON.parse(JSON.stringify(error)).issues).toHaveLength(4);
    expect(error.stack).toContain("validation.test.ts");
    expect(error.stack).not.toContain("hooks/@common.ts");
});

test("the error describes arrays and invalid roots", () => {
    expect(catchError(() => arrayOf([{}], Media)).message).toContain('"Media[]"');
    expect(catchError(() => arrayOf([{}], Media)).message).toContain("- [0].url: ");
    expect(catchError(() => instanceOf(null, Media)).message).toContain("- (root): ");
});

test("each combination of options has its own schema", () => {
    expect(instanceOf(null, Media, { nullable: true })).toBeNull();
    expect(instanceOf(undefined, Media, { optional: true })).toBeUndefined();
    expect(() => instanceOf(undefined, Media, { nullable: true })).toThrow(EntityValidationError);
    expect(() => instanceOf(null, Media, { optional: true })).toThrow(EntityValidationError);
    expect(arrayOf(null, Media, { nullable: true, optional: true })).toBeNull();
    expect(arrayOf([{ url: "a" }], Media)[0]).toBeInstanceOf(Media);
});

test("a child entity gets the relations of its parent", () => {
    const child = instanceOf(
        { id: "8a639ab0-a240-412b-ad9b-8ff903f6f894", cover: { url: "a" } },
        Child
    );

    expect(child).toBeInstanceOf(Child);
    expect(child.cover).toBeInstanceOf(Media);
});

test("a class without the Entity decorator is rejected", () => {
    class Unregistered {}

    expect(() => instanceOf({}, Unregistered)).toThrow("has not registered");
    expect(Keys.zodSchema).toBeSymbol();
});

test("numbers are converted only when coerce is true", () => {
    @Entity()
    class Strict {
        @Int()
        int!: number;

        @NumberOf()
        number!: number;
    }

    @Entity()
    class Coerced {
        @Int({ coerce: true, gte: 1 })
        int!: number;

        @NumberOf({ coerce: true })
        number!: number;
    }

    expect(instanceOf({ int: 5, number: 1.5 }, Strict)).toEqual({ int: 5, number: 1.5 } as Strict);
    expect(catchError(() => instanceOf({ int: "5", number: "1.5" }, Strict)).issues).toHaveLength(2);
    expect(catchError(() => instanceOf({ int: null, number: null }, Strict)).issues).toHaveLength(2);
    expect(() => instanceOf({ int: 1.5, number: 1 }, Strict)).toThrow(EntityValidationError);

    const coerced = instanceOf({ int: "5", number: "1.5" }, Coerced);

    expect(coerced.int).toBe(5);
    expect(coerced.number).toBe(1.5);
    expect(() => instanceOf({ int: "1.5", number: 1 }, Coerced)).toThrow(EntityValidationError);
    expect(() => instanceOf({ int: "0", number: 1 }, Coerced)).toThrow(EntityValidationError);
});

test("a partial shape can also be nullable and optional", () => {
    const shape = { a: string(), b: string() };

    @Entity()
    class Shapes {
        @ZodShape(shape, { partial: true, nullable: true, optional: true })
        partial?: { a?: string; b?: string } | null;

        @ZodShape(shape, { nullable: true })
        full!: { a: string; b: string } | null;
    }

    expect(instanceOf({ partial: { a: "x" }, full: null }, Shapes).partial).toEqual({ a: "x" });
    expect(instanceOf({ partial: null, full: null }, Shapes).partial).toBeNull();
    expect(instanceOf({ full: null }, Shapes).partial).toBeUndefined();
    expect(() => instanceOf({ full: { a: "x" } }, Shapes)).toThrow(EntityValidationError);
});

/**
 * Validates one value with a property decorator
 * @param decorator decorator of the property
 * @param value value of the property, the property is missing when it is undefined
 * @returns validated value
 */
const validate = (
    decorator: (target: Object, propertyKey: string) => void,
    value?: unknown
): unknown => {
    @Entity()
    class Holder {
        @decorator
        value!: unknown;
    }

    return instanceOf(value === undefined ? {} : { value }, Holder).value;
};

test("limits work without the coerce option", () => {
    expect(validate(Int({ gte: 0 }), 0)).toBe(0);

    for (const [options, invalid] of [
        [{ gt: 1 }, 1],
        [{ gte: 1 }, 0],
        [{ lt: 1 }, 1],
        [{ lte: 1 }, 2],
        [{ multipleOf: 2 }, 3],
        [{ positive: true }, 0],
        [{ nonnegative: true }, -1],
        [{ negative: true }, 0],
        [{ nonpositive: true }, 1]
    ] as const) {
        for (const decorator of [Int, Int32, NumberOf]) {
            const error = catchError(() =>
                validate(decorator({ ...options, message: "Bad value" }), invalid)
            );

            expect(error.issues.map(({ message }) => message)).toEqual(["Bad value"]);
        }
    }

    expect(() => validate(BigIntOf({ gt: 0n }), 0n)).toThrow(EntityValidationError);
    expect(() => validate(Int64({ multipleOf: 2n }), 3n)).toThrow(EntityValidationError);
});

test("Int32, BigInt and Int64 can convert other types", () => {
    expect(validate(Int32({ coerce: true }), "5")).toBe(5);
    expect(validate(BigIntOf({ coerce: true }), "5")).toBe(5n);
    expect(validate(Int64({ coerce: true }), 5)).toBe(5n);
    expect(() => validate(Int32(), "5")).toThrow(EntityValidationError);
    expect(() => validate(BigIntOf(), "5")).toThrow(EntityValidationError);
    expect(() => validate(Int32({ coerce: true }), "2147483648")).toThrow(EntityValidationError);
    expect(() => validate(Int32({ coerce: true }), "1.5")).toThrow(EntityValidationError);
    expect(() => validate(Int64({ coerce: true }), "9223372036854775808")).toThrow(
        EntityValidationError
    );
    expect(() => validate(BigIntOf({ coerce: true }), "abc")).toThrow(EntityValidationError);
});

test("the default value replaces undefined only", () => {
    expect(validate(Int({ default: 0 }))).toBe(0);
    expect(validate(Int({ default: 3, optional: true, nullable: true }))).toBe(3);
    expect(validate(Int({ default: 3, nullable: true }), null)).toBeNull();
    expect(validate(Int({ default: null, nullable: true }))).toBeNull();
    expect(validate(Int({ default: 3, coerce: true }))).toBe(3);
    expect(validate(Int64({ default: () => 7n }))).toBe(7n);
    expect(() => validate(Int({ default: 3 }), null)).toThrow(EntityValidationError);
});

test("instances do not share the default object of a shape", () => {
    const decorator = ZodShape({ a: string() }, { default: { a: "x" } });
    const first = validate(decorator);

    expect(first).toEqual({ a: "x" });
    expect(validate(decorator)).not.toBe(first);
});

test("a shape removes, rejects or keeps unknown keys", () => {
    const shape = { a: string() };
    const value = { a: "x", b: 1 };

    expect(validate(ZodShape(shape), value)).toEqual({ a: "x" });
    expect(validate(ZodShape(shape, { unknownKeys: "loose" }), value)).toEqual(value);
    expect(() => validate(ZodShape(shape, { unknownKeys: "strict" }), value)).toThrow(
        EntityValidationError
    );
    expect(() =>
        validate(ZodShape(shape, { unknownKeys: "strict", partial: true }), { b: 1 })
    ).toThrow(EntityValidationError);
    expect(
        catchError(() => validate(ZodShape(shape, { message: "Bad shape" }), 1)).issues[0]?.message
    ).toBe("Bad shape");
    expect(
        catchError(() => validate(ZodShape(shape, { message: "Bad shape" }), {})).issues[0]?.message
    ).not.toBe("Bad shape");
});

test("ArrayOf limits the number of items", () => {
    const item = { url: "a" };

    expect(validate(ArrayOf(() => Media, { min: 1, max: 2 }), [item])).toHaveLength(1);
    expect(validate(ArrayOf(() => Media, { min: 1, optional: true }))).toBeUndefined();
    expect(() => validate(ArrayOf(() => Media, { max: 1 }), [item, item])).toThrow(
        EntityValidationError
    );
    expect(() => validate(ArrayOf(() => Media, { length: 2 }), [item])).toThrow(
        EntityValidationError
    );
    expect(
        catchError(() => validate(ArrayOf(() => Media, { min: 1, message: "Need media" }), []))
            .issues[0]?.message
    ).toBe("Need media");
});

test("options of one arrayOf call do not affect the next ones", () => {
    @Entity()
    class Fresh {}

    const options = { nullable: true, min: 1 };

    expect(arrayOf([], Fresh, options)).toEqual([]);
    expect(arrayOf([], Fresh, { nullable: true })).toEqual([]);
});

test("ArrayOf uses its default value only when it is defined", () => {
    const withDefault = ArrayOf(() => Media, { default: [] });
    const first = validate(withDefault);

    expect(first).toEqual([]);
    expect(validate(withDefault)).not.toBe(first);
    expect(validate(withDefault, [{ url: "a" }])).toEqual([
        Object.assign(new Media(), { url: "a" })
    ]);
    expect(() => validate(withDefault, null)).toThrow(EntityValidationError);
    expect(validate(ArrayOf(() => Media, { default: () => [new Media()] }))).toHaveLength(1);
    expect(validate(ArrayOf(() => Media, { default: null, nullable: true }))).toBeNull();
    expect(validate(ArrayOf(() => Media, { default: [], optional: true }))).toEqual([]);

    expect(validate(ArrayOf(() => Media, { optional: true }))).toBeUndefined();
    expect(validate(ArrayOf(() => Media, { default: undefined, optional: true }))).toBeUndefined();
    expect(() => validate(ArrayOf(() => Media))).toThrow(EntityValidationError);
});

test("the message is limited to 50 issues, the error keeps all of them", () => {
    const createRows = (length: number) => Array.from({ length }, () => ({ url: 1 }));
    const error = catchError(() => arrayOf(createRows(10000), Media));

    expect(error.message.split("\n")).toHaveLength(52);
    expect(error.message).toContain("failed with 10000 issue(s)");
    expect(error.message).toContain("- [49].url: ");
    expect(error.message).not.toContain("- [50].url: ");
    expect(error.message).toEndWith("... and 9950 more issue(s)");
    expect(error.issues).toHaveLength(10000);

    const exactError = catchError(() => arrayOf(createRows(50), Media));

    expect(exactError.message.split("\n")).toHaveLength(51);
    expect(exactError.message).not.toContain("more issue(s)");
});

test("the message limits the nested issues of one issue", () => {
    const decorator = ZodSchema(string().or(array(string())));
    const error = catchError(() => validate(decorator, Array(1000).fill(1)));

    expect(error.issues).toHaveLength(1);
    expect(error.message.split("\n")).toHaveLength(22);
    expect(error.message).toEndWith("... more details in the issues of the error");
});

test("instances are created with the constructor and setters of the class", () => {
    @Entity()
    class Account {
        source = "constructor";
        #name = "";

        @ZodSchema(string())
        set name(value: string) {
            this.#name = value.toUpperCase();
        }

        get name() {
            return this.#name;
        }
    }

    const account = instanceOf({ name: "neo" }, Account);

    expect(account.source).toBe("constructor");
    expect(account.name).toBe("NEO");
});

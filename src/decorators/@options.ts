import type { ZodType } from "zod";

export type TModifierOptions<V> = {
    nullable?: boolean;
    optional?: boolean;
    default?: V | null | (() => V | null);
};

export type TLimitOptions<V> = {
    multipleOf?: V;
    gt?: V;
    gte?: V;
    lt?: V;
    lte?: V;
    positive?: boolean;
    nonnegative?: boolean;
    negative?: boolean;
    nonpositive?: boolean;
};

export type TNumericOptions<V> = TModifierOptions<V> &
    TLimitOptions<V> & {
        coerce?: boolean;
        message?: string;
    };

interface ILimitable<V> {
    multipleOf(value: V, message?: string): this;
    gt(value: V, message?: string): this;
    gte(value: V, message?: string): this;
    lt(value: V, message?: string): this;
    lte(value: V, message?: string): this;
    positive(message?: string): this;
    nonnegative(message?: string): this;
    negative(message?: string): this;
    nonpositive(message?: string): this;
}

const valueLimits = ["multipleOf", "lte", "gte", "lt", "gt"] as const;
const signLimits = ["positive", "nonpositive", "negative", "nonnegative"] as const;

/**
 * Adds the limits of a number or bigint to its schema
 * @template V type of the limits, number or bigint
 * @template S type of the schema
 * @param schema schema to limit
 * @param limits limits to add, the ones which are not set are ignored
 * @param message error message of every limit, the default ones of Zod are used when it is omitted
 * @returns schema with the limits
 */
export const applyLimits = <V extends number | bigint, S extends ILimitable<V>>(
    schema: S,
    limits: TLimitOptions<V>,
    message?: string
): S => {
    let limitedSchema = schema;

    for (const key of valueLimits) {
        const value = limits[key];

        if (value !== undefined && value !== null) {
            limitedSchema = limitedSchema[key](value, message);
        }
    }

    for (const key of signLimits) {
        if (limits[key]) {
            limitedSchema = limitedSchema[key](message);
        }
    }

    return limitedSchema;
};

/**
 * Allows null or undefined, and sets the default value.
 * The default value replaces undefined only, null is kept. As in Zod, it is not validated.
 * @template V type of the value
 * @param schema schema to change
 * @param options modifiers of the property
 * @param options.nullable true to allow null
 * @param options.optional true to allow undefined
 * @param options.default value, or function which creates it, to use instead of undefined
 * @returns schema with the modifiers
 */
export const applyModifiers = <V>(
    schema: ZodType,
    { nullable = false, optional = false, default: defaultValue }: TModifierOptions<V>
): ZodType => {
    const nullableSchema = nullable ? schema.nullable() : schema;
    const optionalSchema = optional ? nullableSchema.optional() : nullableSchema;

    return defaultValue === undefined ? optionalSchema : optionalSchema.default(defaultValue);
};

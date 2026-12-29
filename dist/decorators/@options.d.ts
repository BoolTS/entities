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
export type TNumericOptions<V> = TModifierOptions<V> & TLimitOptions<V> & {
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
/**
 * Adds the limits of a number or bigint to its schema
 * @template V type of the limits, number or bigint
 * @template S type of the schema
 * @param schema schema to limit
 * @param limits limits to add, the ones which are not set are ignored
 * @param message error message of every limit, the default ones of Zod are used when it is omitted
 * @returns schema with the limits
 */
export declare const applyLimits: <V extends number | bigint, S extends ILimitable<V>>(schema: S, limits: TLimitOptions<V>, message?: string) => S;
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
export declare const applyModifiers: <V>(schema: ZodType, { nullable, optional, default: defaultValue }: TModifierOptions<V>) => ZodType;
export {};

import type { ZodType } from "zod";
import type { TNumericOptions } from "./@options";
export type TMetadata = Record<string | symbol, ZodType>;
export type TOptions = TNumericOptions<bigint>;
/**
 * Validates a property as a 64-bit bigint.
 * Coercion follows Zod: text and integers are converted, and empty text becomes 0.
 * @template T type of the class which owns the property
 * @param options limits, nullable and optional flags, and default value of the property
 * @param options.coerce true to convert other types first, false by default
 * @param options.message error message of the property, the default ones of Zod are used when it is omitted
 * @returns property decorator
 */
export declare const Int64: <T extends Object>({ coerce: isCoerce, message, ...options }?: TOptions) => (target: T, propertyKey: string) => void;

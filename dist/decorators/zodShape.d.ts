import type { ZodRawShape, ZodType } from "zod";
import type { TModifierOptions } from "./@options";
export type TMetadata = Record<string | symbol, ZodType>;
export type TOptions = TModifierOptions<Record<string, unknown>> & {
    partial?: boolean;
    unknownKeys?: "strip" | "strict" | "loose";
    message?: string;
};
/**
 * Validates a property with an object schema
 * @template T type of the class which owns the property
 * @param shape schemas of the keys of the object
 * @param options nullable and optional flags, and default value of the property
 * @param options.partial true to make every key of the object optional
 * @param options.unknownKeys what to do with keys which are not in the shape: "strip" removes them
 * and is the default, "strict" rejects them, "loose" keeps them
 * @param options.message error message of the object itself, its keys keep their own messages
 * @returns property decorator
 */
export declare const ZodShape: <T extends Object>(shape: ZodRawShape, { partial, unknownKeys, message, ...options }?: TOptions) => (target: T, propertyKey: string) => void;

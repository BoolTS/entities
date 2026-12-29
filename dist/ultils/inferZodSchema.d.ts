import type { ZodType } from "zod";
import type { TArrayOfOptions } from "../decorators";
import type { TConstructor } from "./constructor";
/**
 * Gets the object schema of an entity from its decorators, and creates it on first use
 * @template TInstance type of the entity class
 * @param target entity class
 * @returns schema which validates the properties, its result is a plain object
 */
export declare const inferZodSchema: <TInstance extends TConstructor<Object>>(target: TInstance) => ZodType<unknown, unknown, import("zod/v4/core").$ZodTypeInternals<unknown, unknown>>;
/**
 * Creates a schema which validates data and converts it to instances of an entity
 * @template TInstance type of the entity class
 * @param target entity class
 * @param options nullable and optional flags and default value of the data, and limits when it is an
 * array
 * @param isArray true to validate an array of the entity, false to validate one instance
 * @returns schema whose result is an instance, or an array of instances
 */
export declare const generateSchema: <TInstance extends TConstructor<Object>>(target: TInstance, options?: TArrayOfOptions, isArray?: boolean) => ZodType<unknown, unknown, import("zod/v4/core").$ZodTypeInternals<unknown, unknown>>;

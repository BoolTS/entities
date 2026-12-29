import type { ZodType } from "zod";
import type { TConstructor } from "../ultils";
import type { TOptions } from "./arrayOf";
export type TMetadata = Record<string | symbol, ZodType>;
/**
 * Creates a property decorator which attaches a Zod schema to the property
 * @template T type of the class which owns the property
 * @param schema schema which validates the property
 * @returns property decorator
 */
export declare const metadataRegister: <T extends Object>(schema: ZodType) => (target: T, propertyKey: string) => void;
/**
 * Creates a property decorator which links the property to another entity.
 * Several links on the same property are alternatives of each other.
 * @template T type of the class which owns the property
 * @template K type of the linked entity class
 * @param key metadata key of the relation
 * @param initializer linked entity class, or a function which returns it
 * @param options flags of the property, and limits when it is an array
 * @returns property decorator
 */
export declare const relationRegister: <T extends Object, K extends TConstructor<Object>>(key: symbol, initializer: K | (() => K), options?: TOptions) => (target: T, propertyKey: string) => void;

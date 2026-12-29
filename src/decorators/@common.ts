import type { ZodType } from "zod";
import type { TConstructor } from "../ultils";
import type { TOptions } from "./arrayOf";
import type { TMetadata as TInstanceOfMetadata } from "./instanceOf";

import { Keys } from "../constants";
import { ensureMetadataRecord } from "../ultils/metadata";

export type TMetadata = Record<string | symbol, ZodType>;

/**
 * Creates a property decorator which attaches a Zod schema to the property
 * @template T type of the class which owns the property
 * @param schema schema which validates the property
 * @returns property decorator
 */
export const metadataRegister =
    <T extends Object>(schema: ZodType) =>
    (target: T, propertyKey: string) => {
        ensureMetadataRecord<TMetadata>(Keys.zodSchema, target.constructor)[propertyKey] = schema;
    };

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
export const relationRegister =
    <T extends Object, K extends TConstructor<Object>>(
        key: symbol,
        initializer: K | (() => K),
        options?: TOptions
    ) =>
    (target: T, propertyKey: string) => {
        const metadata = ensureMetadataRecord<TInstanceOfMetadata<K>>(key, target.constructor);

        metadata[propertyKey] = [...(metadata[propertyKey] || []), { initializer, options }];
    };

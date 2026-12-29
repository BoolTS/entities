import type { TConstructor } from "../ultils";
import type { TOptions as TArrayOfOptions } from "./arrayOf";

import { Keys } from "../constants";
import { relationRegister } from "./@common";

export type TOptions = Partial<{
    nullable: boolean;
    optional: boolean;
}>;

export type TMetadata<T extends TConstructor<Object>> = Record<
    string,
    Array<{
        initializer: T | (() => T);
        options?: TArrayOfOptions;
    }>
>;

/**
 * Declares that a property is an instance of another entity
 * @template T type of the class which owns the property
 * @template K type of the linked entity class
 * @param initializer entity class of the property, or a function which returns it
 * @param options nullable and optional flags of the property
 * @returns property decorator
 */
export const InstanceOf = <T extends Object, K extends TConstructor<Object>>(
    initializer: K | (() => K),
    options?: TOptions
) => relationRegister<T, K>(Keys.instanceOf, initializer, options);

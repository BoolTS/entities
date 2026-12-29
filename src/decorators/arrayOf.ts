import type { TConstructor } from "../ultils";
import type { TModifierOptions } from "./@options";

import { Keys } from "../constants";
import { relationRegister } from "./@common";

export type TOptions<TItem = any> = TModifierOptions<TItem[]> & {
    min?: number;
    max?: number;
    length?: number;
    message?: string;
};

/**
 * Declares that a property is an array of another entity
 * @template T type of the class which owns the property
 * @template K type of the linked entity class
 * @param initializer entity class of the items, or a function which returns it
 * @param options nullable and optional flags of the property
 * @param options.default array, or function which creates it, to use instead of undefined. It is
 * not validated, so its items must already be instances. A missing array has no default value when
 * this option is omitted
 * @param options.min smallest number of items
 * @param options.max largest number of items
 * @param options.length exact number of items
 * @param options.message error message of the array itself, its items keep their own messages
 * @returns property decorator
 */
export const ArrayOf = <T extends Object, K extends TConstructor<Object>>(
    initializer: K | (() => K),
    options?: TOptions<InstanceType<K>>
) => relationRegister<T, K>(Keys.arrayOf, initializer, options);

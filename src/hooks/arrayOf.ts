import type { TInstanceOfOptions } from "../decorators";
import type { TConstructor } from "../ultils";

import { createParser } from "./@common";

type TInfer<
    TExtendOptions extends TInstanceOfOptions,
    TReturnType
> = TExtendOptions extends undefined
    ? TReturnType[]
    : TExtendOptions["nullable"] extends true
      ? TExtendOptions["optional"] extends true
          ? TReturnType[] | null | undefined
          : TReturnType[] | null
      : TExtendOptions["optional"] extends true
        ? TReturnType[] | undefined
        : TReturnType[];

const parse = createParser(true);

/**
 * Validates data and converts it to an array of instances of an entity.
 * Throws an `EntityValidationError` when the data is invalid.
 * @template TInstance type of the entity
 * @template TExtendOptions type of the options
 * @param data data to validate
 * @param target entity class, which must have the `Entity` decorator
 * @param options nullable and optional flags of the data
 * @returns an array of instances of the entity, or null and undefined when the options allow them
 */
export const arrayOf = <TInstance extends Object, TExtendOptions extends TInstanceOfOptions>(
    data: unknown,
    target: TConstructor<TInstance>,
    options?: TExtendOptions
) => parse(data, target, options) as TInfer<TExtendOptions, TInstance>;

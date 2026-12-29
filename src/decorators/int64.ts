import type { ZodType } from "zod";
import type { TNumericOptions } from "./@options";

import { coerce, int64 } from "zod";
import { metadataRegister } from "./@common";
import { applyLimits, applyModifiers } from "./@options";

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
export const Int64 = <T extends Object>({
    coerce: isCoerce = false,
    message,
    ...options
}: TOptions = {}) => {
    const schema = isCoerce ? coerce.bigint(message).check(int64(message)) : int64(message);

    return metadataRegister<T>(
        applyModifiers(applyLimits<bigint, typeof schema>(schema, options, message), options)
    );
};

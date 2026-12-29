import type { ZodType } from "zod";
import type { TNumericOptions } from "./@options";

import { coerce, int32 } from "zod";
import { metadataRegister } from "./@common";
import { applyLimits, applyModifiers } from "./@options";

export type TMetadata = Record<string | symbol, ZodType>;

export type TOptions = TNumericOptions<number>;

/**
 * Validates a property as a 32-bit integer.
 * Coercion follows Zod: null and empty text become 0, unless nullable keeps null.
 * @template T type of the class which owns the property
 * @param options limits, nullable and optional flags, and default value of the property
 * @param options.coerce true to convert other types first, false by default
 * @param options.message error message of the property, the default ones of Zod are used when it is omitted
 * @returns property decorator
 */
export const Int32 = <T extends Object>({
    coerce: isCoerce = false,
    message,
    ...options
}: TOptions = {}) => {
    const schema = isCoerce ? coerce.number(message).check(int32(message)) : int32(message);

    return metadataRegister<T>(
        applyModifiers(applyLimits<number, typeof schema>(schema, options, message), options)
    );
};

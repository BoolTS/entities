import type { ZodType } from "zod";
import type { TNumericOptions } from "./@options";

import { coerce, number } from "zod";
import { metadataRegister } from "./@common";
import { applyLimits, applyModifiers } from "./@options";

export type TMetadata = Record<string | symbol, ZodType>;

export type TOptions = TNumericOptions<number>;

/**
 * Validates a property as a number.
 * Coercion follows Zod: null and empty text become 0, unless nullable keeps null.
 * @template T type of the class which owns the property
 * @param options limits, nullable and optional flags, and default value of the property
 * @param options.coerce true to convert other types first, false by default
 * @param options.message error message of the property, the default ones of Zod are used when it is omitted
 * @returns property decorator
 */
export const Number = <T extends Object>({
    coerce: isCoerce = false,
    message,
    ...options
}: TOptions = {}) => {
    const schema = isCoerce ? coerce.number(message) : number(message);

    return metadataRegister<T>(
        applyModifiers(applyLimits<number, typeof schema>(schema, options, message), options)
    );
};

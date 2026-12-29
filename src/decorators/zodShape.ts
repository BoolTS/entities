import type { ZodRawShape, ZodType } from "zod";
import type { TModifierOptions } from "./@options";

import { looseObject, object, strictObject } from "zod";
import { metadataRegister } from "./@common";
import { applyModifiers } from "./@options";

export type TMetadata = Record<string | symbol, ZodType>;

export type TOptions = TModifierOptions<Record<string, unknown>> & {
    partial?: boolean;
    unknownKeys?: "strip" | "strict" | "loose";
    message?: string;
};

const objectFactories = {
    strip: object,
    strict: strictObject,
    loose: looseObject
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
export const ZodShape = <T extends Object>(
    shape: ZodRawShape,
    { partial = false, unknownKeys = "strip", message, ...options }: TOptions = {}
) => {
    const schema = objectFactories[unknownKeys](shape, message);

    return metadataRegister<T>(applyModifiers(partial ? schema.partial() : schema, options));
};

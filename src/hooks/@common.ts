import type { ZodType } from "zod";
import type { TInstanceOfOptions } from "../decorators";
import type { TConstructor } from "../ultils";

import { entityKey } from "../decorators/entity";
import { EntityValidationError } from "../errors";
import { generateSchema } from "../ultils";
import { hasMetadata } from "../ultils/metadata";

/**
 * Creates a function which validates data with the schema of an entity.
 * Each entity keeps one schema for each combination of the nullable and optional flags.
 * @param isArray true to validate an array of the entity, false to validate one instance
 * @returns function which takes the data, the entity class and its options, and returns the
 * validated instances. It throws an `EntityValidationError` when the data is invalid.
 */
export const createParser = (isArray: boolean) => {
    const schemaMapper = new Map<TConstructor<any>, Array<ZodType | undefined>>();

    /**
     * Gets the schema of an entity, and creates it on first use
     * @param target entity class
     * @param options nullable and optional flags of the data
     * @returns schema which creates instances of the entity
     */
    const resolveSchema = (target: TConstructor<any>, options?: TInstanceOfOptions) => {
        const index = (options?.nullable ? 1 : 0) + (options?.optional ? 2 : 0);
        const cachedSchema = schemaMapper.get(target)?.[index];

        if (cachedSchema) {
            return cachedSchema;
        }

        if (!hasMetadata(entityKey, target)) {
            throw Error("The constructor has not registered the entity metadata.");
        }

        const schema = generateSchema(
            target,
            { nullable: options?.nullable, optional: options?.optional },
            isArray
        );
        const schemas = schemaMapper.get(target) || [];

        schemas[index] = schema;
        schemaMapper.set(target, schemas);

        return schema;
    };

    /**
     * Validates data with the schema of an entity.
     * The stack of the error starts at the code which called the package.
     * @param data data to validate
     * @param target entity class
     * @param options nullable and optional flags of the data
     * @returns validated instance or instances, null or undefined when the options allow them
     */
    const parse = (
        data: unknown,
        target: TConstructor<any>,
        options?: TInstanceOfOptions
    ): unknown => {
        const validation = resolveSchema(target, options).safeParse(data);

        if (!validation.success) {
            const error = new EntityValidationError(
                isArray ? `${target.name}[]` : target.name,
                validation.error.issues
            );

            Error.captureStackTrace(error, parse);

            throw error;
        }

        return validation.data;
    };

    return parse;
};

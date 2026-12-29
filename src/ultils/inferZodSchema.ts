import type { ZodType } from "zod";
import type { TArrayOfOptions, TInstanceOfMetadata, TZodSchemaMetadata } from "../decorators";
import type { TConstructor } from "./constructor";

import { array, lazy, object } from "zod";
import { Keys } from "../constants";
import { applyModifiers } from "../decorators/@options";
import { getMetadata } from "./metadata";

const zodSchemaMapper = new Map<TConstructor<any>, ZodType>();

/**
 * Adds the schemas of the linked entities to a shape.
 * A property which already has a schema accepts either of them.
 * @param shape shape to change
 * @param relations links to other entities, grouped by property
 * @param isArray true when the properties are arrays of the linked entities
 */
const assignRelations = (
    shape: TZodSchemaMetadata,
    relations: TInstanceOfMetadata<any> | undefined,
    isArray: boolean
) => {
    for (const key in relations) {
        for (const { initializer, options } of relations[key]) {
            const relationSchema = !initializer.prototype
                ? lazy(() => generateSchema(initializer(), options, isArray))
                : generateSchema(initializer, options, isArray);

            shape[key] = !(key in shape) ? relationSchema : shape[key].or(relationSchema);
        }
    }
};

/**
 * Gets the object schema of an entity from its decorators, and creates it on first use
 * @template TInstance type of the entity class
 * @param target entity class
 * @returns schema which validates the properties, its result is a plain object
 */
export const inferZodSchema = <TInstance extends TConstructor<Object>>(target: TInstance) => {
    const cachedSchema = zodSchemaMapper.get(target);

    if (cachedSchema) {
        return cachedSchema;
    }

    const shape: TZodSchemaMetadata = { ...getMetadata(Keys.zodSchema, target) };

    assignRelations(shape, getMetadata(Keys.instanceOf, target), false);
    assignRelations(shape, getMetadata(Keys.arrayOf, target), true);

    const resultSchema = object(shape);

    zodSchemaMapper.set(target, resultSchema);

    return resultSchema;
};

/**
 * Creates an instance of an entity from validated data.
 * A loop is used because it is faster than `Object.assign` for objects with many properties.
 * @param target entity class
 * @param data validated data, a plain object created by Zod
 * @returns instance which has every property of the data
 */
const createInstance = (target: TConstructor<any>, data: Record<string, unknown>) => {
    const instance = new target();

    for (const key in data) {
        instance[key] = data[key];
    }

    return instance;
};

/**
 * Creates an array schema with limits on the number of items
 * @template TItem type of the item schema
 * @param itemSchema schema of the items
 * @param options limits of the array and their error message
 * @returns array schema
 */
const createArraySchema = <TItem extends ZodType>(
    itemSchema: TItem,
    { min, max, length, message }: TArrayOfOptions = {}
) => {
    let arraySchema = array(itemSchema, message);

    if (typeof min === "number") {
        arraySchema = arraySchema.min(min, message);
    }

    if (typeof max === "number") {
        arraySchema = arraySchema.max(max, message);
    }

    if (typeof length === "number") {
        arraySchema = arraySchema.length(length, message);
    }

    return arraySchema;
};

/**
 * Creates a schema which validates data and converts it to instances of an entity
 * @template TInstance type of the entity class
 * @param target entity class
 * @param options nullable and optional flags and default value of the data, and limits when it is an
 * array
 * @param isArray true to validate an array of the entity, false to validate one instance
 * @returns schema whose result is an instance, or an array of instances
 */
export const generateSchema = <TInstance extends TConstructor<Object>>(
    target: TInstance,
    options?: TArrayOfOptions,
    isArray: boolean = false
) => {
    const transformSchema = inferZodSchema(target).transform((transformData) =>
        createInstance(target, transformData as Record<string, unknown>)
    );
    const intermediateSchema = !isArray
        ? transformSchema
        : createArraySchema(transformSchema, options);

    return applyModifiers(intermediateSchema, options || {});
};

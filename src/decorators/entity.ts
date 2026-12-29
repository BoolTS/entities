import type { TConstructor } from "../ultils";

import { Keys } from "../constants";
import { defineMetadata, ensureMetadataRecord } from "../ultils/metadata";

export const entityKey = Symbol.for("__bool:entity__");

/**
 * Declares that a class is an entity.
 * The class also gets the schemas and relations which its parent classes declare.
 * @template T type of the class
 * @returns class decorator
 */
export const Entity =
    <T extends TConstructor<Object>>() =>
    (target: T, context?: ClassDecoratorContext) => {
        defineMetadata(entityKey, undefined, target);

        for (const key of [Keys.zodSchema, Keys.instanceOf, Keys.arrayOf]) {
            ensureMetadataRecord(key, target);
        }

        return target;
    };

export default Entity;

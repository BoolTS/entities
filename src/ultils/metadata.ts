import {
    defineMetadata as define,
    getMetadata as getInherited,
    getOwnMetadata as getOwn,
    hasOwnMetadata as hasOwn
} from "reflect-metadata/no-conflict";

/**
 * Attaches a value to a class.
 * The package only reads and writes metadata with the functions of this file.
 * @param key key of the value
 * @param value value to attach
 * @param target class which owns the value
 */
export const defineMetadata = (key: symbol, value: unknown, target: Object) =>
    define(key, value, target);

/**
 * Reads a value of a class, values of parent classes are ignored
 * @template T type of the value
 * @param key key of the value
 * @param target class which owns the value
 * @returns the value, undefined when the key does not exist
 */
export const getMetadata = <T>(key: symbol, target: Object): T | undefined => getOwn(key, target);

/**
 * Checks if a class has a key, keys of parent classes are ignored
 * @param key key to look for
 * @param target class which owns the value
 * @returns true when the key exists, even if its value is undefined
 */
export const hasMetadata = (key: symbol, target: Object): boolean => hasOwn(key, target);

/**
 * Reads the record which a class owns, so that decorators can add their properties to it.
 * On first use the record starts as a copy of the one of the closest parent class.
 * @template T type of the record
 * @param key key of the record
 * @param target class which owns the record
 * @returns record owned by the class, changes to it do not affect parent classes
 */
export const ensureMetadataRecord = <T extends Object>(key: symbol, target: Object): T => {
    const ownRecord = getMetadata<T>(key, target);

    if (ownRecord) {
        return ownRecord;
    }

    const record: T = { ...getInherited(key, target) };

    defineMetadata(key, record, target);

    return record;
};

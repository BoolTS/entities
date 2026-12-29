import type { TInstanceOfOptions } from "../decorators";
import type { TConstructor } from "../ultils";
/**
 * Creates a function which validates data with the schema of an entity.
 * Each entity keeps one schema for each combination of the nullable and optional flags.
 * @param isArray true to validate an array of the entity, false to validate one instance
 * @returns function which takes the data, the entity class and its options, and returns the
 * validated instances. It throws an `EntityValidationError` when the data is invalid.
 */
export declare const createParser: (isArray: boolean) => (data: unknown, target: TConstructor<any>, options?: TInstanceOfOptions) => unknown;

import type { core } from "zod";
export type TIssue = core.$ZodIssue;
/**
 * Error thrown when data does not match the schema of an entity.
 * The message lists the first 50 issues, the `issues` property always has all of them.
 */
export declare class EntityValidationError extends Error {
    readonly name = "EntityValidationError";
    readonly cause: ReadonlyArray<TIssue>;
    /**
     * Creates a validation error
     * @param entityName name of the entity which validated the data
     * @param issues issues reported by Zod, also available as the cause of the error
     */
    constructor(entityName: string, issues: ReadonlyArray<TIssue>);
    /**
     * Gets the issues reported by Zod
     * @returns original issues, in the format which Zod defines
     */
    get issues(): readonly core.$ZodIssue[];
    /**
     * Converts the error to a plain object, because JSON ignores the message of an error
     * @returns name, message and issues of the error
     */
    toJSON(): {
        name: string;
        message: string;
        issues: readonly core.$ZodIssue[];
    };
}
export default EntityValidationError;

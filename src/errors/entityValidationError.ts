import type { core } from "zod";

export type TIssue = core.$ZodIssue;

const maxIssues = 50;
const maxLinesPerIssue = 20;

/**
 * Converts the path of an issue to text, such as `info.tags[0].name`
 * @param path keys and indexes from the root of the data to the invalid value
 * @returns path as text, `(root)` when the data itself is invalid
 */
const formatPath = (path: ReadonlyArray<PropertyKey>) =>
    path.reduce<string>(
        (text, key) =>
            typeof key === "number"
                ? `${text}[${key}]`
                : !text
                  ? String(key)
                  : `${text}.${String(key)}`,
        ""
    ) || "(root)";

/**
 * Converts an issue to lines of text, one by one so that the caller can stop early.
 * Issues inside a union, a map or a record are written below it with a deeper indent.
 * @param issue issue reported by Zod
 * @param parentPath path of the value which contains the issue
 * @param indent spaces before the line
 * @returns generator of the line of the issue, followed by the lines of the nested ones
 */
function* formatIssue(
    issue: TIssue,
    parentPath: ReadonlyArray<PropertyKey> = [],
    indent: string = "  "
): Generator<string, void> {
    const path = [...parentPath, ...issue.path];

    yield `${indent}- ${formatPath(path)}: ${issue.message} (${issue.code})`;

    switch (issue.code) {
        case "invalid_union":
            for (const [index, optionIssues] of issue.errors.entries()) {
                yield `${indent}  option ${index + 1}:`;

                for (const optionIssue of optionIssues) {
                    yield* formatIssue(optionIssue, path, `${indent}    `);
                }
            }

            break;
        case "invalid_key":
        case "invalid_element":
            for (const nestedIssue of issue.issues) {
                yield* formatIssue(nestedIssue, path, `${indent}  `);
            }

            break;
    }
}

/**
 * Converts issues to lines of text, and leaves out the ones which exceed the limits.
 * Large arrays can have thousands of issues, which would fill the log.
 * @param issues issues reported by Zod
 * @returns lines of the first issues, followed by the number of the remaining ones
 */
const formatIssues = (issues: ReadonlyArray<TIssue>) => {
    const lines: string[] = [];

    for (const issue of issues.slice(0, maxIssues)) {
        let lineCount = 0;

        for (const line of formatIssue(issue)) {
            if (lineCount === maxLinesPerIssue) {
                lines.push("    ... more details in the issues of the error");
                break;
            }

            lines.push(line);
            lineCount++;
        }
    }

    if (issues.length > maxIssues) {
        lines.push(`  ... and ${issues.length - maxIssues} more issue(s)`);
    }

    return lines;
};

/**
 * Error thrown when data does not match the schema of an entity.
 * The message lists the first 50 issues, the `issues` property always has all of them.
 */
export class EntityValidationError extends Error {
    public override readonly name = "EntityValidationError";
    declare public readonly cause: ReadonlyArray<TIssue>;

    /**
     * Creates a validation error
     * @param entityName name of the entity which validated the data
     * @param issues issues reported by Zod, also available as the cause of the error
     */
    constructor(entityName: string, issues: ReadonlyArray<TIssue>) {
        super(
            [
                `Validation of entity "${entityName}" failed with ${issues.length} issue(s):`,
                ...formatIssues(issues)
            ].join("\n"),
            { cause: issues }
        );
    }

    /**
     * Gets the issues reported by Zod
     * @returns original issues, in the format which Zod defines
     */
    get issues() {
        return this.cause;
    }

    /**
     * Converts the error to a plain object, because JSON ignores the message of an error
     * @returns name, message and issues of the error
     */
    toJSON() {
        return { name: this.name, message: this.message, issues: this.issues };
    }
}

export default EntityValidationError;

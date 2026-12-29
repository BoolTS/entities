import type { TConstructor } from "../ultils";
export declare const entityKey: unique symbol;
/**
 * Declares that a class is an entity.
 * The class also gets the schemas and relations which its parent classes declare.
 * @template T type of the class
 * @returns class decorator
 */
export declare const Entity: <T extends TConstructor<Object>>() => (target: T, context?: ClassDecoratorContext) => T;
export default Entity;

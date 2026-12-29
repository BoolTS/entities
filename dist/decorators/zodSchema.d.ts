import type { ZodType } from "zod";
export type TMetadata = Record<string | symbol, ZodType>;
export declare const ZodSchema: <T extends Object>(schema: ZodType) => (target: T, propertyKey: string) => void;

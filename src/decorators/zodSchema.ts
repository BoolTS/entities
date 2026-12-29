import type { ZodType } from "zod";

import { metadataRegister } from "./@common";

export type TMetadata = Record<string | symbol, ZodType>;

export const ZodSchema = <T extends Object>(schema: ZodType) => metadataRegister<T>(schema);

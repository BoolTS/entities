import { Entity, ZodSchema } from "@src";
import * as Zod from "zod";

export const idSchema = Zod.uuid();

@Entity()
export class OuterEntity {
    @ZodSchema(idSchema)
    createdAt!: string;
}

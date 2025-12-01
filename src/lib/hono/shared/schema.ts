import { z } from "zod";

export const IdSchema = z.string();
export const IdParamSchema = z.object({ id: IdSchema });
export const IdsQuerySchema = z.object({ ids: z.array(IdSchema) });
export type IdsQuerySchema = z.infer<typeof IdsQuerySchema>;

export const PaginationSchema = z.object({
  limit: z.coerce.number().optional(),
  offset: z.coerce.number().optional(),
});

export const SearchKeywordSchema = z.object({
  keyword: z.string().optional(),
  keywordName: z.string().optional(),
});

export const PaginationSearchSchema = PaginationSchema.extend(SearchKeywordSchema.shape);

export const getListResponseSchema = <T>(schema: z.ZodSchema<T>) =>
  z.object({
    data: z.array(schema),
    totalCounts: z.number(),
  });

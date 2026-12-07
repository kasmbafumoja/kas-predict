import { z } from "zod";
export const predictInput=z.object({fixtureId:z.string().min(1).optional(),match:z.string().min(5).max(180).optional()}).refine(v=>v.fixtureId||v.match,{message:"fixtureId ou match requis"});
export const dateInput=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional();

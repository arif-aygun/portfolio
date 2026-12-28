import { z } from 'zod';

export const text = (max: number) => z.string().trim().min(1).max(max);
export const localized = (max: number) => z.strictObject({ tr: text(max), en: text(max) });

import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const posts = defineCollection({
    loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
    schema: z.object({
        title: z.string().min(1),
        date: z.coerce.date(),
        description: z.string().min(1),
        tags: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
        slug: z.string().optional()
    })
});

export const collections = { posts };

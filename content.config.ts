import { defineContentConfig, defineCollection, z } from "@nuxt/content";

export default defineContentConfig({
  collections: {
    content: defineCollection({
      type: "page",
      source: "**/*.md",
      schema: z.object({
        date: z.string().optional(),
        tags: z.array(z.string()).optional(),
        // Cover under the title, and the image of the link previews (1200 × 630)
        image: z.string().optional(),
        imageAlt: z.string().optional(),
        // Original file content, used by the "Copy Markdown" button
        rawbody: z.string(),
      }),
    }),
  },
});

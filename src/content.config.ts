import { defineCollection, reference } from 'astro:content'
import { file, glob } from 'astro/loaders'
import { z } from 'astro/zod'

const modalities = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/modalities' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      order: z.number(),
      description: z.string(),
      image: image(),
      /** Ponto horizontal da foto que fica visível com o painel fechado. */
      focus: z.string().default('50%')
    })
})

const professors = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/professors' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      order: z.number(),
      role: z.string(),
      instagram: z.string(),
      image: image(),
      imageAlt: z.string(),
      /** Com fundo: a foto é um recorte e o card vira o destaque da seção. */
      backdrop: image().optional()
    })
})

const plans = defineCollection({
  loader: file('src/content/plans.yaml'),
  schema: z.object({
    name: z.string(),
    order: z.number(),
    price: z.number(),
    features: z.array(z.string()),
    action: z.string(),
    featured: z.boolean().default(false)
  })
})

const schedule = defineCollection({
  loader: file('src/content/schedule.yaml'),
  schema: z.object({
    name: z.string(),
    weekday: z.number().min(0).max(6),
    note: z.string().optional(),
    classes: z
      .array(
        z.object({
          time: z.string().regex(/^\d{2}:\d{2}$/),
          modalities: z.array(reference('modalities')).min(1)
        })
      )
      .default([])
  })
})

const thoughts = defineCollection({
  loader: file('src/content/thoughts.yaml'),
  schema: z.object({
    order: z.number(),
    text: z.string(),
    theme: z.enum(['Processo', 'Mente', 'Caráter', 'Fé']),
    color: z.string().default('#fff'),
    postId: z.string(),
    short: z.boolean().default(false)
  })
})

export const collections = { modalities, professors, plans, schedule, thoughts }

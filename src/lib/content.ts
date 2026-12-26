import { getCollection, getEntry } from 'astro:content'
import type { ScheduleDay } from './schedule'
import type { Thought } from './thoughts'

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order

export const getModalities = async () => (await getCollection('modalities')).sort(byOrder)
export const getProfessors = async () => (await getCollection('professors')).sort(byOrder)
export const getPlans = async () => (await getCollection('plans')).sort(byOrder)

export const getSchedule = async (): Promise<ScheduleDay[]> => {
  const days = (await getCollection('schedule')).sort((a, b) => a.data.weekday - b.data.weekday)

  return Promise.all(
    days.map(async ({ id, data }) => ({
      id,
      name: data.name,
      weekday: data.weekday,
      note: data.note,
      classes: await Promise.all(
        data.classes.map(async ({ time, modalities }) => ({
          time,
          modalities: await Promise.all(
            modalities.map(async (ref) => {
              const modality = await getEntry(ref)
              if (!modality) throw new Error(`Modalidade "${ref.id}" não existe (dia: ${id})`)
              return { id: modality.id, name: modality.data.name }
            })
          )
        }))
      )
    }))
  )
}

export const getThoughts = async (): Promise<Thought[]> =>
  (await getCollection('thoughts')).sort(byOrder).map(({ id, data }) => ({
    id,
    text: data.text.trim(),
    theme: data.theme,
    color: data.color,
    postId: data.postId,
    short: data.short
  }))

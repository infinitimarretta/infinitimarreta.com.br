export interface ModalityRef {
  id: string
  name: string
}

export interface ScheduleClass {
  time: string
  modalities: ModalityRef[]
}

export interface ScheduleDay {
  id: string
  name: string
  /** 0 = domingo, como em Date.getDay() */
  weekday: number
  note?: string
  classes: ScheduleClass[]
}

const joinList = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items.at(-1)}` : (items[0] ?? '')

export const teaches = (item: ScheduleClass, modalityId: string) =>
  item.modalities.some(({ id }) => id === modalityId)

export const findClass = (day: ScheduleDay, modalityId: string) =>
  day.classes.find((item) => teaches(item, modalityId))

export const daysWith = (days: ScheduleDay[], modalityId: string) =>
  days.filter((day) => findClass(day, modalityId))

/** Modalidades que aparecem na grade, na ordem em que surgem. */
export const scheduledModalities = (days: ScheduleDay[]): ModalityRef[] => {
  const found = new Map<string, ModalityRef>()
  for (const day of days)
    for (const item of day.classes)
      for (const modality of item.modalities) found.set(modality.id, modality)
  return [...found.values()]
}

/** "Segunda, terça e quinta às 18:30". Agrupa os dias por horário. */
export const summarize = (days: ScheduleDay[], modalityId: string) => {
  const byTime = new Map<string, string[]>()
  for (const day of daysWith(days, modalityId)) {
    const time = findClass(day, modalityId)!.time
    byTime.set(time, [...(byTime.get(time) ?? []), day.name.toLowerCase()])
  }
  const text = joinList([...byTime].map(([time, names]) => `${joinList(names)} às ${time}`))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

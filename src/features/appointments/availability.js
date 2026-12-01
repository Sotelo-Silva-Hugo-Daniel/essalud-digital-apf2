const limaClock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Lima',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

export function limaNow(now = new Date()) {
  const parts = Object.fromEntries(limaClock.formatToParts(now).map(({ type, value }) => [type, value]))
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}:${parts.second}`,
  }
}

export function isFutureLimaSlot(slot, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(slot?.appointment_date || '')) return false
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?/.exec(slot?.appointment_time || '')
  if (!match) return false
  const slotTime = `${match[1]}:${match[2]}:${match[3] || '00'}`
  const current = limaNow(now)
  return slot.appointment_date > current.date ||
    (slot.appointment_date === current.date && slotTime > current.time)
}

export function availableFutureSlots(slots, currentSlotId, now = new Date()) {
  return (slots || []).filter(slot => slot.id !== currentSlotId && isFutureLimaSlot(slot, now))
}

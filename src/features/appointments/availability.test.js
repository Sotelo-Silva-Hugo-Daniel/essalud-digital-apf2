import assert from 'node:assert/strict'
import test from 'node:test'
import { availableFutureSlots, isFutureLimaSlot, limaNow } from './availability.js'

test('usa la fecha y la hora de Lima aunque el dispositivo esté en otra zona', () => {
  const now = new Date('2026-12-01T15:30:00Z')
  assert.deepEqual(limaNow(now), { date: '2026-12-01', time: '10:30:00' })
  assert.equal(isFutureLimaSlot({ appointment_date: '2026-12-01', appointment_time: '09:00:00' }, now), false)
  assert.equal(isFutureLimaSlot({ appointment_date: '2026-12-01', appointment_time: '10:30:00' }, now), false)
  assert.equal(isFutureLimaSlot({ appointment_date: '2026-12-01', appointment_time: '11:00:00' }, now), true)
})

test('quita el horario actual y horarios vencidos, conserva los futuros liberados', () => {
  const now = new Date('2026-12-01T15:30:00Z')
  const slots = [
    { id: 'current', appointment_date: '2026-12-02', appointment_time: '09:00:00' },
    { id: 'past', appointment_date: '2026-12-01', appointment_time: '09:00:00' },
    { id: 'released', appointment_date: '2026-12-01', appointment_time: '11:00:00' },
    { id: 'tomorrow', appointment_date: '2026-12-02', appointment_time: '10:00:00' },
  ]
  assert.deepEqual(availableFutureSlots(slots, 'current', now).map(slot => slot.id), ['released', 'tomorrow'])
})

test('el cambio de día se decide con la hora de Lima', () => {
  assert.deepEqual(limaNow(new Date('2026-12-01T04:59:59Z')), { date: '2026-11-30', time: '23:59:59' })
  assert.deepEqual(limaNow(new Date('2026-12-01T05:00:00Z')), { date: '2026-12-01', time: '00:00:00' })
})

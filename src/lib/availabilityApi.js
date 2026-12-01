import { availableFutureSlots, limaNow } from '../features/appointments/availability'
import { supabase } from './supabase'

export async function loadAvailableSlots(doctorId, currentSlotId = null) {
  const { error: setupError } = await supabase.rpc('ensure_demo_availability', { p_doctor_id: doctorId })
  const now = new Date()
  const { data, error } = await supabase.from('availability_slots')
    .select('id,appointment_date,appointment_time')
    .eq('doctor_id', doctorId)
    .eq('is_available', true)
    .gte('appointment_date', limaNow(now).date)
    .order('appointment_date')
    .order('appointment_time')

  return { slots: availableFutureSlots(data, currentSlotId, now), error, setupError }
}

-- Prototipo académico: crea una agenda ficticia móvil para los próximos 28 días.
-- Ejecutar una vez en Supabase SQL Editor. Las llamadas posteriores son idempotentes.
-- No modifica citas, cupos ocupados ni horarios ya creados.
create or replace function public.ensure_demo_availability(p_doctor_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  today_lima date := (now() at time zone 'America/Lima')::date;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (select 1 from public.doctors where id = p_doctor_id and is_active = true) then
    raise exception 'Active doctor not found';
  end if;

  -- Reconciliar cupos antiguos cuyo indicador quedó libre pese a tener una cita activa.
  update public.availability_slots as slot
  set is_available = false
  where slot.doctor_id = p_doctor_id
    and slot.is_available = true
    and exists (
      select 1 from public.appointments as appointment
      where appointment.slot_id = slot.id and appointment.status = 'confirmed'
    );

  insert into public.availability_slots (doctor_id, appointment_date, appointment_time)
  select p_doctor_id, days.day::date, hours.appointment_time
  from generate_series(today_lima::timestamp, (today_lima + 28)::timestamp, interval '1 day') as days(day)
  cross join (values
    (time '09:00'), (time '09:30'), (time '10:00'),
    (time '10:30'), (time '11:00'), (time '11:30')
  ) as hours(appointment_time)
  where extract(isodow from days.day) between 1 and 5
    and (days.day::date + hours.appointment_time) > (now() at time zone 'America/Lima')
  on conflict (doctor_id, appointment_date, appointment_time) do nothing;
end;
$$;

revoke all on function public.ensure_demo_availability(uuid) from public, anon;
grant execute on function public.ensure_demo_availability(uuid) to authenticated;

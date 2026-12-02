// Responsabilidad: caso de uso de disponibilidad de horas (capa DOMAIN de
// appointments). Define el contrato AvailabilityRepository (implementado en
// la capa data) y expone las horas disponibles sin conocer Axios.
//
// El dueño recién tiene una query completa cuando eligió mascota, especialidad,
// veterinario y fecha (FR-3 / UC-03); hasta entonces no hay nada que consultar.

import { useMemo } from 'react';

import { useFetch } from '../../../shared/hooks/useFetch';
import type { AvailabilityQuery } from '../data/availabilityRepository';

// Bloque reservable. `hour` (HH:mm, hora de la clínica) es lo que ve el dueño;
// `startTime` (ISO con offset) es lo que se envía al reservar.
export interface AvailabilitySlot {
  hour: string;
  startTime: string;
}

export interface AvailabilityRepository {
  getAvailability: (query: AvailabilityQuery) => Promise<AvailabilitySlot[]>;
}

function isCompleteQuery(query: Partial<AvailabilityQuery>): query is AvailabilityQuery {
  return Boolean(query.petId && query.specialty && query.veterinarian && query.date);
}

export function useAvailability(
  availabilityRepository: AvailabilityRepository,
  query: Partial<AvailabilityQuery>,
) {
  const isQueryComplete = isCompleteQuery(query);

  const { data, isLoading, error, refetch } = useFetch<AvailabilitySlot[]>(
    () => (isQueryComplete ? availabilityRepository.getAvailability(query) : Promise.resolve([])),
    [isQueryComplete, query.petId, query.specialty, query.veterinarian, query.date],
  );

  const slots = useMemo(() => data ?? [], [data]);
  const availableHours = useMemo(() => slots.map((slot) => slot.hour), [slots]);

  return { slots, availableHours, isLoading: isQueryComplete && isLoading, error, refetch };
}

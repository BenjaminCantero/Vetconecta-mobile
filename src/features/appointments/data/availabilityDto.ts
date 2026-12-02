// Responsabilidad: tipos response de la API de disponibilidad (capa DATA).
// GET /v1/scheduling/availability?specialtyId=&vetId=&from=&to= → lista de bloques
// con hora local de la clínica y su offset ("2026-12-10T09:00:00-03:00").

export interface AvailabilitySlotDto {
  startTime: string;
  endTime: string;
}

// Responsabilidad: color de una mascota según su lugar en la lista del dueño
// (capa SHARED). Fuera de la app autenticada cae al color por nombre.

import { useOptionalActivePet } from '../context/ActivePetContext';
import { petColor, type PetColor } from '../utils/petColor';

export function usePetColor(pet: { id?: string; name: string }): PetColor {
  const position = useOptionalActivePet()?.pets.findIndex((item) => item.id === pet.id);

  return petColor(pet.name, pet.id ? position : undefined);
}

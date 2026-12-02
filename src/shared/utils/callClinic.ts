// Responsabilidad: abrir el marcador con el teléfono de la clínica (capa SHARED).
// El número oficial se pide al momento: siempre el vigente y, si la API no
// responde, el repositorio cae al número configurado en ENV.

import { Alert, Linking } from 'react-native';

import { catalogRepository } from '../../core/catalog/catalogRepository';

export async function callClinic(): Promise<void> {
  const phone = await catalogRepository.getEmergencyPhone();

  try {
    await Linking.openURL(`tel:${phone}`);
  } catch {
    Alert.alert('No se pudo llamar', `Marca directamente el ${phone}.`);
  }
}

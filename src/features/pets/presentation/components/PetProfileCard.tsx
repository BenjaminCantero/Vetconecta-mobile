// Responsabilidad: ficha de la mascota activa en Mis mascotas
// (capa PRESENTATION de pets).
// Foto, identidad y datos destacados.
// Tocar la identidad abre el detalle.

import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Chip } from '../../../../shared/components/Chip';
import { PetAvatar } from '../../../../shared/components/PetAvatar';
import { PetStatTiles, type PetStatTile } from '../../../../shared/components/PetStatTiles';
import { colors } from '../../../../core/theme/colors';
import { cardSurface } from '../../../../core/theme/surfaces';
import { fonts } from '../../../../core/theme/typography';
import {
  formatDecimalAge,
  formatSexAndSterilization,
  formatShortDate,
  formatWeight,
} from '../../domain/formatPetProfile';
import type { Pet } from '../../domain/Pet';

const SPECIES_LABEL: Record<Pet['species'], string> = {
  perro: 'Canino',
  gato: 'Felino',
  otro: 'Otra especie',
};

interface PetProfileCardProps {
  pet: Pet;
  onPress?: () => void;
}

export function PetProfileCard({ pet, onPress }: PetProfileCardProps) {
  const { width, fontScale } = useWindowDimensions();

  const useVerticalLayout = fontScale >= 1.3 || width < 340;

  const stats: PetStatTile[] = [
    {
      icon: 'cake-variant-outline',
      label: 'Edad',
      value: formatDecimalAge(pet.birthDate),
    },
    {
      icon: 'scale-bathroom',
      label: 'Peso',
      value: formatWeight(pet.weightKg),
    },
    {
      icon: 'calendar-heart',
      label: 'Próx. control',
      value: formatShortDate(pet.nextControlDate),
    },
  ];

  const identityLabel = [
    pet.name,
    SPECIES_LABEL[pet.species],
    pet.breed,
    formatSexAndSterilization(pet),
    pet.microchip ? `Microchip: ${pet.microchip}` : '',
  ]
    .filter(Boolean)
    .join('. ');

  const identity = (
    <>
      <PetAvatar
        id={pet.id}
        name={pet.name}
        photoUrl={pet.photoUrl}
        species={pet.species}
        size={104}
      />

      <View style={[styles.identity, useVerticalLayout && styles.identityVertical]}>
        <Text style={styles.name}>{pet.name}</Text>

        <View style={styles.tags}>
          <Chip label={SPECIES_LABEL[pet.species]} variant="soft" />

          <Text style={styles.breed}>{pet.breed}</Text>
        </View>

        <Text style={styles.detail}>{formatSexAndSterilization(pet)}</Text>

        {pet.microchip && (
          <View style={styles.microchip}>
            <Ionicons name="barcode-outline" size={14} color={colors.appMuted} />

            <Text style={[styles.detail, styles.microchipText]}>{pet.microchip}</Text>
          </View>
        )}
      </View>

      {onPress && <Ionicons name="chevron-forward" size={20} color={colors.appMuted} />}
    </>
  );

  return (
    <View style={styles.container}>
      {onPress ? (
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={identityLabel}
          accessibilityHint={`Abre la ficha de ${pet.name}`}
          android_ripple={{
            color: colors.tintPurple,
          }}
          style={[styles.header, useVerticalLayout && styles.headerVertical]}
        >
          {identity}
        </Pressable>
      ) : (
        <View style={[styles.header, useVerticalLayout && styles.headerVertical]}>{identity}</View>
      )}

      <PetStatTiles pet={pet} items={stats} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...cardSurface,
    padding: 18,
    gap: 18,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 48,
  },

  headerVertical: {
    flexDirection: 'column',
    alignItems: 'center',
  },

  identity: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },

  identityVertical: {
    flex: 0,
    width: '100%',
  },

  name: {
    fontFamily: fonts.extrabold,
    fontSize: 26,
    color: colors.appTitle,
  },

  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },

  breed: {
    flexShrink: 1,
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.appTitle,
  },

  detail: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.appMuted,
  },

  microchip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  microchipText: {
    flexShrink: 1,
  },
});

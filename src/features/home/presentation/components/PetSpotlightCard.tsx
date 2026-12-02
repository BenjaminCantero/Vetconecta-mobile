// Responsabilidad: ficha de la mascota activa en el inicio (capa PRESENTATION
// de home). Usa los datos que ya trae usePets: edad, peso y próximo control.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { formatCompactAge, formatShortDate, formatWeight } from '../../../pets';
import type { Pet } from '../../../pets';

import { PetAvatar } from '../../../../shared/components/PetAvatar';
import { PetStatTiles, type PetStatTile } from '../../../../shared/components/PetStatTiles';
import { usePetColor } from '../../../../shared/hooks/usePetColor';
import { colors } from '../../../../core/theme/colors';
import { cardSurface } from '../../../../core/theme/surfaces';
import { fonts } from '../../../../core/theme/typography';

interface PetSpotlightCardProps {
  pet: Pet;
  onPress: () => void;
}

export function PetSpotlightCard({ pet, onPress }: PetSpotlightCardProps) {
  const palette = usePetColor(pet);

  const stats: PetStatTile[] = [
    { icon: 'cake-variant-outline', label: 'Edad', value: formatCompactAge(pet.birthDate) },
    { icon: 'scale-bathroom', label: 'Peso', value: formatWeight(pet.weightKg) },
    {
      icon: 'calendar-heart',
      label: 'Próx. control',
      value: formatShortDate(pet.nextControlDate),
    },
  ];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ficha de ${pet.name}`}
      accessibilityHint="Abre el carnet digital"
      android_ripple={{ color: palette.tint }}
      style={styles.card}
    >
      <View style={[styles.band, { backgroundColor: palette.tint }]} />

      <View style={styles.header}>
        <PetAvatar
          id={pet.id}
          name={pet.name}
          photoUrl={pet.photoUrl}
          species={pet.species}
          size={64}
          style={styles.avatar}
        />

        <View style={styles.identity}>
          <Text style={styles.name} numberOfLines={1}>
            {pet.name}
          </Text>
          <Text style={styles.breed} numberOfLines={1}>
            {pet.breed}
          </Text>
        </View>

        <View style={[styles.link, { backgroundColor: palette.tint }]}>
          <Ionicons name="chevron-forward" size={18} color={palette.main} />
        </View>
      </View>

      <PetStatTiles pet={pet} items={stats} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 16,
    gap: 16,
    overflow: 'hidden',
    ...cardSurface,
  },

  // Franja de color de la mascota detrás del avatar.
  band: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 48,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  avatar: {
    borderWidth: 3,
    borderColor: colors.appSurface,
  },

  identity: {
    flex: 1,
    minWidth: 0,
    paddingTop: 18,
  },

  name: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    color: colors.appTitle,
  },

  breed: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.appMuted,
  },

  link: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
});

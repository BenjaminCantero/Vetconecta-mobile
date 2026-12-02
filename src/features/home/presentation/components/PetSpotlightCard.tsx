// Responsabilidad: ficha de la mascota activa en el inicio (capa PRESENTATION
// de home). Usa los datos que ya trae usePets: edad, peso y próximo control.

import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { formatCompactAge, formatShortDate, formatWeight } from '../../../pets';
import type { Pet } from '../../../pets';

import { PetAvatar } from '../../../../shared/components/PetAvatar';
import { usePetColor } from '../../../../shared/hooks/usePetColor';
import { colors } from '../../../../core/theme/colors';
import { fonts } from '../../../../core/theme/typography';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface PetSpotlightCardProps {
  pet: Pet;
  onPress: () => void;
}

export function PetSpotlightCard({ pet, onPress }: PetSpotlightCardProps) {
  const { fontScale } = useWindowDimensions();
  const palette = usePetColor(pet);
  const stacked = fontScale >= 1.3;

  const stats: { icon: IconName; label: string; value: string }[] = [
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

      <View style={[styles.stats, stacked && styles.statsStacked]}>
        {stats.map((stat) => (
          <View
            key={stat.label}
            accessible
            accessibilityLabel={`${stat.label}: ${stat.value}`}
            style={[styles.stat, { backgroundColor: palette.tint }]}
          >
            <MaterialCommunityIcons name={stat.icon} size={20} color={palette.main} />
            <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
              {stat.value}
            </Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 16,
    gap: 16,
    backgroundColor: colors.appSurface,
    overflow: 'hidden',
    shadowColor: colors.gradientEnd,
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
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

  stats: {
    flexDirection: 'row',
    gap: 10,
  },

  statsStacked: {
    flexDirection: 'column',
  },

  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 16,
  },

  statValue: {
    marginTop: 2,
    fontFamily: fonts.extrabold,
    fontSize: 15,
    color: colors.appTitle,
  },

  statLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.appMuted,
  },
});

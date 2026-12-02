// Responsabilidad: selector horizontal de mascotas (capa PRESENTATION de pets).
//
// Permite cambiar la mascota activa: la seleccionada se agranda y lleva un aro.
// La opción "Agregar" solo se muestra cuando la pantalla proporciona una
// acción onAdd. Va sobre el degradé de BrandHeader: textos y aro en blanco.

import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { PetAvatar } from '../../../../shared/components/PetAvatar';
import { colors } from '../../../../core/theme/colors';
import { fonts } from '../../../../core/theme/typography';
import type { Pet } from '../../domain/Pet';

interface PetSelectorProps {
  pets: Pet[];
  selectedPetId: string | null;
  onSelect: (petId: string) => void;
  onAdd?: () => void;
}

export function PetSelector({ pets, selectedPetId, onSelect, onAdd }: PetSelectorProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.list}>
      {pets.map((pet) => {
        const selected = pet.id === selectedPetId;

        return (
          <Pressable
            key={pet.id}
            onPress={() => onSelect(pet.id)}
            accessibilityRole="button"
            accessibilityLabel={`Seleccionar a ${pet.name}`}
            accessibilityHint="Cambia la mascota activa"
            accessibilityState={{ selected }}
            android_ripple={{
              color: 'rgba(255,255,255,0.3)',
              borderless: true,
            }}
            style={styles.item}
          >
            <PetAvatar
              id={pet.id}
              name={pet.name}
              photoUrl={pet.photoUrl}
              species={pet.species}
              size={selected ? SELECTED_SIZE : AVATAR_SIZE}
              style={selected ? styles.ring : undefined}
            />

            <Text allowFontScaling style={[styles.name, selected && styles.nameSelected]}>
              {pet.name}
            </Text>
          </Pressable>
        );
      })}

      {onAdd && (
        <Pressable
          onPress={onAdd}
          accessibilityRole="button"
          accessibilityLabel="Agregar mascota"
          android_ripple={{
            color: 'rgba(255,255,255,0.3)',
            borderless: true,
          }}
          style={styles.item}
        >
          <View style={styles.addCircle}>
            <Ionicons name="add" size={30} color={colors.textLight} />
          </View>

          <Text allowFontScaling style={styles.name}>
            Agregar
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const AVATAR_SIZE = 76;
const SELECTED_SIZE = 94;

const styles = StyleSheet.create({
  list: {
    gap: 18,
    paddingVertical: 8,
    paddingRight: 8,
    alignItems: 'center',
  },

  item: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minWidth: AVATAR_SIZE,
    minHeight: 48,
    maxWidth: 160,
    paddingVertical: 4,
  },

  ring: {
    borderWidth: 4,
    borderColor: colors.appSurface,
  },

  addCircle: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.6)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  name: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },

  nameSelected: {
    fontFamily: fonts.bold,
    color: colors.textLight,
  },
});

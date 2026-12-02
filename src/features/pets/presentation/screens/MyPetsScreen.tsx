// Responsabilidad: pantalla "Mis mascotas" (capa PRESENTATION de pets).
//
// Llama al caso de uso usePets del dominio y, para los conteos del carnet,
// al repositorio a través de useFetch.
//
// La mascota seleccionada se comparte mediante ActivePetContext.

import { Alert, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionCard } from '../../../../shared/components/ActionCard';
import { BrandHeader, ScreenSheet } from '../../../../shared/components/BrandHeader';
import { OfflineBanner } from '../../../../shared/components/OfflineBanner';
import { QueryState } from '../../../../shared/components/QueryState';
import { ScreenHeader } from '../../../../shared/components/ScreenHeader';
import { useActivePet } from '../../../../shared/context/ActivePetContext';
import { useFetch } from '../../../../shared/hooks/useFetch';

import { colors } from '../../../../core/theme/colors';
import type { RootStackParamList } from '../../../../core/navigation/RootNavigator';
import type { TabParamList } from '../../../../core/navigation/TabNavigator';

import { petsRepository } from '../../data/petsRepository';
import { summarizeHealthCard } from '../../domain/summarizeHealthCard';
import { usePets } from '../../domain/usePets';

import { PetSelector } from '../components/PetSelector';
import { PetProfileCard } from '../components/PetProfileCard';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'MisMascotas'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function MyPetsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();

  const useSingleColumn = fontScale >= 1.3 || width < 340;

  // MASCOTAS

  const { pets, fromCache, updatedAt, isLoading, error, refetch } = usePets(petsRepository);

  // MASCOTA ACTIVA

  const { activePetId, setActivePetId } = useActivePet();

  const selectedPet = pets.find((pet) => pet.id === activePetId) ?? pets[0];

  // CARNET / EVENTOS DE LA MASCOTA SELECCIONADA

  const {
    data: events,
    isLoading: eventsLoading,
    error: eventsError,
    refetch: refetchEvents,
  } = useFetch(
    () => (selectedPet ? petsRepository.getHealthCard(selectedPet.id) : Promise.resolve([])),
    [selectedPet?.id],
  );

  const summary = summarizeHealthCard(events ?? []);

  // NAVEGACIÓN

  const openHealthCard = () => {
    if (selectedPet) {
      navigation.navigate('HealthCard', {
        petId: selectedPet.id,
      });
    }
  };

  // La API solo expone lectura.
  // Registrar mascotas queda para otro sprint.

  const handleAddPet = () => {
    Alert.alert('Próximamente', 'Pronto podrás registrar una nueva mascota desde la app.');
  };

  return (
    <View style={styles.screen}>
      <BrandHeader>
        <ScreenHeader
          title="Mis mascotas"
          subtitle={
            pets.length > 0
              ? `${pets.length} ${pets.length === 1 ? 'mascota' : 'mascotas'} en tu familia`
              : undefined
          }
          hasUnread
          onBellPress={() => navigation.navigate('Notificaciones')}
        />

        {pets.length > 0 && (
          <PetSelector
            pets={pets}
            selectedPetId={selectedPet?.id ?? null}
            onSelect={setActivePetId}
            onAdd={handleAddPet}
          />
        )}
      </BrandHeader>

      <ScreenSheet>
        <QueryState
          isLoading={isLoading}
          error={error}
          isEmpty={pets.length === 0}
          emptyIllustration="noPets"
          emptyMessage="Todavía no tienes mascotas registradas."
          emptySuggestion="Contacta a tu clínica veterinaria para consultar el registro de tus mascotas."
          emptyActionLabel="Actualizar mascotas"
          onEmptyAction={refetch}
          onRetry={refetch}
        >
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator
          >
            <View style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]}>
              {fromCache && <OfflineBanner updatedAt={updatedAt} />}

              {selectedPet && (
                <>
                  <PetProfileCard
                    pet={selectedPet}
                    onPress={() =>
                      navigation.navigate('PetDetail', {
                        petId: selectedPet.id,
                      })
                    }
                  />

                  <View style={styles.grid}>
                    <View style={styles.eventsState}>
                      <QueryState
                        isLoading={eventsLoading}
                        error={eventsError}
                        onRetry={refetchEvents}
                      >
                        <View style={[styles.row, useSingleColumn && styles.column]}>
                          <ActionCard
                            title="Consultas"
                            value={String(summary.visits)}
                            subtitle={
                              summary.visits === 1 ? 'atención previa' : 'atenciones previas'
                            }
                            actionLabel="Abre el historial clínico"
                            color={colors.cardSky}
                            icon="medkit-outline"
                            onPress={openHealthCard}
                            tone="soft"
                          />

                          <ActionCard
                            title="Vacunas"
                            value={String(summary.vaccines)}
                            subtitle={summary.vaccines === 1 ? 'registrada' : 'registradas'}
                            actionLabel="Abre el carnet de vacunas"
                            color={colors.cardViolet}
                            icon="shield-checkmark-outline"
                            onPress={openHealthCard}
                            tone="soft"
                          />
                        </View>
                      </QueryState>
                    </View>

                    <View style={[styles.row, useSingleColumn && styles.column]}>
                      <ActionCard
                        title="Medicamentos"
                        subtitle="Pauta y dosis del día"
                        actionLabel="Abre la pauta en el inicio"
                        color={colors.cardLeaf}
                        icon="medical-outline"
                        onPress={() => navigation.navigate('Inicio')}
                        tone="soft"
                      />

                      <ActionCard
                        title="Citas"
                        subtitle="Horas agendadas"
                        actionLabel="Abre tus citas"
                        color={colors.cardCoral}
                        icon="calendar-outline"
                        onPress={() => navigation.navigate('Citas')}
                        tone="soft"
                      />
                    </View>
                  </View>
                </>
              )}
            </View>
          </ScrollView>
        </QueryState>
      </ScreenSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },

  container: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
  },

  sheet: {
    flexGrow: 1,
    gap: 20,
    paddingHorizontal: 20,
  },

  grid: {
    gap: 10,
  },

  eventsState: {
    minHeight: 128,
  },

  row: {
    flexDirection: 'row',
    gap: 10,
  },

  column: {
    flexDirection: 'column',
  },
});

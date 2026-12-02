// Responsabilidad: manejo unificado de los estados de una lectura GET.
// Centraliza los estados de carga, error y vacío. Sin conexión muestra
// OfflineScreen; con otro error o sin datos, un EmptyState ilustrado.

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '../../core/theme/colors';
import { isNetworkError } from '../utils/isNetworkError';
import { EmptyState } from './EmptyState';
import type { IllustrationKind } from './Illustration';
import { Loader } from './Loader';
import { OfflineScreen } from './OfflineScreen';

interface QueryStateProps {
  isLoading: boolean;
  error: Error | null;
  isEmpty?: boolean;
  emptyMessage?: string;
  emptySuggestion?: string;
  emptyIllustration?: IllustrationKind;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  onRetry?: () => void;
  children: ReactNode;
}

export function QueryState({
  isLoading,
  error,
  isEmpty = false,
  emptyMessage = 'No hay información disponible.',
  emptySuggestion,
  emptyIllustration = 'noRecords',
  emptyActionLabel,
  onEmptyAction,
  onRetry,
  children,
}: QueryStateProps) {
  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return (
      <View style={styles.center}>
        {isNetworkError(error) ? (
          <OfflineScreen onRetry={onRetry} />
        ) : (
          <EmptyState
            illustration="error"
            title="Algo no salió bien"
            message={error.message || 'No pudimos cargar la información. Inténtalo nuevamente.'}
            actionLabel={onRetry ? 'Reintentar' : undefined}
            onAction={onRetry}
            isAlert
          />
        )}
      </View>
    );
  }

  if (isEmpty) {
    return (
      <View style={styles.center}>
        <EmptyState
          illustration={emptyIllustration}
          title={emptyMessage}
          message={emptySuggestion}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: colors.appBackground,
  },
});

// Responsabilidad: pantalla para crear la contraseña con el código del correo.
// Capa PRESENTATION de auth.
//
// Se abre desde el enlace del correo (core/navigation/linking.ts), que trae el
// correo del dueño. El dueño escribe el código de 6 dígitos y elige su
// contraseña. Al terminar vuelve al login de siempre con el correo ya escrito.

import { useState } from 'react';

import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../../core/navigation/RootNavigator';
import { colors } from '../../../../core/theme/colors';
import { fonts } from '../../../../core/theme/typography';
import {
  hasValidPasswordFormat,
  isValidEmail,
  isValidSetupCode,
} from '../../../../shared/utils/validators';

import { ExpiredSetupCodeError, InvalidSetupCodeError } from '../../domain/authErrors';
import { useAuthSession } from '../context/AuthContext';
import { AuthButton, AuthHeader, AuthInput, InfoNotice } from '../components';

type Props = NativeStackScreenProps<RootStackParamList, 'CreatePassword'>;

interface FieldErrors {
  email?: string;
  code?: string;
  password?: string;
  confirmation?: string;
}

function validate(
  email: string,
  code: string,
  password: string,
  confirmation: string,
): FieldErrors {
  const errors: FieldErrors = {};

  if (!email.trim()) errors.email = 'Ingresa tu correo electrónico.';
  else if (!isValidEmail(email.trim())) errors.email = 'Revisa el formato del correo.';

  if (!code.trim()) errors.code = 'Ingresa el código que recibiste por correo.';
  else if (!isValidSetupCode(code)) errors.code = 'El código tiene 6 dígitos.';

  if (!password) errors.password = 'Ingresa tu nueva contraseña.';
  else if (!hasValidPasswordFormat(password)) {
    errors.password = 'Usa al menos 8 caracteres, con letras y números.';
  }

  if (!confirmation) errors.confirmation = 'Repite tu nueva contraseña.';
  else if (confirmation !== password) errors.confirmation = 'Las contraseñas no coinciden.';

  return errors;
}

export default function CreatePasswordScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();

  const { setPassword } = useAuthSession();

  const [email, setEmail] = useState(route.params?.email ?? '');
  const [code, setCode] = useState('');
  const [password, setPasswordValue] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const clearError = (field: keyof FieldErrors) => {
    setRequestError(null);
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSave = async () => {
    const nextErrors = validate(email, code, password, confirmation);

    setErrors(nextErrors);
    setRequestError(null);

    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSaving(true);

    try {
      await setPassword({ email: email.trim(), code: code.trim(), password });

      // Se reutiliza el login: el dueño entra con el correo y la contraseña nueva.
      // reset evita que "atrás" vuelva a esta pantalla con el código ya usado.
      navigation.reset({
        index: 1,
        routes: [
          { name: 'Welcome' },
          { name: 'Login', params: { email: email.trim(), passwordCreated: true } },
        ],
      });
    } catch (error) {
      if (error instanceof InvalidSetupCodeError || error instanceof ExpiredSetupCodeError) {
        setErrors({ code: error.message });
      } else {
        setRequestError(
          error instanceof Error && error.message
            ? error.message
            : 'No pudimos crear tu contraseña. Inténtalo nuevamente.',
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="none"
        showsVerticalScrollIndicator
        bounces={false}
      >
        <AuthHeader height={190} roundedBottom onBack={() => navigation.navigate('Welcome')} />

        <View style={styles.content}>
          <Text style={styles.title} accessibilityRole="header">
            Crea tu contraseña
          </Text>

          <Text style={styles.description}>
            Escribe el código de 6 dígitos que te enviamos por correo y elige la contraseña con la
            que entrarás a la app.
          </Text>

          <AuthInput
            label="Correo electrónico"
            placeholder="nombre@correo.com"
            icon="mail-outline"
            value={email}
            error={errors.email}
            onChangeText={(value) => {
              setEmail(value);
              clearError('email');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
          />

          <AuthInput
            label="Código del correo"
            placeholder="123456"
            icon="keypad-outline"
            value={code}
            error={errors.code}
            onChangeText={(value) => {
              setCode(value.replace(/\D/g, '').slice(0, 6));
              clearError('code');
            }}
            keyboardType="number-pad"
            maxLength={6}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
          />

          <AuthInput
            label="Nueva contraseña"
            placeholder="Mínimo 8 caracteres"
            icon="lock-closed-outline"
            value={password}
            error={errors.password}
            onChangeText={(value) => {
              setPasswordValue(value);
              clearError('password');
            }}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
          />

          <AuthInput
            label="Repite la contraseña"
            placeholder="Repite tu nueva contraseña"
            icon="lock-closed-outline"
            value={confirmation}
            error={errors.confirmation}
            onChangeText={(value) => {
              setConfirmation(value);
              clearError('confirmation');
            }}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
          />

          {requestError && (
            <View style={styles.errorBox} accessibilityLiveRegion="polite">
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.errorText}>{requestError}</Text>
            </View>
          )}

          <AuthButton
            label="Crear contraseña"
            onPress={handleSave}
            loading={isSaving}
            disabled={isSaving}
          />

          <View style={styles.notice}>
            <InfoNotice message="¿No llegó el correo o el código venció? Pide a tu clínica que te envíe uno nuevo." />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.authBackground,
  },

  scrollView: {
    flex: 1,
  },

  scroll: {
    flexGrow: 1,
  },

  content: {
    paddingTop: 20,
    paddingHorizontal: 26,
  },

  title: {
    fontFamily: fonts.extrabold,
    fontSize: 28,
    color: colors.authTitle,
    textAlign: 'center',
  },

  description: {
    marginTop: 10,
    marginBottom: 28,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.authMuted,
    textAlign: 'center',
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.tintRed,
    marginBottom: 16,
  },

  errorText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: colors.danger,
  },

  notice: {
    marginTop: 20,
  },
});

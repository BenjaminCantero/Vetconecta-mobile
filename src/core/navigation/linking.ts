// Responsabilidad: enlaces profundos (deep links) que abren pantallas de la app.
//
// El correo para crear la contraseña trae un enlace como:
//
//   vetconecta://crear-contrasena?email=dueno%40correo.cl
//
// que abre CreatePassword con el correo ya escrito. El código lo escribe el
// dueño a mano desde el mismo correo.
//
// El prefijo https queda listo para cuando exista la página de redirección o
// los App Links / Universal Links (requiere publicar assetlinks.json y
// apple-app-site-association en ese dominio).

import type { LinkingOptions } from '@react-navigation/native';

import type { RootStackParamList } from './RootNavigator';

export const SET_PASSWORD_PATH = 'crear-contrasena';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['vetconecta://', 'https://app.vetconecta.com'],
  config: {
    // Al volver atrás desde una pantalla abierta por enlace se llega aquí.
    initialRouteName: 'Welcome',
    screens: {
      CreatePassword: {
        path: SET_PASSWORD_PATH,
        parse: {
          email: (value: string) => value.trim(),
        },
      },
    },
  },
};

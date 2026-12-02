import { getStateFromPath } from '@react-navigation/native';

import { linking, SET_PASSWORD_PATH } from '../linking';

describe('deep link para crear contraseña', () => {
  it('abre CreatePassword con el correo del enlace y Welcome debajo', () => {
    const state = getStateFromPath(`${SET_PASSWORD_PATH}?email=dueno%40correo.cl`, linking.config);

    const routes = state?.routes ?? [];
    expect(routes.map((route) => route.name)).toEqual(['Welcome', 'CreatePassword']);
    expect(routes[1]?.params).toEqual({ email: 'dueno@correo.cl' });
  });

  it('funciona sin correo en el enlace', () => {
    const state = getStateFromPath(SET_PASSWORD_PATH, linking.config);

    expect(state?.routes.at(-1)?.name).toBe('CreatePassword');
  });
});

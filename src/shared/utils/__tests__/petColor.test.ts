import { PET_COLORS, petColor } from '../petColor';

describe('petColor', () => {
  it('devuelve siempre el mismo color para el mismo nombre', () => {
    expect(petColor('Luna')).toBe(petColor('Luna'));
    expect(petColor(' luna ')).toBe(petColor('Luna'));
  });

  it('usa un color de la paleta y reparte nombres distintos', () => {
    const names = ['Luna', 'Polo', 'Max', 'Kira', 'Toby', 'Nala', 'Rocky', 'Mía'];
    const used = new Set(names.map((name) => petColor(name)));

    used.forEach((color) => expect(PET_COLORS).toContain(color));
    expect(used.size).toBeGreaterThan(1);
  });

  it('no falla con un nombre vacío', () => {
    expect(PET_COLORS).toContain(petColor(''));
  });
});

describe('petColor con posición', () => {
  it('da colores distintos a las mascotas de la misma casa', () => {
    expect(petColor('Luna', 0)).not.toBe(petColor('Polo', 1));
    expect(petColor('Luna', 0)).toBe(PET_COLORS[0]);
    expect(petColor('Sexta', PET_COLORS.length)).toBe(PET_COLORS[0]);
  });

  it('usa el nombre si la mascota no está en la lista', () => {
    expect(petColor('Luna', -1)).toBe(petColor('Luna'));
  });
});

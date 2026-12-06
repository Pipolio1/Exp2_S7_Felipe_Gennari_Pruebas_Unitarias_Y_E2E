import { fetchDestinos } from '../../services/api';
import { fetchDestinoDetalle } from '../../services/graphql';
import { destinos, detallesPorDestino } from '../data';

// Pruebas de los handlers reales (sin overrides de server.use): verifican
// que el mock responde como lo haría el backend, incluyendo el fallo 500
// aleatorio. Math.random se controla en cada escenario para que las
// pruebas sean deterministas.
describe('handlers de MSW', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('GET /api/destinos devuelve el catálogo completo', async () => {
    const lista = await fetchDestinos();

    expect(lista).toEqual(destinos);
    expect(lista).toHaveLength(6);
  });

  test('GetDestinoDetalle devuelve los vuelos y hoteles del mock', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);

    const detalle = await fetchDestinoDetalle('París');

    expect(detalle.nombre).toBe('París');
    expect(detalle.pais).toBe('Francia');
    expect(detalle.vuelos).toEqual(detallesPorDestino['París'].vuelos);
    expect(detalle.hoteles).toEqual(detallesPorDestino['París'].hoteles);
  });

  test('GetDestinoDetalle con destino inexistente responde con errors', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);

    await expect(fetchDestinoDetalle('Atlantis')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'No existe el destino "Atlantis"',
    });
  });

  test('GetDestinoDetalle simula el fallo 500 aleatorio del servidor', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0);

    await expect(fetchDestinoDetalle('París')).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      message:
        'El servidor tuvo un problema al responder. Inténtalo de nuevo en unos segundos.',
    });
  });
});

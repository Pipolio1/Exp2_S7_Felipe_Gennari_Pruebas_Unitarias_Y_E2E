import { HttpResponse } from 'msw';
import { graphql } from 'msw/graphql';
import { server } from '../../../jest.setup';
import { fetchDestinoDetalle } from '../graphql';

// El handler real tiene un fallo 500 aleatorio (~10%): para que las
// pruebas sean determinísticas se sobrescribe en cada escenario.
const api = graphql.link('*/graphql');

describe('fetchDestinoDetalle (API GraphQL)', () => {
  test('devuelve vuelos y hoteles del destino en una sola consulta', async () => {
    server.use(
      api.query('GetDestinoDetalle', ({ variables }) =>
        HttpResponse.json({
          data: {
            destino: {
              nombre: variables.nombre,
              pais: 'Francia',
              vuelos: [{ id: 'v1', aerolinea: 'Air France' }],
              hoteles: [{ id: 'h1', nombre: 'Ritz París' }],
            },
          },
        })
      )
    );

    const detalle = await fetchDestinoDetalle('París');

    expect(detalle.nombre).toBe('París');
    expect(detalle.vuelos).toHaveLength(1);
    expect(detalle.hoteles).toHaveLength(1);
  });

  test('un destino inexistente se traduce a ApiError 404 desde el campo errors', async () => {
    server.use(
      api.query('GetDestinoDetalle', () =>
        HttpResponse.json({
          data: { destino: null },
          errors: [{ message: 'No existe el destino "Atlantis"' }],
        })
      )
    );

    await expect(fetchDestinoDetalle('Atlantis')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'No existe el destino "Atlantis"',
    });
  });

  test('errores GraphQL con datos parciales conservan el estado HTTP', async () => {
    server.use(
      api.query('GetDestinoDetalle', () =>
        HttpResponse.json({
          data: { destino: { nombre: 'París' } },
          errors: [{ message: 'Fallo parcial del resolver' }],
        })
      )
    );

    await expect(fetchDestinoDetalle('París')).rejects.toMatchObject({
      name: 'ApiError',
      status: 200,
      message: 'Fallo parcial del resolver',
    });
  });

  test('un error HTTP 500 se reporta como problema del servidor', async () => {
    server.use(
      api.query('GetDestinoDetalle', () =>
        HttpResponse.json(
          { errors: [{ message: 'Error interno del servidor' }] },
          { status: 500 }
        )
      )
    );

    await expect(fetchDestinoDetalle('París')).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      message:
        'El servidor tuvo un problema al responder. Inténtalo de nuevo en unos segundos.',
    });
  });

  test('un fallo de red se reporta con estado "network"', async () => {
    server.use(api.query('GetDestinoDetalle', () => HttpResponse.error()));

    await expect(fetchDestinoDetalle('París')).rejects.toMatchObject({
      name: 'ApiError',
      status: 'network',
    });
  });

  test('un cuerpo JSON inválido se reporta como datos inválidos', async () => {
    server.use(
      api.query('GetDestinoDetalle', () => HttpResponse.text('esto-no-es-json'))
    );

    await expect(fetchDestinoDetalle('París')).rejects.toMatchObject({
      name: 'ApiError',
      status: 200,
      message: 'El servidor respondió con datos inválidos. Inténtalo nuevamente.',
    });
  });

  test('una señal ya abortada propaga AbortError sin envolverla en ApiError', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      fetchDestinoDetalle('París', { signal: controller.signal })
    ).rejects.toMatchObject({ name: 'AbortError' });
  });

  test('una cancelación durante la lectura del cuerpo propaga AbortError', async () => {
    const abortError = new DOMException('Cancelada', 'AbortError');
    // La respuesta HTTP es válida, pero su lectura se cancela a mitad de camino.
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.reject(abortError),
    });

    await expect(fetchDestinoDetalle('París')).rejects.toBe(abortError);

    fetchSpy.mockRestore();
  });
});

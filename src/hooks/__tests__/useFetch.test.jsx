import { render, screen, fireEvent } from '@testing-library/react';
import useFetch from '../useFetch';
import { setCached, setPending, invalidate } from '../../services/cache';

// Componente mínimo para montar el hook y observar sus tres estados
// (carga, error y datos) más la acción de reintento.
function Probe({ fetcher, cacheKey }) {
  const { data, loading, error, retry } = useFetch(fetcher, cacheKey);

  if (loading) return <p>Cargando...</p>;
  if (error) {
    return (
      <div>
        <p>Error: {error.message}</p>
        <button type="button" onClick={retry}>
          Reintentar
        </button>
      </div>
    );
  }
  return <p>Datos: {data}</p>;
}

// Fetcher que nunca resuelve: sirve para verificar que el hook
// no dispara consultas cuando los datos ya están disponibles.
const neverResolves = () => new Promise(() => {});

describe('useFetch', () => {
  test('muestra carga y luego los datos cuando la petición responde', async () => {
    const fetcher = jest.fn(() => Promise.resolve('París'));

    render(<Probe fetcher={fetcher} cacheKey="hook-success" />);

    expect(screen.getByText('Cargando...')).toBeInTheDocument();
    expect(await screen.findByText('Datos: París')).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  test('muestra el error y reintenta volviendo a consultar', async () => {
    const fetcher = jest
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce('París');

    render(<Probe fetcher={fetcher} cacheKey="hook-retry" />);

    expect(await screen.findByText('Error: boom')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Datos: París')).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  test('usa la caché existente sin disparar una nueva consulta', () => {
    setCached('hook-cached', 'desde-cache');
    const fetcher = jest.fn(neverResolves);

    render(<Probe fetcher={fetcher} cacheKey="hook-cached" />);

    expect(screen.getByText('Datos: desde-cache')).toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalled();

    invalidate('hook-cached');
  });

  test('comparte una petición ya en curso en lugar de duplicarla', async () => {
    setPending('hook-shared', Promise.resolve('compartido'));
    const fetcher = jest.fn(neverResolves);

    render(<Probe fetcher={fetcher} cacheKey="hook-shared" />);

    expect(await screen.findByText('Datos: compartido')).toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalled();
  });

  test('una petición compartida que falla también muestra el error', async () => {
    // El catch silencioso evita la advertencia de rechazo sin manejar;
    // el hook adjunta su propio .catch y recibe el error igualmente.
    const fallida = Promise.reject(new Error('falla compartida'));
    fallida.catch(() => {});
    setPending('hook-shared-error', fallida);
    const fetcher = jest.fn(neverResolves);

    render(<Probe fetcher={fetcher} cacheKey="hook-shared-error" />);

    expect(await screen.findByText('Error: falla compartida')).toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalled();
  });

  test('ignora el AbortError cuando la petición se cancela al desmontar', async () => {
    // El fetcher falla con AbortError apenas la señal se cancela:
    // reproduce lo que hace fetch cuando el hook aborta al desmontar.
    const fetcher = jest.fn(
      ({ signal }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener('abort', () =>
            reject(new DOMException('Cancelada', 'AbortError'))
          );
        })
    );

    const { unmount } = render(<Probe fetcher={fetcher} cacheKey="hook-abort" />);
    expect(screen.getByText('Cargando...')).toBeInTheDocument();

    unmount();
    // Espera a que el rechazo se procese: no debe registrar el error
    // como resultado ni intentar actualizar el componente desmontado.
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

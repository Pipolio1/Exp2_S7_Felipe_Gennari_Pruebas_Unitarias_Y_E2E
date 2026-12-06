import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { server } from '../../../jest.setup';
import { invalidate } from '../../services/cache';
import HomePage from '../HomePage';

// useFetch comparte la caché en memoria entre tests: se limpia la
// entrada del catálogo al terminar cada test para que cada escenario
// (éxito, error, reintento) dispare su propia consulta.
afterEach(() => {
  invalidate('/api/destinos');
});

function renderHome() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );
}

describe('HomePage', () => {
  test('muestra el estado de carga y luego el catálogo de destinos', async () => {
    renderHome();

    expect(screen.getByRole('status')).toBeInTheDocument();

    expect(
      await screen.findByRole('heading', { name: 'Explora nuestros destinos' })
    ).toBeInTheDocument();

    // Cada destino es un enlace hacia su detalle.
    expect(screen.getByRole('link', { name: /París/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Tokio/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sídney/ })).toBeInTheDocument();
  });

  test('ante un error 500 muestra el mensaje y permite reintentar con éxito', async () => {
    server.use(
      http.get('*/api/destinos', () => new HttpResponse(null, { status: 500 }))
    );

    renderHome();

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(
      'El servidor tuvo un problema al responder. Inténtalo de nuevo en unos segundos.'
    );

    // Se restauran los handlers (servidor "recuperado") y se reintenta.
    server.resetHandlers();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(
      await screen.findByRole('heading', { name: 'Explora nuestros destinos' })
    ).toBeInTheDocument();
  });
});

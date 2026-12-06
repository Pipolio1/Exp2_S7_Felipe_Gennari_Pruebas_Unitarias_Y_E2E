import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HttpResponse } from 'msw';
import { graphql } from 'msw/graphql';
import { server } from '../../../jest.setup';
import { destinos, detallesPorDestino } from '../../mocks/data';
import DestinoPage from '../DestinoPage';

// El handler real falla aleatoriamente (~10%): este override responde
// los mismos datos de forma determinística para las pruebas.
const api = graphql.link('*/graphql');

function useDeterministicDetalle() {
  server.use(
    api.query('GetDestinoDetalle', ({ variables }) => {
      const destino = destinos.find((d) => d.nombre === variables.nombre);
      const detalle = detallesPorDestino[variables.nombre];
      if (!destino || !detalle) {
        return HttpResponse.json({
          data: { destino: null },
          errors: [{ message: `No existe el destino "${variables.nombre}"` }],
        });
      }
      return HttpResponse.json({
        data: {
          destino: {
            nombre: destino.nombre,
            pais: destino.pais,
            vuelos: detalle.vuelos,
            hoteles: detalle.hoteles,
          },
        },
      });
    })
  );
}

function renderDestino(nombre) {
  return render(
    <MemoryRouter initialEntries={[`/destino/${encodeURIComponent(nombre)}`]}>
      <Routes>
        <Route path="/destino/:nombre" element={<DestinoPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('DestinoPage', () => {
  beforeEach(() => {
    useDeterministicDetalle();
  });

  test('carga el detalle y alterna entre las pestañas Vuelos y Hoteles', async () => {
    renderDestino('París');

    expect(screen.getByRole('status')).toBeInTheDocument();

    // Pestaña inicial: vuelos de París.
    expect(await screen.findByRole('heading', { name: 'París' })).toBeInTheDocument();
    expect(screen.getByText('Air France')).toBeInTheDocument();
    expect(screen.getByText('LATAM')).toBeInTheDocument();

    const tabVuelos = screen.getByRole('tab', { name: /Vuelos \(3\)/ });
    const tabHoteles = screen.getByRole('tab', { name: /Hoteles \(3\)/ });
    expect(tabVuelos).toHaveAttribute('aria-selected', 'true');
    expect(tabHoteles).toHaveAttribute('aria-selected', 'false');

    // Al cambiar a Hoteles se muestran los hoteles y se ocultan los vuelos.
    fireEvent.click(tabHoteles);
    expect(tabHoteles).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Hôtel Le Marais')).toBeInTheDocument();
    expect(screen.getByText('Ritz París')).toBeInTheDocument();
    expect(screen.queryByText('Air France')).not.toBeInTheDocument();

    // Volver a Vuelos no repite la consulta y muestra los vuelos de nuevo.
    fireEvent.click(screen.getByRole('tab', { name: /Vuelos \(3\)/ }));
    expect(screen.getByText('Air France')).toBeInTheDocument();
  });

  test('muestra el estado vacío para un destino sin vuelos ni hoteles', async () => {
    renderDestino('Sídney');

    expect(await screen.findByRole('heading', { name: 'Sídney' })).toBeInTheDocument();
    expect(
      screen.getByText(/No hay vuelos disponibles para este destino por ahora/)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Hoteles \(0\)/ }));
    expect(
      screen.getByText(/No hay hoteles disponibles para este destino por ahora/)
    ).toBeInTheDocument();
  });

  test('ante un destino inexistente muestra error 404 sin botón de reintento', async () => {
    renderDestino('Atlantis');

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('No existe el destino "Atlantis"');
    expect(
      screen.queryByRole('button', { name: 'Reintentar' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toBeInTheDocument();
  });
});

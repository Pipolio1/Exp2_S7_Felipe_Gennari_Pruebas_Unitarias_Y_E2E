import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../Navbar';

// Los destinos llegan vía MSW (handler REST real, con su delay simulado).
describe('Navbar', () => {
  test('muestra la marca y un enlace por cada destino del catálogo', async () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /Agencia de Viajes/ })).toBeInTheDocument();

    expect(await screen.findByRole('link', { name: 'París' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sídney' })).toHaveAttribute(
      'href',
      '/destino/S%C3%ADdney'
    );
    expect(screen.getAllByRole('link')).toHaveLength(7); // marca + 6 destinos
  });

  test('marca como activo el enlace del destino de la ruta actual', async () => {
    render(
      <MemoryRouter initialEntries={['/destino/Par%C3%ADs']}>
        <Navbar />
      </MemoryRouter>
    );

    expect(await screen.findByRole('link', { name: 'París' })).toHaveClass('active');
  });
});

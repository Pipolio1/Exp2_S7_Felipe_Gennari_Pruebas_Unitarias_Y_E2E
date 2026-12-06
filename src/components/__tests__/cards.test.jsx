import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DestinoCard from '../DestinoCard';
import VueloCard from '../VueloCard';
import HotelCard from '../HotelCard';

describe('DestinoCard', () => {
  const destino = {
    id: 1,
    nombre: 'París',
    pais: 'Francia',
    actividades: ['Torre Eiffel', 'Museo del Louvre', 'Paseo por el Sena'],
  };

  test('enlaza al detalle del destino y lista sus actividades', () => {
    render(
      <MemoryRouter>
        <DestinoCard destino={destino} />
      </MemoryRouter>
    );

    const enlace = screen.getByRole('link');
    expect(enlace).toHaveAttribute('href', '/destino/Par%C3%ADs');
    expect(screen.getByRole('heading', { name: 'París' })).toBeInTheDocument();
    expect(screen.getByText('Francia')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });
});

describe('VueloCard', () => {
  test('muestra aerolínea, fechas, asientos y precio', () => {
    const vuelo = {
      id: 'v1',
      aerolinea: 'Air France',
      fechaSalida: '2025-08-10',
      fechaRegreso: '2025-08-24',
      precio: '$950.000',
      asientosDisponibles: 12,
    };

    render(<VueloCard vuelo={vuelo} />);

    expect(screen.getByRole('heading', { name: 'Air France' })).toBeInTheDocument();
    expect(screen.getByText(/Salida: 2025-08-10/)).toBeInTheDocument();
    expect(screen.getByText(/Regreso: 2025-08-24/)).toBeInTheDocument();
    expect(screen.getByText('12 asientos disponibles')).toBeInTheDocument();
    expect(screen.getByText('$950.000')).toBeInTheDocument();
  });
});

describe('HotelCard', () => {
  test('muestra estrellas accesibles, fechas, habitaciones y precio por noche', () => {
    const hotel = {
      id: 'h1',
      nombre: 'Ritz París',
      estrellas: 5,
      precioNoche: '$650.000',
      habitacionesDisponibles: 2,
      fechaEntrada: '2025-09-02',
      fechaSalida: '2025-09-16',
    };

    render(<HotelCard hotel={hotel} />);

    expect(screen.getByRole('heading', { name: 'Ritz París' })).toBeInTheDocument();
    expect(screen.getByLabelText('5 estrellas')).toHaveTextContent('★★★★★');
    expect(screen.getByText(/Entrada: 2025-09-02/)).toBeInTheDocument();
    expect(screen.getByText(/Salida: 2025-09-16/)).toBeInTheDocument();
    expect(screen.getByText('2 habitaciones disponibles')).toBeInTheDocument();
    expect(screen.getByText(/\/ noche/)).toBeInTheDocument();
  });
});

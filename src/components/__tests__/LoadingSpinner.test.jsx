import { render, screen } from '@testing-library/react';
import LoadingSpinner from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  test('usa el mensaje por defecto y expone role="status"', () => {
    render(<LoadingSpinner />);

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Cargando...')).toBeInTheDocument();
  });

  test('muestra un mensaje personalizado', () => {
    render(<LoadingSpinner message="Cargando destinos..." />);

    expect(screen.getByText('Cargando destinos...')).toBeInTheDocument();
  });
});

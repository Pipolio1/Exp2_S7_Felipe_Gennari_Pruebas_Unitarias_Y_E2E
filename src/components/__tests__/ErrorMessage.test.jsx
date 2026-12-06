import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { ApiError } from '../../services/api';

// ErrorMessage usa <Link>, así que se monta dentro de un router.
function renderError(error, onRetry) {
  return render(
    <MemoryRouter>
      <ErrorMessage error={error} onRetry={onRetry} />
    </MemoryRouter>
  );
}

describe('ErrorMessage', () => {
  test('muestra el mensaje del error dentro de una alerta', () => {
    renderError(new ApiError('El servidor tuvo un problema', 500), jest.fn());

    const alerta = screen.getByRole('alert');
    expect(alerta).toHaveTextContent('El servidor tuvo un problema');
  });

  test('ofrece reintentar ante errores recuperables y ejecuta onRetry al hacer clic', () => {
    const onRetry = jest.fn();
    renderError(new ApiError('Falla temporal', 500), onRetry);

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('oculta el botón de reintento ante un 404', () => {
    renderError(new ApiError('El destino solicitado no existe', 404), jest.fn());

    expect(
      screen.queryByRole('button', { name: 'Reintentar' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toBeInTheDocument();
  });

  test('sin onRetry tampoco muestra el botón de reintento', () => {
    renderError(new ApiError('Falla', 500));

    expect(
      screen.queryByRole('button', { name: 'Reintentar' })
    ).not.toBeInTheDocument();
  });
});

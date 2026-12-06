import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('App', () => {
  test('en la ruta / muestra la marca y el catálogo de destinos', async () => {
    window.history.pushState({}, '', '/');

    render(<App />);

    expect(screen.getByRole('link', { name: /Agencia de Viajes/ })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Explora nuestros destinos' })
    ).toBeInTheDocument();
  });

  test('en una ruta desconocida muestra la página 404', async () => {
    window.history.pushState({}, '', '/ruta-que-no-existe');

    render(<App />);

    expect(await screen.findByRole('heading', { name: '404' })).toBeInTheDocument();

    // El enlace "Volver al inicio" navega de vuelta a la portada.
    fireEvent.click(screen.getByRole('link', { name: 'Volver al inicio' }));
    expect(
      await screen.findByRole('heading', { name: 'Explora nuestros destinos' })
    ).toBeInTheDocument();
  });
});

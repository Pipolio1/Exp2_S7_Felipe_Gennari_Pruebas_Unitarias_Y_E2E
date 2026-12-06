// Pruebas del arranque de la aplicación (main.jsx): el worker de MSW y
// createRoot se simulan para verificar los dos caminos sin montar nada.
jest.mock('./mocks/browser', () => ({
  worker: { start: jest.fn() },
}));

jest.mock('react-dom/client', () => ({
  createRoot: jest.fn(() => ({ render: jest.fn() })),
}));

// El CSS no es código ejecutable: se reemplaza por un módulo vacío.
jest.mock('./index.css', () => ({}));

beforeEach(() => {
  // Cada test reimporta main.jsx desde cero (el módulo ejecuta el
  // arranque al cargarse) y obtiene los mocks recién generados.
  jest.resetModules();
  document.body.innerHTML = '<div id="root"></div>';
});

async function getMocks() {
  const { worker } = await import('./mocks/browser');
  const { createRoot } = await import('react-dom/client');
  return { worker, createRoot };
}

// Espera a que la cadena de promesas de main.jsx (enableMocking().then...)
// termine de ejecutarse: una macrotarea corre tras todas las microtareas.
async function flushStartup() {
  await import('./main');
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('main.jsx', () => {
  test('monta la aplicación cuando el mock de MSW inicia correctamente', async () => {
    const { worker, createRoot } = await getMocks();
    worker.start.mockResolvedValue(undefined);

    await flushStartup();

    expect(worker.start).toHaveBeenCalledTimes(1);
    expect(createRoot).toHaveBeenCalledWith(document.getElementById('root'));
    expect(createRoot.mock.results[0].value.render).toHaveBeenCalledTimes(1);
  });

  test('muestra un aviso de error cuando el worker no logra registrarse', async () => {
    const { worker, createRoot } = await getMocks();
    worker.start.mockRejectedValue(new Error('falla de registro'));
    jest.spyOn(console, 'error').mockImplementation(() => {});

    await flushStartup();

    expect(createRoot).not.toHaveBeenCalled();
    expect(document.getElementById('root').innerHTML).toContain(
      'No se pudo iniciar la aplicación'
    );

    console.error.mockRestore();
  });
});

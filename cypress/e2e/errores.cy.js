describe('Agencia de Viajes - Manejo de errores', () => {
  it('muestra error 404 para un destino inexistente, sin botón de reintento', () => {
    cy.visit('/destino/Atlantida');

    cy.get('[role="alert"]').should('be.visible');
    cy.contains('h2', 'Algo salió mal').should('be.visible');
    cy.contains('No existe el destino "Atlantida"').should('be.visible');

    // Un 404 no se resuelve reintentando: la app oculta ese botón.
    cy.contains('button', 'Reintentar').should('not.exist');

    // La salida ofrecida es volver a la portada.
    cy.contains('a', 'Volver al inicio').click();
    cy.contains('h1', 'Explora nuestros destinos').should('be.visible');
  });

  it('muestra la página 404 para una ruta desconocida', () => {
    cy.visit('/ruta-que-no-existe');

    cy.contains('h1', '404').should('be.visible');
    cy.contains('La página que buscas no existe.').should('be.visible');

    cy.contains('a', 'Volver al inicio').click();
    cy.contains('h1', 'Explora nuestros destinos').should('be.visible');
  });
});

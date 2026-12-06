describe('Agencia de Viajes - Portada', () => {
  it('carga el catálogo de destinos desde la API REST mock', () => {
    cy.visit('/');

    // Estado de carga mientras MSW responde la consulta REST.
    cy.contains('Cargando destinos...').should('be.visible');

    cy.contains('h1', 'Explora nuestros destinos').should('be.visible');
    cy.get('.destination-card').should('have.length', 6);

    const nombres = ['París', 'Tokio', 'Cusco', 'Nueva York', 'Roma', 'Sídney'];
    nombres.forEach((nombre) => {
      cy.contains('.destination-card h2', nombre).should('be.visible');
    });

    // El navbar muestra los mismos destinos como enlaces de navegación.
    cy.get('.navbar-links a').should('have.length', 6);
    cy.contains('.navbar-links a', 'Cusco').should('be.visible');
  });
});

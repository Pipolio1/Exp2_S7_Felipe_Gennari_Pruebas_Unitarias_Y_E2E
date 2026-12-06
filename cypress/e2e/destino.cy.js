describe('Agencia de Viajes - Detalle de destino', () => {
  it('navega a París y muestra sus vuelos en la pestaña activa', () => {
    cy.visit('/');
    cy.contains('.destination-card', 'París').click();

    cy.location('pathname').should('include', '/destino/');
    cy.contains('h1', 'París').should('be.visible');
    cy.contains('.subtitle', 'Francia').should('be.visible');

    cy.get('[role="tab"][aria-selected="true"]').should('contain.text', 'Vuelos');
    cy.contains('.info-card h2', 'Air France').should('be.visible');
    cy.contains('.info-card h2', 'LATAM').should('be.visible');
    cy.contains('.info-card h2', 'Iberia').should('be.visible');
  });

  it('alterna a la pestaña Hoteles y vuelve a Vuelos sin recargar datos', () => {
    cy.visit('/destino/Par%C3%ADs');
    cy.contains('h1', 'París').should('be.visible');

    cy.contains('[role="tab"]', 'Hoteles').click();
    cy.get('[role="tab"][aria-selected="true"]').should('contain.text', 'Hoteles');
    cy.contains('.info-card h2', 'Hôtel Le Marais').should('be.visible');
    cy.contains('.info-card h2', 'Montmartre Suites').should('be.visible');
    cy.contains('.info-card h2', 'Ritz París').should('be.visible');

    cy.contains('[role="tab"]', 'Vuelos').click();
    cy.contains('.info-card h2', 'Air France').should('be.visible');
  });

  it('muestra el estado vacío de Sídney, sin vuelos ni hoteles', () => {
    cy.visit('/destino/S%C3%ADdney');
    cy.contains('h1', 'Sídney').should('be.visible');
    cy.contains('.empty-message', 'No hay vuelos disponibles').should('be.visible');

    cy.contains('[role="tab"]', 'Hoteles').click();
    cy.contains('.empty-message', 'No hay hoteles disponibles').should('be.visible');
  });
});

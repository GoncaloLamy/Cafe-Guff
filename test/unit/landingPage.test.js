import { describe, it, expect } from 'vitest';
import { getLandingPage } from '../../public/js/modules/landingPage.js';

describe('getLandingPage', () => {
    it('getLandingPage_waiter_returnsWaiterPage', () => {
        // Arrange
        const role = 'waiter';

        // Act
        const page = getLandingPage(role);

        // Assert
        expect(page).toBe('/waiter.html');
    });

    it('getLandingPage_chef_returnsKitchenPage', () => {
        // Arrange
        const role = 'chef';

        // Act
        const page = getLandingPage(role);

        // Assert
        expect(page).toBe('/kitchen.html');
    });

    it('getLandingPage_admin_returnsFrontPage', () => {
        // Arrange
        const role = 'admin';

        // Act
        const page = getLandingPage(role);

        // Assert
        expect(page).toBe('/');
    });

    it('getLandingPage_unknownRole_returnsFrontPage', () => {
        // Arrange
        const role = 'cook';

        // Act
        const page = getLandingPage(role);

        // Assert
        expect(page).toBe('/');
    });
});
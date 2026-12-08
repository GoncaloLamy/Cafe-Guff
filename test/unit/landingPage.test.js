import { describe, it, expect, vi } from 'vitest';
import {
    getLandingPage,
    redirectLoggedInUser,
} from '../../public/js/modules/landingPage.js';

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

    it('redirectLoggedInUser_waiterSession_redirectsToWaiterPage', async () => {
        // Arrange
        const fetchSession = async () => ({
            ok: true,
            status: 200,
            json: async () => ({ role: 'waiter' }),
        });
        const redirect = vi.fn();
        const showError = vi.fn();

        // Act
        await redirectLoggedInUser(fetchSession, redirect, showError);

        // Assert
        expect(redirect).toHaveBeenCalledWith('/waiter.html');
        expect(showError).not.toHaveBeenCalled();
    });

    it('redirectLoggedInUser_noSession_staysOnLoginPage', async () => {
        // Arrange
        const fetchSession = async () => ({ ok: false, status: 401 });
        const redirect = vi.fn();
        const showError = vi.fn();

        // Act
        await redirectLoggedInUser(fetchSession, redirect, showError);

        // Assert
        expect(redirect).not.toHaveBeenCalled();
        expect(showError).not.toHaveBeenCalled();
    });

    it('redirectLoggedInUser_requestFails_showsDanishError', async () => {
        // Arrange
        const fetchSession = async () => {
            throw new Error('Request failed');
        };
        const redirect = vi.fn();
        const showError = vi.fn();

        // Act
        await redirectLoggedInUser(fetchSession, redirect, showError);

        // Assert
        expect(showError).toHaveBeenCalledWith('Loginstatus kunne ikke kontrolleres lige nu.');
        expect(redirect).not.toHaveBeenCalled();
    });
});
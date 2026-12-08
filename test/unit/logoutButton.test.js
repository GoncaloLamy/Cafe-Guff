import { describe, expect, it, vi } from 'vitest';
import createLogoutButtonHandler from '../../public/js/modules/logoutButton.js';

describe('Logout button', () => {
    it('logoutButton_success_postsLogoutAndRedirectsToLogin', async () => {
        // Arrange
        const fetchJson = vi.fn().mockResolvedValue({ ok: true });
        const redirect = vi.fn();
        const showError = vi.fn();
        const handleLogout = createLogoutButtonHandler(fetchJson, redirect, showError);

        // Act
        await handleLogout();

        // Assert
        expect(fetchJson).toHaveBeenCalledWith('/api/logout', { method: 'POST' });
        expect(redirect).toHaveBeenCalledWith('/login');
        expect(showError).not.toHaveBeenCalled();
    });

    it('logoutButton_requestFails_showsDanishErrorWithoutRedirecting', async () => {
        // Arrange
        const fetchJson = vi.fn().mockResolvedValue({ ok: false });
        const redirect = vi.fn();
        const showError = vi.fn();
        const handleLogout = createLogoutButtonHandler(fetchJson, redirect, showError);

        // Act
        await handleLogout();

        // Assert
        expect(showError).toHaveBeenCalledWith('Kunne ikke logge ud. Prøv igen.');
        expect(redirect).not.toHaveBeenCalled();
    });
});

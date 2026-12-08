export default function createLogoutButtonHandler(fetchJson, redirect, showError) {
    return async function handleLogout() {
        try {
            const response = await fetchJson('/api/logout', { method: 'POST' });
            if (!response.ok) throw new Error('Logout request failed');
            redirect('/login');
        } catch {
            showError('Kunne ikke logge ud. Prøv igen.');
        }
    };
}
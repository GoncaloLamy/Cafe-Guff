export function getLandingPage(role) {
    if (role === 'chef') return '/kitchen.html';
    return role === 'waiter' ? '/waiter.html' : '/';
}

export async function redirectLoggedInUser(fetchSession, redirect, showError) {
    try {
        const response = await fetchSession();
        if (response.status === 401) return;
        if (!response.ok) throw new Error('Session request failed');

        const { role } = await response.json();
        redirect(getLandingPage(role));
    } catch {
        showError('Loginstatus kunne ikke kontrolleres lige nu.');
    }
}

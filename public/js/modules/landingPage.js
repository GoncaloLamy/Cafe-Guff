export function getLandingPage(role) {
    if (role === 'chef') return '/kitchen';
    return role === 'waiter' ? '/waiter' : '/';
}

export async function redirectLoggedInUser(fetchSession, redirect, showError) {
    try {
        const response = await fetchSession();
        if (response.status === 401) return;
        if (!response.ok) {
            showError('Loginstatus kunne ikke kontrolleres lige nu.');
            return;
        }

        const { role } = await response.json();
        redirect(getLandingPage(role));
    } catch {
        showError('Loginstatus kunne ikke kontrolleres lige nu.');
    }
}

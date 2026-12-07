export function getLandingPage(role) {
    if (role === 'chef') return '/kitchen.html';
    return role === 'waiter' ? '/waiter.html' : '/';
}

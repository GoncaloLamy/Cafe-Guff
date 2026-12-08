export function getLandingPage(role) {
    if (role === 'chef') return '/kitchen';
    return role === 'waiter' ? '/waiter' : '/';
}

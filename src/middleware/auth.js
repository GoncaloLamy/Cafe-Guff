function getToken(req) {
    const authorization = req.get('Authorization');
    if (authorization?.startsWith('Bearer ')) {
        return authorization.slice(7);
    }

    const cookie = req.get('Cookie');
    const sessionCookie = cookie?.split('; ').find((part) => part.startsWith('session='));
    return sessionCookie?.slice('session='.length);
}

function getRoleLandingPath(role) {
    if (role === 'waiter') return '/waiter';
    if (role === 'chef') return '/kitchen';
    return '/';
}

export function createRedirectAuthenticatedUser(authService) {
    return (req, res, next) => {
        const session = authService.getSession(getToken(req));
        if (!session) return next();
        return res.redirect(302, getRoleLandingPath(session.role));
    };
}

export function createRequirePageRole(role) {
    return (req, res, next) => {
        if (req.auth?.role === role) return next();
        return res.redirect(302, getRoleLandingPath(req.auth?.role));
    };
}

export function createRequireAuth(authService) {
    return (req, res, next) => {
        const session = authService.getSession(getToken(req));
        if (!session) {
            if (req.method === 'GET' && [
                '/',
                '/index.html',
                '/weather',
                '/weather.html',
                '/waiter',
                '/waiter.html',
                '/my-orders',
                '/my-orders.html',
                '/kitchen',
                '/kitchen.html',
                '/revenue.html',
            ].includes(req.path)) {
                return res.redirect(302, '/login');
            }
            return res.status(401).json({ message: 'Not logged in' });
        }

        req.auth = { id: session.id, role: session.role };
        next();
    };
}

export function createOptionalAuth(authService) {
    return (req, res, next) => {
        const session = authService.getSession(getToken(req));
        if (session) {
            req.auth = { id: session.id, role: session.role };
        }
        next();
    };
}

export function createRequireRole(role) {
    return (req, res, next) => {
        if (req.auth?.role !== role) {
            return res.status(403).json({ message: 'Access denied' });
        }
        next();
    };
}

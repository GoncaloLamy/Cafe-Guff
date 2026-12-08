import path from 'node:path';

function getAuthMiddleware(enabled, requireAuth) {
    return enabled ? [requireAuth] : [];
}

function registerPageRoute(app, route, fileName, middleware) {
    app.get(route, ...middleware, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', fileName));
    });
}

function registerLegacyPageRedirect(app, legacyRoute, route, middleware) {
    app.get(legacyRoute, ...middleware, (req, res) => {
        res.redirect(301, route);
    });
}

export function registerLoginPageRoutes(app, { authEnabled, redirectAuthenticatedUser }) {
    const loginRedirect = authEnabled ? [redirectAuthenticatedUser] : [];
    app.get('/login', ...loginRedirect, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'login.html'));
    });
    app.get('/login.html', ...loginRedirect, (req, res) => {
        res.redirect(301, '/login');
    });
}

export function registerFrontendPageRoutes(app, { authEnabled, requireAuth, requireAdminPage }) {
    const pageAuth = getAuthMiddleware(authEnabled, requireAuth);
    const adminPageAuth = authEnabled ? [requireAuth, requireAdminPage] : [];
    registerPageRoute(app, '/kitchen', 'kitchen.html', pageAuth);
    registerLegacyPageRedirect(app, '/kitchen.html', '/kitchen', pageAuth);
    app.get('/', ...adminPageAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'index.html'));
    });
    app.get('/index.html', ...adminPageAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'index.html'));
    });
    app.get('/weather', ...pageAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'weather.html'));
    });
    app.get('/weather.html', ...pageAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'weather.html'));
    });
    const revenueAuth = authEnabled ? [requireAuth, requireAdminPage] : [];
    app.get('/revenue.html', ...revenueAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'revenue.html'));
    });
    registerPageRoute(app, '/waiter', 'waiter.html', pageAuth);
    registerLegacyPageRedirect(app, '/waiter.html', '/waiter', pageAuth);
    registerPageRoute(app, '/my-orders', 'my-orders.html', pageAuth);
    registerLegacyPageRedirect(app, '/my-orders.html', '/my-orders', pageAuth);
}

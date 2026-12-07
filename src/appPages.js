import path from 'node:path';

function getAuthMiddleware(enabled, requireAuth) {
    return enabled ? [requireAuth] : [];
}

export function registerLoginPageRoutes(app) {
    app.get('/login', (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'login.html'));
    });
    app.get('/login.html', (req, res) => {
        res.redirect(301, '/login');
    });
}

export function registerFrontendPageRoutes(app, authEnabled, requireAuth, requireAdmin) {
    const pageAuth = getAuthMiddleware(authEnabled, requireAuth);
    app.get('/kitchen.html', ...pageAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'kitchen.html'));
    });
    app.get('/', ...pageAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'index.html'));
    });
    app.get('/index.html', ...pageAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'index.html'));
    });
    app.get('/weather', ...pageAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'weather.html'));
    });
    app.get('/weather.html', ...pageAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'weather.html'));
    });
    const revenueAuth = authEnabled ? [requireAuth, requireAdmin] : [];
    app.get('/revenue.html', ...revenueAuth, (req, res) => {
        res.sendFile(path.join(import.meta.dirname, '..', 'public', 'revenue.html'));
    });
    app.get('/waiter.html', ...pageAuth, (req, res, next) => next());
    app.get('/my-orders.html', ...pageAuth, (req, res, next) => next());
}

import express from 'express';
import path from 'node:path';
import { registerFrontendPageRoutes, registerLoginPageRoutes } from './appPages.js';
import createMenuController from './controllers/menuController.js';
import createOrderController from './controllers/orderController.js';
import errorHandler from './middleware/errorHandler.js';
import logger from './middleware/logger.js';
import notFound from './middleware/notFound.js';
import createInMemoryMenuRepository from './repositories/inMemoryMenuRepository.js';
import createInMemoryOrderRepository from './repositories/inMemoryOrderRepository.js';
import createInMemoryUserRepository from './repositories/inMemoryUserRepository.js';
import createMenuRouter from './routes/menuRouter.js';
import createOrderRouter from './routes/orderRouter.js';
import createAuthRouter from './routes/authRouter.js';
import createWeatherRouter from './routes/weatherRouter.js';
import createMenuService from './services/menuService.js';
import createBillService from './services/billService.js';
import createOrderService from './services/orderService.js';
import createKitchenService from './services/kitchenService.js';
import createWeatherController from './controllers/weatherController.js';
import createWeatherService from './services/weatherService.js';
import createAuthService from './services/authService.js';
import createAuthController from './controllers/authController.js';
import { createOptionalAuth, createRequireAuth, createRequireRole } from './middleware/auth.js';

function registerApiRoutes(app, services, middleware) {
    const {
        authService,
        menuService,
        orderService,
        billService,
        kitchenService,
        weatherService,
    } = services;
    const { requireAuth, requireAdmin, orderAuth } = middleware;

    app.use('/api', createAuthRouter(
        createAuthController(authService),
        requireAuth,
        requireAdmin,
    ));
    app.use('/api/menu', createMenuRouter(
        createMenuController(menuService),
        requireAuth,
        requireAdmin,
    ));
    app.use('/api', createOrderRouter(
        createOrderController(orderService, billService, kitchenService),
        requireAuth,
        requireAdmin,
        orderAuth,
    ));
    app.use('/api/weather', createWeatherRouter(createWeatherController(weatherService)));
}

function createDependencies(options) {
    return {
        menuRepository: options.menuRepository ?? createInMemoryMenuRepository(),
        orderRepository: options.orderRepository ?? createInMemoryOrderRepository(),
        userRepository: options.userRepository ?? createInMemoryUserRepository(),
        fetch: options.fetch ?? globalThis.fetch,
        authEnabled: options.authEnabled ?? false,
    };
}

function createAuthMiddleware(authService, authEnabled) {
    const optionalAuth = createOptionalAuth(authService);
    const requireAuth = createRequireAuth(authService);
    return {
        optionalAuth,
        requireAuth,
        requireAdmin: createRequireRole('admin'),
        orderAuth: authEnabled ? requireAuth : optionalAuth,
    };
}

export function createApp(options = {}) {
    const {
        menuRepository,
        orderRepository,
        userRepository,
        fetch,
        authEnabled,
    } = createDependencies(options);
    const app = express();
    const menuService = createMenuService(menuRepository);
    const orderService = createOrderService(orderRepository, menuRepository);
    const kitchenService = createKitchenService(orderRepository);
    const billService = createBillService(orderRepository, menuRepository);
    const weatherService = createWeatherService(fetch);
    const authService = createAuthService(userRepository);
    const middleware = createAuthMiddleware(authService, authEnabled);

    app.use(logger);
    app.use(express.json());
    app.get('/health', (req, res) => {
        res.status(200).json({ status: 'ok' });
    });
    registerApiRoutes(app, {
        authService,
        menuService,
        orderService,
        billService,
        kitchenService,
        weatherService,
    }, middleware);
    registerLoginPageRoutes(app);
    registerFrontendPageRoutes(app, authEnabled, middleware.requireAuth);
    app.get('/admin-only-route', middleware.requireAuth, middleware.requireAdmin, (req, res) => {
        res.status(200).json({ message: 'Access granted' });
    });
    app.use(express.static(path.join(import.meta.dirname, '..', 'public')));
    app.use(notFound);
    app.use(errorHandler);

    return app;
}

export default createApp({ authEnabled: true });
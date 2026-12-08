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
import createReceiptController from './controllers/receiptController.js';
import createReceiptRouter from './routes/receiptRouter.js';
import createReceiptService from './services/receiptService.js';
import createInMemoryReceiptRepository from './repositories/inMemoryReceiptRepository.js';
import { createOptionalAuth, createRedirectAuthenticatedUser, createRequireAuth,
    createRequirePageRole, createRequireRole } from './middleware/auth.js';

function firstDefined(...values) {
    return values.find((value) => value !== undefined);
}

function registerApiRoutes(app, services, middleware) {
    const {
        authService,
        menuService,
        orderService,
        billService,
        kitchenService,
        weatherService,
        receiptService,
    } = services;
    const { requireAuth, requireAdmin, orderAuth, authEnabled } = middleware;

    app.use('/api', createAuthRouter(createAuthController(authService), requireAuth, requireAdmin));
    app.use('/api/menu', createMenuRouter(createMenuController(menuService), requireAuth, requireAdmin));
    app.use('/api', createOrderRouter(
        createOrderController(orderService, billService, kitchenService),
        requireAuth,
        requireAdmin,
        orderAuth,
    ));
    app.use('/api/weather', createWeatherRouter(createWeatherController(weatherService)));
    app.use('/api', createReceiptRouter(createReceiptController(receiptService), requireAuth, requireAdmin, authEnabled));
}

function createDependencies(options) {
    return {
        menuRepository: firstDefined(options.menuRepository, createInMemoryMenuRepository()),
        orderRepository: firstDefined(options.orderRepository, createInMemoryOrderRepository()),
        userRepository: firstDefined(options.userRepository, createInMemoryUserRepository()),
        receiptRepository: firstDefined(options.receiptRepository, createInMemoryReceiptRepository()),
        fetch: firstDefined(options.fetch, globalThis.fetch),
        authEnabled: firstDefined(options.authEnabled, false),
    };
}

function createAuthMiddleware(authService, authEnabled) {
    const optionalAuth = createOptionalAuth(authService);
    const requireAuth = createRequireAuth(authService);
    const requireAdmin = createRequireRole('admin');
    return {
        optionalAuth,
        requireAuth,
        requireAdmin,
        redirectAuthenticatedUser: createRedirectAuthenticatedUser(authService),
        requireAdminPage: createRequirePageRole('admin'),
        orderAuth: authEnabled ? requireAuth : optionalAuth,
        authEnabled,
    };
}

export function createApp(options = {}) {
    const {
        menuRepository, orderRepository, userRepository,
        fetch, authEnabled, receiptRepository,
    } = createDependencies(options);
    const app = express();
    const menuService = createMenuService(menuRepository);
    const orderService = createOrderService(orderRepository, menuRepository, receiptRepository);
    const kitchenService = createKitchenService(orderRepository);
    const billService = createBillService(orderRepository, menuRepository, receiptRepository);
    const weatherService = createWeatherService(fetch);
    const authService = createAuthService(userRepository);
    const middleware = createAuthMiddleware(authService, authEnabled);

    app.use(logger);
    app.use(express.json());
    app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
    registerApiRoutes(app, {
        authService, menuService, orderService, billService,
        kitchenService, weatherService,
        receiptService: createReceiptService(receiptRepository, orderRepository),
    }, middleware);
    registerLoginPageRoutes(app, {
        authEnabled,
        redirectAuthenticatedUser: middleware.redirectAuthenticatedUser,
    });
    registerFrontendPageRoutes(app, {
        authEnabled,
        requireAuth: middleware.requireAuth,
        requireAdminPage: middleware.requireAdminPage,
    });
    app.get('/admin-only-route', middleware.requireAuth, middleware.requireAdmin, (req, res) => {
        res.status(200).json({ message: 'Access granted' });
    });
    app.use(express.static(path.join(import.meta.dirname, '..', 'public')));
    app.use(notFound);
    app.use(errorHandler);

    return app;
}

export default createApp({ authEnabled: true });
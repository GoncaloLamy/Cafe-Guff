import { createApp } from './app.js';
import { port } from './config/config.js';
import { connectDatabase } from './config/database.js';
import createInMemoryMenuRepository from './repositories/inMemoryMenuRepository.js';
import createMongoMenuRepository from './repositories/mongoMenuRepository.js';
import createInMemoryOrderRepository from './repositories/inMemoryOrderRepository.js';
import createMongoOrderRepository from './repositories/mongoOrderRepository.js';
import createMongoUserRepository from './repositories/mongoUserRepository.js';
import createInMemoryUserRepository from './repositories/inMemoryUserRepository.js';
import createOrderRepository from './repositories/createOrderRepository.js';

async function startServer() {
    const app = createApp({
        menuRepository: process.env.MONGODB_URI
            ? createMongoMenuRepository()
            : createInMemoryMenuRepository(),
        orderRepository: await createOrderRepository({
            uri: process.env.MONGODB_URI,
            connect: connectDatabase,
            createMemory: createInMemoryOrderRepository,
            createMongo: createMongoOrderRepository,
        }),
        userRepository: process.env.MONGODB_URI
            ? createMongoUserRepository()
            : createInMemoryUserRepository(),
        authEnabled: true,
    });

    app.listen(port);
}

startServer();

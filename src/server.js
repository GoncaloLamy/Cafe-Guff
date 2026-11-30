import { createApp } from './app.js';
import { port } from './config/config.js';
import { connectDatabase } from './config/database.js';
import createInMemoryMenuRepository from './repositories/inMemoryMenuRepository.js';
import createInMemoryOrderRepository from './repositories/inMemoryOrderRepository.js';
import createMongoOrderRepository from './repositories/mongoOrderRepository.js';
import createOrderRepository from './repositories/createOrderRepository.js';

async function startServer() {
    const app = createApp({
        menuRepository: createInMemoryMenuRepository(),
        orderRepository: await createOrderRepository({
            uri: process.env.MONGODB_URI,
            connect: connectDatabase,
            createMemory: createInMemoryOrderRepository,
            createMongo: createMongoOrderRepository,
        }),
        authEnabled: true,
    });

    app.listen(port);
}

startServer();

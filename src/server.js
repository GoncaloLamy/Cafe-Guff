import { createApp } from './app.js';
import { port } from './config/config.js';
import { connectDatabase } from './config/database.js';
import createInMemoryMenuRepository from './repositories/inMemoryMenuRepository.js';
import createInMemoryOrderRepository from './repositories/inMemoryOrderRepository.js';
import createMongoOrderRepository from './repositories/mongoOrderRepository.js';

async function createOrderRepository() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        return createInMemoryOrderRepository();
    }
    await connectDatabase(uri);
    return createMongoOrderRepository();
}

async function startServer() {
    const app = createApp({
        menuRepository: createInMemoryMenuRepository(),
        orderRepository: await createOrderRepository(),
        authEnabled: true,
    });

    app.listen(port);
}

startServer();

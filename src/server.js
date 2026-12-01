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
    const userRepository = process.env.MONGODB_URI
            ? createMongoUserRepository()
            : createInMemoryUserRepository()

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
        userRepository,
        authEnabled: true,
    });

    await ensureOwnerExists(userRepository);

    app.listen(port);
}

// Spørg copilot hvorfor det ikke rammes?
async function ensureOwnerExists(userRepository) {
    if (await userRepository.countAdmins() > 0) {
        return;
    }

    const accessCode = process.env.OWNER_ACCESS_CODE;
    if (!accessCode) {
        throw new Error('OWNER_ACCESS_CODE must be configured before creating the first admin.');
    }
    await userRepository.create({ accessCode, role: 'admin' });
    console.log('Owner admin created.');
}

startServer()
    .catch((err) => {
        console.error('Startup failed:', err);
        process.exit(1);
    });

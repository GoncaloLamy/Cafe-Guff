import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['test/mongo/**/*.mongo.js'],
        fileParallelism: false,
    },
});

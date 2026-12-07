import { randomUUID } from 'node:crypto';

export default function createInMemoryUserRepository(
    initialUsers = [
        { id: '1', accessCode: '1234', role: 'admin' },
        { id: '2', accessCode: '9876', role: 'waiter' },
        { id: '3', accessCode: '1111', role: 'chef' },
    ],
) {
    const users = initialUsers.map((user) => ({
        ...user,
        id: user.id ?? randomUUID(),
        registered: false,
    }));

    return {
        findByAccessCode: async (accessCode) =>
            users.find((user) => user.accessCode === accessCode) ?? null,
        findById: async (id) => users.find((user) => user.id === String(id)) ?? null,
        create: async ({ accessCode, role }) => {
            const user = { id: randomUUID(), accessCode, role, registered: true };
            users.push(user);
            return user;
        },
        findWaiters: async () => users.filter((user) => user.role === 'waiter'),
        deleteById: async (id) => {
            const index = users.findIndex((user) => user.id === String(id));
            if (index === -1) {
                return null;
            }
            return users.splice(index, 1)[0];
        },
        countAdmins: async () => users.filter((user) => user.role === 'admin').length,
    };
}

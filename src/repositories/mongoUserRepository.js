import User from '../models/User.js';

function toUser(user) {
    if (!user) {
        return null;
    }

    return {
        id: String(user._id),
        accessCode: user.accessCode,
        role: user.role,
        registered: user.registered ?? false,
    };
}

export default function createMongoUserRepository() {
    return {
        findByAccessCode: async (accessCode) =>
            toUser(await User.findOne({ accessCode }).lean()),
        findById: async (id) => toUser(await User.findById(id).lean()),
        create: async ({ accessCode, role }) =>
            toUser(await User.create({ accessCode, role, registered: true })),
        findWaiters: async () => {
            const users = await User.find({ role: 'waiter' }).lean();
            return users.map(toUser);
        },
        deleteById: async (id) => {
            const result = await User.findByIdAndDelete(id);
            return toUser(result);
        },
        countAdmins: async () => User.countDocuments({ role: 'admin' }),
    };
}

import { randomUUID } from 'node:crypto';
import { randomCode } from '../utils/randomCode.js';

const lockoutDurationMs = 5 * 60 * 1000;

function createLogin({ userRepository, maxLoginAttempts, sessions, failedAttempts, lockedUntil }) {
    return async (accessCode, clientId) => {
        const lockExpiry = lockedUntil.get(clientId);
        
        if (lockExpiry) {
            if (lockExpiry > Date.now()) {
                lockedUntil.set(clientId, Date.now() + lockoutDurationMs);
                return { error: 'max-retry-attempts' };
            }

            lockedUntil.delete(clientId);
            failedAttempts.delete(clientId);
        }

        const user = await userRepository.findByAccessCode(accessCode);
        if (!user) {
            return recordFailedAttempt(clientId, maxLoginAttempts, failedAttempts, lockedUntil);
        }

        failedAttempts.delete(clientId);
        const token = randomUUID();
        const session = { id: user.id, role: user.role, token, accessCode };
        sessions.set(token, session);
        return session;
    };
}

function recordFailedAttempt(clientId, maxAttempts, attempts, lockedUntil) {
    const count = (attempts.get(clientId) ?? 0) + 1;
    attempts.set(clientId, count);
    if (count >= maxAttempts) {
        lockedUntil.set(clientId, Date.now() + lockoutDurationMs);
        return { error: 'max-retry-attempts' };
    }
    return null;
}

async function findUnusedCode(userRepository) {
    for (let attempt = 0; attempt < 100; attempt += 1) {
        const code = randomCode();
        if (!(await userRepository.findByAccessCode(code))) {
            return code;
        }
    }
    return null;
}

function createRegistration(userRepository) {
    return async (accessCode, role) => {
        const code = accessCode ?? await findUnusedCode(userRepository);
        if (!code || await userRepository.findByAccessCode(code)) {
            return null;
        }
        return userRepository.create({ accessCode: code, role });
    };
}

function createDeleteUser(userRepository, sessions) {
    return async (id) => {
        const user = await userRepository.findById(id);
        if (!user) {
            return { error: 'user-not-found' };
        }
        if (user.role === 'admin' && await userRepository.countAdmins() <= 1) {
            return { error: 'last-admin' };
        }

        const deletedUser = await userRepository.deleteById(id);
        removeUserSessions(id, sessions);
        return { user: deletedUser };
    };
}

function removeUserSessions(id, sessions) {
    for (const [token, session] of sessions) {
        if (session.id === String(id)) {
            sessions.delete(token);
        }
    }
}

export default function createAuthService(
    userRepository,
    maxLoginAttempts = Number(process.env.MAX_LOGIN_ATTEMPTS ?? 5),
) {
    const sessions = new Map();
    const failedAttempts = new Map();
    const lockedUntil = new Map();

    return {
        login: createLogin({
            userRepository,
            maxLoginAttempts,
            sessions,
            failedAttempts,
            lockedUntil,
        }),
        register: createRegistration(userRepository),
        findWaiters: () => userRepository.findWaiters(),
        deleteUser: createDeleteUser(userRepository, sessions),
        getSession: (token) => sessions.get(token) ?? null,
        logout: (token) => sessions.delete(token),
    };
}

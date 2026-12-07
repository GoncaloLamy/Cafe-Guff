function validateAccessCode(accessCode) {
    if (accessCode === '') {
        return 'Access code is required';
    }
    if (typeof accessCode !== 'string' || !/^\d{4}$/.test(accessCode)) {
        return 'Access code must be 4 digits long';
    }
    return null;
}

function getToken(req) {
    const authorization = req.get('Authorization');
    if (authorization?.startsWith('Bearer ')) {
        return authorization.slice(7);
    }

    const cookie = req.get('Cookie');
    const sessionCookie = cookie?.split('; ').find((part) => part.startsWith('session='));
    return sessionCookie?.slice('session='.length);
}

export default function createAuthController(authService) {
    return {
        login: (req, res) => login(authService, req, res),
        getSession: createSessionController(authService),
        logout: createLogoutController(authService),
        register: (req, res) => register(authService, req, res),
        getWaiters: async (req, res) => {
            res.status(200).json(await authService.findWaiters());
        },
        deleteUser: (req, res) => deleteUser(authService, req, res),
    };
}

async function login(authService, req, res) {
    const validationError = validateAccessCode(req.body?.accessCode);
    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    const session = await authService.login(req.body.accessCode, req.ip);
    return sendLoginResponse(session, res);
}

function sendLoginResponse(session, res) {
    if (session?.error === 'max-retry-attempts') {
        const maxLoginAttempts = Number(process.env.MAX_LOGIN_ATTEMPTS ?? 5);
        return res.status(423).json({
            message: `Unable to login, max retry attempts reached (${maxLoginAttempts})`,
        });
    }
    if (!session) {
        return res.status(401).json({ message: 'Invalid access code' });
    }

    res.cookie('session', session.token, { httpOnly: true, sameSite: 'lax' });
    return res.status(200).json({
        message: 'Login successful',
        role: session.role,
        id: session.id,
        token: session.token,
    });
}

function validateRegistration(body) {
    if (body?.accessCode !== undefined) {
        const validationError = validateAccessCode(body.accessCode);
        if (validationError) {
            return validationError;
        }
    }
    if (!['admin', 'waiter', 'chef'].includes(body?.role)) {
        return 'Invalid role';
    }
    return null;
}

async function register(authService, req, res) {
    const validationError = validateRegistration(req.body);
    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    const user = await authService.register(req.body.accessCode, req.body.role);
    if (!user) {
        return res.status(409).json({ message: 'Invalid credentials, already exists!' });
    }
    return res.status(201).json({
        id: user.id,
        accessCode: user.accessCode,
        role: user.role,
        message: 'Registration successful',
    });
}

async function deleteUser(authService, req, res) {
    const result = await authService.deleteUser(req.params.id);
    if (result.error === 'last-admin') {
        return res.status(403).json({ message: 'Unable to delete the last admin' });
    }
    if (result.error === 'user-not-found') {
        return res.status(404).json({ message: 'User not found' });
    }
    return res.status(204).end();
}

function createSessionController(authService) {
    return (req, res) => {
        const session = authService.getSession(getToken(req));
        if (!session) {
            return res.status(401).json({ message: 'Not logged in' });
        }
        res.status(200).json({ role: session.role });
    };
}

function createLogoutController(authService) {
    return (req, res) => {
        if (!authService.logout(getToken(req))) {
            return res.status(401).json({ message: 'Not logged in' });
        }
        res.clearCookie('session');
        res.status(200).json({ message: 'Logout successful' });
    };
}

export { getToken };

export default function createMenuController(menuService) {
    return {
        getMenu: async (req, res) => {
            const menu = await menuService.getMenu();
            res.status(200).json(menu);
        },
        createMenuItem: async (req, res) => {
            const item = validateMenuItem(req.body);
            if (!item) {
                return res.status(400).json({ error: 'Invalid menu item' });
            }
            res.status(201).json(await menuService.createMenuItem(item));
        },
        updateMenuItem: async (req, res) => {
            const item = validateMenuItem(req.body);
            if (!item) {
                return res.status(400).json({ error: 'Invalid menu item' });
            }
            const updated = await menuService.updateMenuItem(req.params.id, item);
            if (!updated) {
                return res.status(404).json({ error: 'Menu item not found' });
            }
            res.status(200).json(updated);
        },
        deleteMenuItem: async (req, res) => {
            const deleted = await menuService.deleteMenuItem(req.params.id);
            if (!deleted) {
                return res.status(404).json({ error: 'Menu item not found' });
            }
            res.status(204).end();
        },
    };
}

const menuCategories = ['Food', 'Beverage', 'Dessert'];

function validateMenuItem(body) {
    if (!body || !hasValidMenuItemFields(body)) {
        return null;
    }

    return {
        name: body.name.trim(),
        price: body.price,
        allergies: body.allergies.map((allergy) => allergy.trim()).filter(Boolean),
        category: body.category ?? 'Food',
    };
}

function hasValidMenuItemFields(body) {
    return isValidName(body.name) &&
        isValidPrice(body.price) &&
        isValidAllergies(body.allergies) &&
        isValidCategory(body.category);
}

function isValidName(name) {
    return typeof name === 'string' && name.trim() !== '';
}

function isValidPrice(price) {
    return typeof price === 'number' && Number.isFinite(price) && price > 0;
}

function isValidAllergies(allergies) {
    return Array.isArray(allergies) &&
        allergies.every((allergy) => typeof allergy === 'string');
}

function isValidCategory(category) {
    return category === undefined || menuCategories.includes(category);
}

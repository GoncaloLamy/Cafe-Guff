export function getMenuItemTypeLabel(item) {
    const labels = { Food: 'Mad', Beverage: 'Drikke', Dessert: 'Dessert' };
    return labels[item.category] ?? 'Mad';
}

export async function deleteMenuItem(itemId, request) {
    const response = await request(`/api/menu/${itemId}`, { method: 'DELETE' });
    if (!response.ok) {
        throw new Error('Menu item delete failed');
    }
}

export function buildMenuItemPayload({ name, price, allergies, category }) {
    return {
        name: name.trim(),
        price: Number(price),
        allergies: allergies.split(',').map((allergy) => allergy.trim()).filter(Boolean),
        category,
    };
}

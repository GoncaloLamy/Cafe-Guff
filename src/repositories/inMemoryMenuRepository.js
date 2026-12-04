const initialMenu = [
    { id: '1', name: 'Burger', price: 145, allergies: ['gluten', 'æg', 'sennep'], category: 'Food' },
    { id: '2', name: 'Caesarsalat', price: 125, allergies: ['gluten', 'æg', 'fisk', 'mælk'], category: 'Food' },
    { id: '3', name: 'Dagens suppe', price: 85, allergies: ['selleri', 'mælk'], category: 'Food' },
    { id: '4', name: 'Brownie', price: 55, allergies: ['gluten', 'æg', 'mælk', 'nødder'], category: 'Dessert' },
    { id: '5', name: 'Kaffe', price: 35, allergies: [], category: 'Beverage' },
    { id: '6', name: 'Te', price: 35, allergies: [], category: 'Beverage' },
    { id: '7', name: 'Varm kakao', price: 35, allergies: ['mælk'], category: 'Beverage' },
    { id: '8', name: 'Sodavand', price: 35, allergies: [], category: 'Beverage' },
];

export default function createInMemoryMenuRepository() {
    const menuItems = initialMenu.map((item) => ({
        ...item,
        allergies: [...item.allergies],
    }));
    let nextId = 9;

    return {
        findAll: async () => menuItems,
        create: async (item) => {
            const menuItem = { id: String(nextId), ...item };
            nextId += 1;
            menuItems.push(menuItem);
            return menuItem;
        },
        update: async (id, changes) => {
            const menuItem = menuItems.find((item) => item.id === String(id));
            if (!menuItem) {
                return null;
            }
            Object.assign(menuItem, changes);
            return menuItem;
        },
        delete: async (id) => {
            const index = menuItems.findIndex((item) => item.id === String(id));
            if (index === -1) {
                return null;
            }
            return menuItems.splice(index, 1)[0];
        },
        filterValidIds: async (dishIds) => {
            const validIds = new Set(menuItems.map((item) => String(item.id)));
            return dishIds
                .filter((id) => validIds.has(String(id)))
                .map((id) => String(id));
        },
    };
}

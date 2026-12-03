export default function createInMemoryMenuRepository() {
    const menuItems = [
        { id: '1', name: 'Soup of the day', price: 65, allergies: ['milk'],beverage: false },
        { id: '2', name: 'Grilled sandwich', price: 85, allergies: ['gluten', 'milk'],beverage: false },
        { id: '3', name: 'Coffee', price: 45, allergies: ['milk', 'caffeine'],beverage: true },
        { id: '4', name: 'Tea', price: 35, allergies: ['milk','tea leaves '],beverage: true },
    ];
    let nextId = 5;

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

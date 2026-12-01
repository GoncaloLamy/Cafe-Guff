export default function createMenuService(menuRepository) {
    return {
        getMenu: async () => menuRepository.findAll(),
        createMenuItem: async (item) => menuRepository.create(item),
        updateMenuItem: async (id, item) => menuRepository.update(id, item),
        deleteMenuItem: async (id) => menuRepository.delete(id),
    };
}

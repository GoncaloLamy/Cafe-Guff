export default function createInMemoryKitchenNotificationRepository(notifications) {
    return {
        addKitchenNotification: async (notification) => {
            notifications.push({
                ...notification,
                ...(notification.dishIds ? { dishIds: [...notification.dishIds] } : {}),
            });
        },
        findKitchenNotifications: async () => notifications.map((notification) => ({
            ...notification,
            ...(notification.dishIds ? { dishIds: [...notification.dishIds] } : {}),
        })),
    };
}

import KitchenNotification from '../models/KitchenNotification.js';

function toPlainNotification(doc) {
    const notification = {
        type: doc.type,
        orderId: doc.orderId,
        table: doc.table,
    };
    if (doc.dishIds?.length) {
        notification.dishIds = [...doc.dishIds];
    }
    if (doc.dishId) {
        notification.dishId = doc.dishId;
    }
    return notification;
}

export default function createMongoKitchenNotificationRepository() {
    return {
        addKitchenNotification: async (notification) => {
            await KitchenNotification.create(notification);
        },
        findKitchenNotifications: async () => {
            const docs = await KitchenNotification.find().sort({ _id: 1 }).lean();
            return docs.map(toPlainNotification);
        },
    };
}

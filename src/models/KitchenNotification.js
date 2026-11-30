import mongoose from 'mongoose';

const kitchenNotificationSchema = new mongoose.Schema({
    type: { type: String, required: true },
    orderId: { type: String, required: true },
    table: { type: Number, required: true },
    dishIds: [String],
    dishId: String,
});

export default mongoose.model('KitchenNotification', kitchenNotificationSchema);

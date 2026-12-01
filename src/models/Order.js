import mongoose from 'mongoose';

const billSchema = new mongoose.Schema({
    tableNumber: { type: Number, required: true },
    dishIds: [String],
    price: { type: Number, required: true },
    paid: { type: Boolean, default: false },
});

const orderSchema = new mongoose.Schema({
    tableNumber: { type: Number, required: true },
    dishIds: [String],
    notes: [String],
    total: { type: Number, required: true },
    createdAt: { type: Date, required: true },
    paid: { type: Boolean, default: false },
    status: { type: String, enum: ['new', 'in_progress', 'ready', 'picked_up', 'cancelled'] },
    sentAt: Date,
    bills: [billSchema],
});

export default mongoose.model('Order', orderSchema);

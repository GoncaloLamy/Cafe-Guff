import mongoose from 'mongoose';

const billSchema = new mongoose.Schema({
    tableNumber: { type: Number, required: true },
    dishIds: [String],
    items: [{ id: String, name: String, price: Number }],
    price: { type: Number, required: true },
    paid: { type: Boolean, default: false },
    closedAt: { type: Date, default: null },
});

const orderSchema = new mongoose.Schema({
    tableNumber: { type: Number, required: true },
    dishIds: [String],
    items: [{
        id: String,
        name: String,
        price: Number,
        category: { type: String, enum: ['Food', 'Beverage', 'Dessert'], default: 'Food' },
    }],
    notes: [String],
    total: { type: Number, required: true },
    waiterId: String,
    createdAt: { type: Date, required: true },
    paid: { type: Boolean, default: false },
    status: { type: String, enum: ['new', 'in_progress', 'ready', 'picked_up', 'cancelled'] },
    sentAt: Date,
    closedAt: { type: Date, default: null },
    bills: [billSchema],
});

export default mongoose.model('Order', orderSchema);

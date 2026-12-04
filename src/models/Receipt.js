import mongoose from 'mongoose';

const receiptSchema = new mongoose.Schema({
    orderId: { type: String, required: true },
    date: { type: String, required: true },
    table: { type: Number, required: true },
    dishIds: [String],
    price: { type: Number, required: true },
    waiter: String,
});

export default mongoose.models.Receipt ?? mongoose.model('Receipt', receiptSchema);

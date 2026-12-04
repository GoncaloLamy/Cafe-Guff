import Receipt from '../models/Receipt.js';

export function createReceiptRepository() {
    return {
        save: async (receipt) => {
            const saved = await Receipt.create(receipt);
            return saved.toObject();
        },
        findAll: async () => Receipt.find({}).lean(),
        findByDateAndTable: async (date, table) => {
            const query = {};
            if (date) query.date = { $regex: `^${date}` };
            if (table) query.table = table;
            return Receipt.find(query).lean();
        },
    };
}

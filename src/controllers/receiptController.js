export default function createReceiptController(receiptService) {
    return {
        getAll: async (req, res) => {
            const receipts = await receiptService.getReceipts({
                date: req.query.date,
                table: req.query.table ? Number(req.query.table) : undefined,
            });
            return res.status(200).json(receipts);
        },
        getTodayRevenue: async (req, res) => {
            const revenue = await receiptService.getTodayRevenue();
            return res.status(200).json(revenue);
        },
    };
}

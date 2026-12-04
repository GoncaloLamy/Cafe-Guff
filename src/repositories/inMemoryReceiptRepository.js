export default function createInMemoryReceiptRepository() {
    const receipts = [];
    return {
        save: async (receipt) => {
            receipts.push(receipt);
            return receipt;
        },
        findAll: async () => [...receipts],
        findByDateAndTable: async (date, table) =>
            receipts.filter((receipt) =>
                (!date || receipt.date?.slice(0, 10) === date)
                && (!table || String(receipt.table) === String(table))),
    };
}

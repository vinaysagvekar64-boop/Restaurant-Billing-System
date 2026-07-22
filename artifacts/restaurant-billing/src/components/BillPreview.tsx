import { motion, AnimatePresence } from 'framer-motion';

type BillItem = {
  name: string;
  qty: number;
  cost: number;
  total: number;
};

type BillPreviewProps = {
  billNumber: string;
  customerName: string;
  customerContact: string;
  date: string;
  items: BillItem[];
  grandTotal: number;
  billGenerated: boolean;
};

export function BillPreview({
  billNumber,
  customerName,
  customerContact,
  date,
  items,
  grandTotal,
  billGenerated,
}: BillPreviewProps) {
  return (
    <div className="bg-card border border-card-border rounded-lg p-4 sm:p-6 shadow-lg">
      <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Bill Preview</h2>

      <AnimatePresence mode="wait">
        {!billGenerated ? (
          <motion.div
            key="placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-10 sm:py-16 text-muted-foreground text-sm"
          >
            <p data-testid="text-bill-placeholder">
              No bill generated yet. Add items and click Generate Bill.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="bill"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white text-gray-900 rounded-lg p-4 sm:p-6 md:p-8 font-mono text-xs sm:text-sm border-2 border-primary/20 overflow-x-auto"
            data-testid="container-bill-preview"
          >
            {/* Header */}
            <div className="text-center mb-4 sm:mb-6 border-b-2 border-gray-300 pb-3 sm:pb-4">
              <h3 className="text-lg sm:text-2xl font-bold mb-1 sm:mb-2">Yummy Restaurant</h3>
              <p className="text-xs">Main Street, Near Market, Indore (MP)</p>
              <p className="text-xs">Contact: +91 9876543210</p>
            </div>

            {/* Bill Info */}
            <div className="mb-4 sm:mb-6 space-y-1 text-xs">
              <div className="flex justify-between gap-2">
                <span className="font-semibold shrink-0">Bill No.:</span>
                <span data-testid="text-bill-number" className="text-right">{billNumber}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-semibold shrink-0">Customer:</span>
                <span data-testid="text-bill-customer-name" className="text-right truncate max-w-[60%]">{customerName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-semibold shrink-0">Contact:</span>
                <span data-testid="text-bill-customer-contact" className="text-right">{customerContact}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-semibold shrink-0">Date:</span>
                <span data-testid="text-bill-date" className="text-right">{date}</span>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-4 sm:mb-6 min-w-0">
              <div className="border-t-2 border-b-2 border-gray-300 py-1.5 sm:py-2 mb-1.5 sm:mb-2">
                <div className="grid grid-cols-12 gap-1 sm:gap-2 text-xs font-bold">
                  <div className="col-span-5">Item</div>
                  <div className="col-span-2 text-right">Rate</div>
                  <div className="col-span-2 text-right">Qty</div>
                  <div className="col-span-3 text-right">Total</div>
                </div>
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                {items.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="grid grid-cols-12 gap-1 sm:gap-2 text-xs"
                    data-testid={`row-bill-item-${idx}`}
                  >
                    <div className="col-span-5 truncate">{item.name}</div>
                    <div className="col-span-2 text-right">₹{item.cost.toFixed(2)}</div>
                    <div className="col-span-2 text-right">{item.qty}</div>
                    <div className="col-span-3 text-right font-semibold">
                      ₹{item.total.toFixed(2)}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Grand Total */}
            <div className="border-t-2 border-gray-300 pt-2 sm:pt-3 mb-4 sm:mb-6">
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm font-bold">Grand Total</span>
                <span className="text-base sm:text-xl font-bold text-primary" data-testid="text-bill-grand-total">
                  ₹{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs border-t-2 border-gray-300 pt-3 sm:pt-4">
              <p className="font-semibold">Thank you! Please visit again.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

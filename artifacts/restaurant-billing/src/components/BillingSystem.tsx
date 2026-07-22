import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calculator } from './Calculator';
import { BillPreview } from './BillPreview';
import { useToast } from '@/hooks/use-toast';
import { Receipt, Trash2, RotateCcw, FileDown, Plus } from 'lucide-react';

type BillItem = {
  name: string;
  qty: number;
  cost: number;
  total: number;
};

type BillMetadata = {
  billNumber: string;
  customerName: string;
  customerContact: string;
  date: string;
};

const generateBillNumber = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

const formatDate = () => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  
  return `${day}/${month}/${year} ${String(displayHours).padStart(2, '0')}:${minutes} ${ampm}`;
};

export function BillingSystem() {
  const { toast } = useToast();
  
  // Bill metadata
  const [billNumber, setBillNumber] = useState(generateBillNumber());
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [date, setDate] = useState(formatDate());
  
  // Item input fields
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState(1);
  const [itemCost, setItemCost] = useState(0);
  
  // Bill state
  const [items, setItems] = useState<BillItem[]>([]);
  const [billGenerated, setBillGenerated] = useState(false);
  
  const billPreviewRef = useRef<HTMLDivElement>(null);

  const handleAddItem = () => {
    if (!itemName.trim()) {
      toast({
        title: 'Item name required',
        description: 'Please enter an item name before adding.',
        variant: 'destructive',
      });
      return;
    }
    
    if (itemQty <= 0) {
      toast({
        title: 'Invalid quantity',
        description: 'Quantity must be greater than 0.',
        variant: 'destructive',
      });
      return;
    }
    
    if (itemCost <= 0) {
      toast({
        title: 'Invalid cost',
        description: 'Cost must be greater than 0.',
        variant: 'destructive',
      });
      return;
    }
    
    const newItem: BillItem = {
      name: itemName,
      qty: itemQty,
      cost: itemCost,
      total: itemQty * itemCost,
    };
    
    setItems([...items, newItem]);
    
    toast({
      title: 'Item added',
      description: `${itemName} added to bill.`,
    });
    
    // Clear item fields after adding
    setItemName('');
    setItemQty(1);
    setItemCost(0);
  };

  const handleClearItem = () => {
    setItemName('');
    setItemQty(1);
    setItemCost(0);
  };

  const handleReset = () => {
    setBillNumber(generateBillNumber());
    setCustomerName('');
    setCustomerContact('');
    setDate(formatDate());
    setItemName('');
    setItemQty(1);
    setItemCost(0);
    setItems([]);
    setBillGenerated(false);
    
    toast({
      title: 'Bill reset',
      description: 'Started a new bill.',
    });
  };

  const handleGenerateBill = () => {
    if (!customerName.trim()) {
      toast({
        title: 'Customer name required',
        description: 'Please enter customer name before generating bill.',
        variant: 'destructive',
      });
      return;
    }
    
    if (items.length === 0) {
      toast({
        title: 'No items',
        description: 'Please add at least one item before generating bill.',
        variant: 'destructive',
      });
      return;
    }
    
    setBillGenerated(true);
    
    toast({
      title: 'Bill generated',
      description: 'Bill is ready. You can now save it.',
    });
  };

  const handleSaveBill = () => {
    if (!billGenerated) {
      toast({
        title: 'Generate bill first',
        description: 'Please generate the bill before saving.',
        variant: 'destructive',
      });
      return;
    }
    
    const billMetadata: BillMetadata = {
      billNumber,
      customerName,
      customerContact,
      date,
    };
    
    const billText = generateBillText(billMetadata, items);
    const blob = new Blob([billText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bill_${billNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Bill saved',
      description: `Bill #${billNumber} downloaded successfully.`,
    });
  };

  const grandTotal = items.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-[1600px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Yummy Restaurant
          </h1>
          <p className="text-muted-foreground">Billing System</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Enter Details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="bg-card border border-card-border rounded-lg p-6 shadow-lg">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-primary" />
                Enter Details
              </h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="billNumber">Bill Number</Label>
                  <Input
                    id="billNumber"
                    data-testid="input-bill-number"
                    value={billNumber}
                    readOnly
                    className="bg-muted font-mono"
                  />
                </div>

                <div>
                  <Label htmlFor="customerName">Customer Name</Label>
                  <Input
                    id="customerName"
                    data-testid="input-customer-name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                  />
                </div>

                <div>
                  <Label htmlFor="customerContact">Customer Contact</Label>
                  <Input
                    id="customerContact"
                    data-testid="input-customer-contact"
                    value={customerContact}
                    onChange={(e) => setCustomerContact(e.target.value)}
                    placeholder="Enter phone number"
                    type="tel"
                  />
                </div>

                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    data-testid="input-date"
                    value={date}
                    readOnly
                    className="bg-muted font-mono text-sm"
                  />
                </div>

                <div className="border-t border-border pt-4 mt-6">
                  <h3 className="font-medium mb-4">Add Item</h3>

                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="itemName">Item Name</Label>
                      <Input
                        id="itemName"
                        data-testid="input-item-name"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="Enter item name"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="itemQty">Quantity</Label>
                        <Input
                          id="itemQty"
                          data-testid="input-item-quantity"
                          type="number"
                          min="1"
                          value={itemQty}
                          onChange={(e) => setItemQty(parseInt(e.target.value) || 1)}
                        />
                      </div>

                      <div>
                        <Label htmlFor="itemCost">Cost (₹)</Label>
                        <Input
                          id="itemCost"
                          data-testid="input-item-cost"
                          type="number"
                          min="0"
                          step="0.01"
                          value={itemCost}
                          onChange={(e) => setItemCost(parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4">
                  <Button
                    data-testid="button-add-item"
                    onClick={handleAddItem}
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                  <Button
                    data-testid="button-clear-item"
                    onClick={handleClearItem}
                    variant="secondary"
                    className="w-full"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear
                  </Button>
                  <Button
                    data-testid="button-reset-bill"
                    onClick={handleReset}
                    variant="outline"
                    className="w-full"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                  <Button
                    data-testid="button-generate-bill"
                    onClick={handleGenerateBill}
                    variant="default"
                    className="w-full"
                  >
                    <Receipt className="w-4 h-4 mr-2" />
                    Generate
                  </Button>
                  <Button
                    data-testid="button-save-bill"
                    onClick={handleSaveBill}
                    variant="default"
                    className="w-full col-span-2"
                  >
                    <FileDown className="w-4 h-4 mr-2" />
                    Save Bill
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Panels */}
          <div className="lg:col-span-2 space-y-6">
            {/* Calculator */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Calculator />
            </motion.div>

            {/* Bill Preview */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              ref={billPreviewRef}
            >
              <BillPreview
                billNumber={billNumber}
                customerName={customerName}
                customerContact={customerContact}
                date={date}
                items={items}
                grandTotal={grandTotal}
                billGenerated={billGenerated}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

function generateBillText(metadata: BillMetadata, items: BillItem[]): string {
  const grandTotal = items.reduce((sum, item) => sum + item.total, 0);
  
  let text = '';
  text += '        Yummy Restaurant\n';
  text += '    Main Street, Near Market, Indore (MP)\n';
  text += '        Contact: +91 9876543210\n';
  text += '====================================================\n';
  text += `Bill No.: ${metadata.billNumber}\n`;
  text += `Customer Name: ${metadata.customerName}\n`;
  text += `Customer Contact: ${metadata.customerContact}\n`;
  text += `Date: ${metadata.date}\n`;
  text += '====================================================\n';
  text += 'Item Name           Per Unit   Qty        Total\n';
  text += '----------------------------------------------------\n';
  
  items.forEach((item) => {
    const namePadded = item.name.padEnd(20);
    const costPadded = item.cost.toFixed(2).padStart(8);
    const qtyPadded = String(item.qty).padStart(5);
    const totalPadded = item.total.toFixed(2).padStart(12);
    text += `${namePadded}${costPadded}${qtyPadded}${totalPadded}\n`;
  });
  
  text += '----------------------------------------------------\n';
  const grandTotalPadded = grandTotal.toFixed(2).padStart(12);
  text += `Grand Total${' '.repeat(37)}${grandTotalPadded}\n`;
  text += '====================================================\n';
  text += '         Thank you! Please visit again.\n';
  
  return text;
}

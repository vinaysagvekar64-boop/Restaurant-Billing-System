import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

export function Calculator() {
  const [expression, setExpression] = useState('0');
  const [isError, setIsError] = useState(false);

  const handleButtonClick = (value: string) => {
    if (isError) {
      setIsError(false);
      if (value === '=') {
        setExpression('0');
        return;
      }
      setExpression(value);
      return;
    }

    if (value === '=') {
      try {
        // Evaluate the expression safely
        const result = evaluateExpression(expression);
        setExpression(String(result));
      } catch {
        setExpression('Error');
        setIsError(true);
      }
    } else if (value === 'C') {
      setExpression('0');
    } else {
      if (expression === '0' && value !== '.') {
        setExpression(value);
      } else {
        setExpression(expression + value);
      }
    }
  };

  const evaluateExpression = (expr: string): number => {
    // Remove any characters that aren't numbers or operators
    const sanitized = expr.replace(/[^0-9+\-*/.]/g, '');
    
    // Use Function constructor for safe evaluation (no access to scope)
    const result = new Function(`return ${sanitized}`)();
    
    if (typeof result !== 'number' || !isFinite(result)) {
      throw new Error('Invalid result');
    }
    
    return Math.round(result * 100) / 100; // Round to 2 decimal places
  };

  const buttons = [
    ['7', '8', '9', '+'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '*'],
    ['0', '.', '/', '='],
  ];

  return (
    <div className="bg-card border border-card-border rounded-lg p-4 sm:p-6 shadow-lg">
      <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Calculator</h2>
      
      <div className="bg-muted rounded-lg p-3 sm:p-4 mb-3 sm:mb-4 font-mono text-xl sm:text-2xl text-right overflow-x-auto border border-border">
        <div data-testid="text-calculator-display" className="min-h-[1.75rem] sm:min-h-[2rem]">
          {expression}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {buttons.flat().map((btn, idx) => (
          <motion.div
            key={btn}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.02 }}
          >
            <Button
              data-testid={`button-calc-${btn}`}
              onClick={() => handleButtonClick(btn)}
              variant={btn === '=' ? 'default' : 'secondary'}
              className={`w-full h-10 sm:h-12 md:h-14 text-base sm:text-lg font-semibold font-mono ${
                btn === '=' ? 'bg-primary hover:bg-primary/90' : ''
              }`}
            >
              {btn}
            </Button>
          </motion.div>
        ))}
      </div>

      <Button
        data-testid="button-calc-clear"
        onClick={() => handleButtonClick('C')}
        variant="outline"
        className="w-full mt-1.5 sm:mt-2 h-10 sm:h-12 font-semibold"
      >
        Clear
      </Button>
    </div>
  );
}

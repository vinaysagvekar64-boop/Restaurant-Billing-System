import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { BillingSystem } from '@/components/BillingSystem';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BillingSystem />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

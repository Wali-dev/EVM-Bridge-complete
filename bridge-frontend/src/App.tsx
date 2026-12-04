import Header from './components/Header';
import Footer from './components/Footer';
import AmbientBackdrop from './components/bridge/AmbientBackdrop';
import BridgeCard from './components/bridge/BridgeCard';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from './configs/config';
import { useApproveToken } from './hooks/useApproveToken';

const client = new QueryClient()

export default function App() {



  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={client}>
        <div className="leather-canvas bg-surface font-body-md text-on-surface antialiased selection:bg-tertiary-container selection:text-on-tertiary-container min-h-screen flex flex-col">
          <Header />
          <main className="w-full pt-28 pb-16 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 relative">
            <AmbientBackdrop />
            <div className="w-full max-w-[480px] relative z-10 flex flex-col gap-4">
              <BridgeCard />

            </div>
          </main>
          <Footer />
        </div>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

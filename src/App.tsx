"use client";

import { useState } from "react";
import { WagmiProviders } from "./providers/WagmiProvider";
import { WalletConnection } from "./components/WalletConnection";
import { Portfolio } from "./components/Portfolio";
import { AddTokenModal } from "./components/AddTokenModal";

function AppContent() {
  const [isAddTokenModalOpen, setIsAddTokenModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-md flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
            >
              <rect width="28" height="28" rx="8" fill="#A9E851" />
              <path d="M6 6L19 9.5L22 22H6V6Z" fill="#18181B" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold">Token Portfolio</h1>
        </div>
        <div>
          <WalletConnection />
        </div>
      </header>

      <main className="container mx-auto px-6 pb-12 max-w-7xl">
        <Portfolio onAddToken={() => setIsAddTokenModalOpen(true)} />
      </main>

      <AddTokenModal
        isOpen={isAddTokenModalOpen}
        onClose={() => setIsAddTokenModalOpen(false)}
      />
    </div>
  );
}

function App() {
  return (
    <WagmiProviders>
      <AppContent />
    </WagmiProviders>
  );
}

export default App;

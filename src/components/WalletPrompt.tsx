"use client"

import { ConnectButton } from "@rainbow-me/rainbowkit"
import { Wallet, Shield, Zap } from "lucide-react"

export function WalletPrompt() {
  return (
    <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-4 md:p-6">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Wallet className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg md:text-xl font-semibold">Connect Your Wallet</h3>
          </div>
          <p className="text-muted-foreground mb-4 text-sm md:text-base">
            Connect your crypto wallet to unlock the full potential of your portfolio tracking experience.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <span>Secure & Private</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span>Real-time Sync</span>
            </div>
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-primary" />
              <span>Multi-chain Support</span>
            </div>
          </div>
        </div>
        <div className="flex-shrink-0 w-full md:w-auto">
          <ConnectButton />
        </div>
      </div>
    </div>
  )
}

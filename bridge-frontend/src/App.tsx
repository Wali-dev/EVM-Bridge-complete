
import { useAccount, useConnect, useDisconnect, WagmiProvider } from 'wagmi'

import { config } from './config'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TotalSupply } from './helpers/TotalSupply'
import AllowUSDT from './helpers/AllowUSDT'

const client = new QueryClient()

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={client}>
        <ConnectWallet />
      </QueryClientProvider>
    </WagmiProvider>
  )
}

function ConnectWallet() {
  const { connectors, connect, isPending, error } = useConnect()
  const { address, isConnected } = useAccount()
  const { disconnect } = useDisconnect()

  if (isConnected && address) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        You are connected: {address}
        <button onClick={() => disconnect()}>Disconnect</button>
        {/* <TotalSupply /> */}
        <AllowUSDT />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      {connectors.map((connector) => (
        <div key={connector.uid}>
          <button
            onClick={() => connect({ connector })}
            disabled={isPending}
          >
            {isPending
              ? 'Connecting...'
              : `Connect via ${connector.name}`}
          </button>
        </div>
      ))}

      {error && (
        <div >
          {error.message}
        </div>
      )}
    </div>
  )
}

export default App

import { createConfig, http } from 'wagmi'
import { sepolia, celoSepolia } from 'wagmi/chains'
import { injected } from 'wagmi/connectors'

export const config = createConfig({
    chains: [sepolia, celoSepolia],
    connectors: [
        injected(),
    ],
    transports: {
        [sepolia.id]: http(import.meta.env.VITE_ETH_SEPOLIA_RPC_URL),
        [celoSepolia.id]: http(import.meta.env.VITE_CELO_SEPOLIA_RPC_URL),
    },
})
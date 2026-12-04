# EVM Bridge

> ### 🚀 Live Demo
> **[Open the EVM Bridge app →](https://evm-bridge-complete-mfuu.vercel.app/)**

A small cross-chain bridge project that moves test tokens between two EVM
networks: **Ethereum Sepolia** and **Celo Sepolia**.

You can think of it as a transfer desk between two chains. A user drops tokens
on one side, and the system arranges for the matching tokens to appear on the
other side. This is a learning / prototype project built on test networks — it
is not audited and should not be used with real funds.

---

## Preview

<p align="center">
  <img src="docs/screenshots/bridge-amount.png" alt="EVM Bridge interface with an amount entered" width="720" />
</p>

<p align="center">
  <em>The bridge screen, showing the selected tokens, exchange rate, and estimated time.</em>
</p>

| Wallet connection | Mobile view |
| :---: | :---: |
| <img src="docs/screenshots/bridge-wallet-connect.png" alt="Connect wallet dialog" width="460" /> | <img src="docs/screenshots/bridge-mobile.png" alt="EVM Bridge on mobile" width="230" /> |

---

The project has three parts:

| Part | Folder | What it does |
| --- | --- | --- |
| Smart contracts | `contracts/` | Hold, mint, burn, and release the bridge tokens on both chains |
| Backend | `orcastrating-backend/` | Watches both chains for bridge activity and releases tokens on the other side |
| Frontend | `bridge-frontend/` | The website where a user connects a wallet and starts a bridge transfer |

---

## The big picture

```
        Ethereum Sepolia                              Celo Sepolia
   ┌──────────────────────┐                     ┌──────────────────────┐
   │  CORN token          │                     │  CCORN token         │
   │  BridgeETH contract  │                     │  BridgeCELO contract │
   └──────────┬───────────┘                     └──────────┬───────────┘
              │                                            │
              │            Bridge backend                  │
              └───────────────  indexer  ──────────────────┘
                          + Redis job queue
                          + MongoDB records
```

1. A user locks (or burns) tokens on one chain.
2. The backend notices that event.
3. The backend records the transfer and asks the contract on the other chain
   to release (or mint) the matching amount.
4. The user receives the tokens on the other side.

The backend keeps a queue and a database so that a transfer is processed once,
in order, and can be retried safely.

---

## The tokens

There are two test tokens, one per chain:

- **CORN** — lives on Ethereum Sepolia.
- **CCORN** — lives on Celo Sepolia.

They represent the same value on two different chains. Moving from one chain to
the other means locking the original token on one side and unlocking/minting
the matching token on the other side.

The token contracts are simple ERC-20 tokens with owner-controlled minting.

---

## The contracts (`contracts/`)

Written in Solidity and built with [Foundry](https://book.getfoundry.sh/).

- `Corn.sol` — the CORN token on Ethereum. Only the owner can mint.
- `CCorn.sol` — the CCORN token on Celo. Can be minted and burned.
- `BridgeETH.sol` — the Ethereum-side bridge.
  - `lock(...)` takes CORN from a user and holds it in the contract.
  - `unlock(...)` releases locked CORN to a user who has a pending balance.
  - `burnedOnOtherSide(...)` lets the bridge owner credit a user after they
    burned tokens on the other chain.
- `BridgeCELO.sol` — the Celo-side bridge.
  - `burn(...)` burns CCORN on Celo.
  - `mint(...)` issues CCORN to a user with a pending balance.
  - `depositHappnedOnOtherSide(...)` lets the bridge owner credit a user after
    they locked tokens on the other chain.

In short: **lock on Ethereum, burn on Celo; then the reverse directions use
unlock and mint.** The `pendingBalance` record on each contract is what keeps
track of who is owed tokens.

Tests live in `contracts/test/` and cover locking, crediting, minting, and
burning.

---

## The backend (`orcastrating-backend/`)

A Node.js + TypeScript service with two jobs:

**1. Indexer**

The indexer reads bridge events from both chains. It remembers the last block it
processed for each network in MongoDB, so it can restart without missing or
repeating events. New events are placed on a Redis-backed queue (`bull`).

**2. Processor / API**

The queue processor handles one transfer at a time:

- It checks MongoDB to make sure the same transaction hash is not processed
  twice.
- It allocates a nonce per network.
- It sends the release transaction on the destination chain and marks the
  transfer as done.

There is also a small Express API with endpoints such as:

- `GET /` — health check.
- `POST /api/v1/redeem/eth`
- `POST /api/v1/redeem/celo`

These endpoints accept encoded log data and trigger a transfer on the
corresponding chain.

The backend uses:

- **ethers** and **web3** to talk to the chains and decode events.
- **MongoDB / Mongoose** to store scan progress, nonces, and transfer records.
- **Redis / Bull** to queue transfers.
- **Express** for the HTTP API.

---

## The frontend (`bridge-frontend/`)

A React + TypeScript app built with Vite and styled with Tailwind CSS.

**Deployed app:** <https://evm-bridge-complete-mfuu.vercel.app/>

It provides:

- Wallet connection (via **wagmi** / **viem**, using the browser's injected
  wallet).
- A bridge card with a "From" amount, a "To" amount, and a swap button.
- An approve step so the bridge contract can spend the selected token.
- A transaction summary showing the exchange rate, fee, and estimated time.
- Support for the two test networks (Sepolia and Celo Sepolia).

The main flow lives in `src/hooks/useBridge.ts` and `src/hooks/useApproveToken.ts`.
The UI pieces are under `src/components/bridge/`.

---

## Repository layout

```
EVM_Bridge/
├── contracts/                 # Solidity contracts, Foundry config, tests
│   ├── src/
│   ├── test/
│   └── foundry.toml
├── orcastrating-backend/      # Indexer, queue processor, Express API
│   └── src/
│       ├── index.ts
│       ├── indexer.ts
│       ├── abi.ts
│       └── transaction.schema.ts
├── bridge-frontend/           # React + Vite bridge UI
│   └── src/
└── docs/
    └── screenshots/           # Images used in this README
```

---

## Running it locally

### 1. Contracts

Install [Foundry](https://book.getfoundry.sh/getting-started/installation), then:

```bash
cd contracts
forge build
forge test
```

### 2. Backend

You need Node.js, a running MongoDB instance, and a running Redis instance.
Create a `.env` file inside `orcastrating-backend/` with the values below, then:

```bash
cd orcastrating-backend
npm install
npm run dev
```

Required environment variables:

```env
PORT=3000
ETH_RPC=...
CELO_RPC=...
PK=...                              # wallet used to send release transactions
MONGO_URI=mongodb://localhost:27017/evm-bridge
REDIS_URL=redis://localhost:6379
BRIDGE_CONTRACT_ADDRESS_ETH=...
BRIDGE_CONTRACT_ADDRESS_CELO=...
TESTTOKEN_ETH=...
TESTTOKEN_CELO=...
TOKEN_ADDRESS_CORN=...
TOKEN_ADDRESS_CCORN=...
```

### 3. Frontend

Create a `.env` file inside `bridge-frontend/` with:

```env
VITE_ETH_SEPOLIA_RPC_URL=...
VITE_CELO_SEPOLIA_RPC_URL=...
VITE_BACKEND_URL=http://localhost:3000
VITE_CORN_CONTRACT_ADDRESS=...
VITE_CCORN_CONTRACT_ADDRESS=...
VITE_CONTRACT_OWNER_ADDRESS=...     # address approved to spend the tokens
```

Then:

```bash
cd bridge-frontend
npm install
npm run dev
```

Open the local URL printed by Vite, connect a wallet that is set to Sepolia or
Celo Sepolia, and use the bridge card.

---

## Good to know

- This is a **testnet prototype**, not production software. Contracts are not
  audited and are missing safety features you would expect in a real bridge.
- The frontend, backend, and contracts are all present, but the project is still
  a work in progress — parts of the end-to-end transfer flow are still being
  connected, and some event/function names may not match between the contracts
  and the backend yet.
- The backend holds a private key in its environment to send transactions.
  Never use a wallet with real funds for this.
- The backend folder name, `orcastrating-backend`, is a misspelling of
  "orchestrating backend" — that is the job it does: coordinating work between
  the two chains.

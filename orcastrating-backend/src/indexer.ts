import { Contract, JsonRpcProvider, Wallet, Interface } from "ethers";
import Bull from "bull";
import dotenv from "dotenv";

import { ABI } from "./abi.js";
import { NetworkStatusModel, NonceModel, TransactionDataModel } from "./transaction.schema.js";
import mongoose from "mongoose";

dotenv.config();

type Network = "ETH" | "CELO";


interface BridgeJob {
    txhash: string;
    tokenAddress: string;
    amount: string;
    sender: string;
    network: Network;
}


const providerETH = new JsonRpcProvider(process.env.ETH_RPC);
const providerCELO = new JsonRpcProvider(process.env.CELO_RPC);

const contractETH = new Contract(
    process.env.BRIDGE_CONTRACT_ADDRESS_ETH!,
    ABI,
    providerETH
);
const contractCELO = new Contract(
    process.env.BRIDGE_CONTRACT_ADDRESS_CELO!,
    ABI,
    providerCELO
);

// Redis config
const redisConfig = {
    redis: process.env.REDIS_URL,
};

const bridgeQueue = new Bull<BridgeJob>("bridgeQueue", redisConfig);

const bridgeInterface = new Interface(ABI);

// const listenToBridgeEvents = async (
//     provider: JsonRpcProvider,
//     contract: Contract,
//     network: Network
// ) => {
//     let lastProcessedBlock = await NetworkStatusModel.findOne({ network });
//     const latestBlock = await provider.getBlockNumber();

//     if (!lastProcessedBlock) {
//         lastProcessedBlock = await NetworkStatusModel.create({
//             network,
//             lastProcessedBlock: latestBlock,
//         });
//     }

//     if (lastProcessedBlock?.lastProcessedBlock >= latestBlock) {
//         return;
//     }

//     const filter = contract.filters.Lock!();
//     const logs = await provider.getLogs({
//         ...filter,
//         fromBlock: lastProcessedBlock.lastProcessedBlock + 1,
//         toBlock: "latest",
//     });

//     // Queue one event at a time so jobs are enqueued in block order.
//     for (const log of logs) {
//         const parsedLog = bridgeInterface.parseLog(log);

//         if (parsedLog) {
//             const txhash = log.transactionHash;
//             const tokenAddress = parsedLog.args[0].toString();
//             const amount = parsedLog.args[1].toString();
//             const sender = parsedLog.args[2].toString();

//             await bridgeQueue.add({
//                 txhash: txhash.toLowerCase(),
//                 tokenAddress,
//                 amount,
//                 sender,
//                 network,
//             });
//         }
//     }

//     await NetworkStatusModel.updateOne(
//         { network },
//         { $set: { lastProcessedBlock: latestBlock } }
//     );
// };

// Process a single job at a time, so one transaction finishes before the next begins.


const listenToBridgeEvents = async (
    provider: JsonRpcProvider,
    contract: Contract,
    network: Network
) => {
    let lastProcessedBlock = await NetworkStatusModel.findOne({ network });
    const latestBlock = await provider.getBlockNumber();

    if (!lastProcessedBlock) {
        lastProcessedBlock = await NetworkStatusModel.create({
            network,
            lastProcessedBlock: latestBlock,
        });
    }

    if (lastProcessedBlock.lastProcessedBlock >= latestBlock) {
        return;
    }

    const filter = contract.filters.Lock!();
    const batchSize = 10;

    let fromBlock = lastProcessedBlock.lastProcessedBlock + 1;

    while (fromBlock <= latestBlock) {
        const toBlock = Math.min(
            fromBlock + batchSize - 1,
            latestBlock
        );

        const logs = await provider.getLogs({
            ...filter,
            fromBlock,
            toBlock,
        });

        // Queue events in block order
        for (const log of logs) {
            const parsedLog = bridgeInterface.parseLog(log);

            if (parsedLog) {
                const txhash = log.transactionHash;
                const tokenAddress = parsedLog.args[0].toString();
                const amount = parsedLog.args[1].toString();
                const sender = parsedLog.args[2].toString();

                await bridgeQueue.add({
                    txhash: txhash.toLowerCase(),
                    tokenAddress,
                    amount,
                    sender,
                    network,
                });
            }
        }

        // Update checkpoint after successfully queuing this batch
        await NetworkStatusModel.updateOne(
            { network },
            { $set: { lastProcessedBlock: toBlock } }
        );

        fromBlock = toBlock + 1;
    }
};

bridgeQueue.process(1, async (job) => {
    const { txhash, tokenAddress, amount, sender, network } = job.data;

    let transaction = await TransactionDataModel.findOne({ txHash: txhash });

    if (!transaction) {
        const nonceRecord = await NonceModel.findOneAndUpdate(
            { network },
            { $inc: { nonce: 1 } },
            { upsert: true, new: true }
        );

        if (!nonceRecord) {
            throw new Error(`Could not allocate a nonce for network ${network}`);
        }

        transaction = await TransactionDataModel.create({
            txHash: txhash,
            tokenAddress,
            amount,
            sender,
            network,
            isDone: false,
            nonce: nonceRecord.nonce,
        });
    }

    if (transaction.isDone) {
        return { success: true, message: "Transaction already processed" };
    }

    await transferToken(network === "ETH", amount, sender, transaction.nonce);
    await TransactionDataModel.updateOne(
        { txHash: txhash },
        { $set: { isDone: true } }
    );

    return { success: true };
});

const transferToken = async (
    isETH: boolean,
    amount: string,
    sender: string,
    nonce: number
) => {
    const RPC = !isETH ? process.env.ETH_RPC : process.env.CELO_RPC;
    const pk = process.env.PK!;
    const contractAddress = !isETH
        ? process.env.BRIDGE_CONTRACT_ADDRESS_ETH!
        : process.env.BRIDGE_CONTRACT_ADDRESS_CELO!;

    const provider = new JsonRpcProvider(RPC);
    const wallet = new Wallet(pk, provider);
    const contractInstance = new Contract(contractAddress, ABI, wallet);

    const testToken = !isETH
        ? process.env.TESTTOKEN_ETH!
        : process.env.TESTTOKEN_CELO!;

    const tx = await contractInstance.redeem!(testToken, sender, amount, nonce);
    await tx.wait();
};

// Scan both chains back-to-back instead of on a fixed polling interval.
// Each network finishes before the next one starts, and the loop only advances
// once the previous scan (and its queued work) has completed.
const startBridgeScanner = () => {
    const networks = [
        { provider: providerETH, contract: contractETH, network: "ETH" as Network },
        {
            provider: providerCELO,
            contract: contractCELO,
            network: "CELO" as Network,
        },
    ];

    void (async () => {
        for (; ;) {
            for (const { provider, contract, network } of networks) {
                try {
                    await listenToBridgeEvents(provider, contract, network);
                } catch (error) {
                    console.error(`[${network}] Failed to scan bridge events:`, error);
                    // Brief pause only on failure so a transient RPC error
                    // doesn't spin the process into a tight error loop.
                    await new Promise((resolve) => setTimeout(resolve, 1000));
                }
            }
        }
    })();
};

const main = async () => {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to MongoDB");

    startBridgeScanner();
};

main().catch((error) => {
    console.error("Failed to start bridge service:", error);
    process.exit(1);
});

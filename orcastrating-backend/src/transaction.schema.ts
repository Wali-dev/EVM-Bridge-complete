import mongoose, { Schema } from "mongoose";

type Network = "ETH" | "CELO";

interface NetworkStatus {
    network: Network;
    lastProcessedBlock: number;
}

interface NonceRecord {
    network: Network;
    nonce: number;
}

interface TransactionData {
    txHash: string;
    tokenAddress: string;
    amount: string;
    sender: string;
    network: Network;
    isDone: boolean;
    nonce: number;
}

const networkStatusSchema = new Schema<NetworkStatus>({
    network: { type: String, required: true, unique: true, enum: ["ETH", "CELO"] },
    lastProcessedBlock: { type: Number, required: true },
});

const nonceSchema = new Schema<NonceRecord>({
    network: { type: String, required: true, unique: true, enum: ["ETH", "CELO"] },
    nonce: { type: Number, required: true, default: 0 },
});

const transactionDataSchema = new Schema<TransactionData>({
    txHash: { type: String, required: true, unique: true },
    tokenAddress: { type: String, required: true },
    amount: { type: String, required: true },
    sender: { type: String, required: true },
    network: { type: String, required: true, enum: ["ETH", "CELO"] },
    isDone: { type: Boolean, required: true, default: false },
    nonce: { type: Number, required: true },
});

export const NetworkStatusModel = mongoose.model<NetworkStatus>(
    "NetworkStatus",
    networkStatusSchema
);
export const NonceModel = mongoose.model<NonceRecord>("Nonce", nonceSchema);
export const TransactionDataModel = mongoose.model<TransactionData>(
    "TransactionData",
    transactionDataSchema
);

import {
    useWriteContract,
    useWaitForTransactionReceipt
} from "wagmi";

import { parseUnits, type Address } from "viem";


export function useApproveToken(isCelo: boolean) {
    const {
        writeContract,
        data: hash,
        isPending,
        error
    } = useWriteContract();

    const {
        isLoading: isConfirming,
        isSuccess
    } = useWaitForTransactionReceipt({
        hash
    });

    const approve = (spender: Address, amount: string) => {
        writeContract({
            address: isCelo
                ? import.meta.env.VITE_CCORN_CONTRACT_ADDRESS
                : import.meta.env.VITE_CORN_CONTRACT_ADDRESS,
            abi: [{
                type: "function",
                name: "approve",
                inputs: [
                    { name: "spender", type: "address" },
                    { name: "value", type: "uint256" }
                ],
                outputs: [{ name: "", type: "bool" }],
                stateMutability: "nonpayable"
            }],
            functionName: "approve",
            args: [
                spender,
                parseUnits(amount, 6)
            ]
        });


    };

    return {
        approve,
        hash,
        isPending,
        isConfirming,
        isSuccess,
        error
    };
}

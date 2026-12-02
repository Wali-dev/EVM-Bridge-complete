
import type { Address } from "viem";
import { useAccount, useWriteContract } from "wagmi";

const AllowUSDT = () => {
    const { data, writeContract } = useWriteContract();
    const address = "0x18d508f5c4BD3BD36B3aDCD1085a517F388FB518"

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!address) return;

        const formData = new FormData(event.currentTarget);
        const amount = formData.get("amount") as string;

        writeContract({
            address: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
            abi: [{
                "constant": false,
                "inputs": [{
                    "name": "_spender",
                    "type": "address"
                },
                { "name": "_value", "type": "uint256" }],
                "name": "approve",
                "outputs": [],
                "payable": false,
                "stateMutability": "nonpayable",
                "type": "function"
            }],
            functionName: "approve",
            args: [address, BigInt(amount * 1000000)]
        });
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <form className="flex flex-col items-center gap-4" onSubmit={submit}>
                <input name="amount" required />
                <button type="submit">Approve</button>
                {data && <div>Transaction Hash: {data}</div>}
            </form>
        </div>
    );
};

export default AllowUSDT;

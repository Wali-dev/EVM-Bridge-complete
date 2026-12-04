
// import { formatEther } from "viem";
// import { useAccount, useReadContract } from "wagmi";

// export function fetchBalance(isCorn: boolean) {

//     const { address } = useAccount();
//     const { data, isLoading, error } = useReadContract({
//         address: isCorn
//             ? import.meta.env.VITE_CORN_CONTRACT_ADDRESS
//             : import.meta.env.VITE_CCORN_CONTRACT_ADDRESS,
//         abi: [
//             {
//                 type: "function",
//                 name: "balanceOf",
//                 inputs: [
//                     { name: "account", type: "address", internalType: "address" }
//                 ],
//                 outputs: [
//                     { name: "", type: "uint256", internalType: "uint256" }
//                 ],
//                 stateMutability: "view"
//             }
//         ],
//         functionName: "balanceOf",
//         args: [address]
//     });
//     return {
//         balance: data !== undefined ? formatEther(data) : null,
//         isLoading,
//         error
//     }
// }
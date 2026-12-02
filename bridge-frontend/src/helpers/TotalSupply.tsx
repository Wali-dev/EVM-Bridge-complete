import { useReadContract } from "wagmi"

export function TotalSupply() {
    const { data, isLoading, error } = useReadContract({
        address: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
        abi: [
            {
                "constant": true, "inputs": [], "name": "totalSupply", "outputs": [{ "name": "", "type": "uint256" }], "payable": false, "stateMutability": "view", "type": "function"
            }

        ], functionName: 'totalSupply'
    })
    if (isLoading) return <div>Loading...</div>
    return (<>Total supply: {data?.toString()}</>)
}
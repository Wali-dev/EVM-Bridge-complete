import axios from "axios";

axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

export const redeemOnCelo = async (address: string, amount: string) => {
    const response = await axios.post("/api/v1/redeem/celo", { address, amount });
    return response;
}

export const redeemOnEth = async (address: string, amount: string) => {
    const response = await axios.post("/api/v1/redeem/eth", { address, amount });
    return response;
}
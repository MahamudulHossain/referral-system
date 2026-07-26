import api from "./axios";

export const getReferrals = async () => {
    const { data } = await api.get("/referrals");
    return data.data;
};

export const getReferral = async (id: string) => {
    const { data } = await api.get(`/referrals/${id}`);
    return data.data;
};
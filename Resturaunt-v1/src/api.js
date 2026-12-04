const configuredApiUrl = import.meta.env.VITE_API_URL;
const developmentApiUrl = import.meta.env.DEV ? "http://localhost:5000" : "";

export const API_URL = (configuredApiUrl || developmentApiUrl).replace(/\/+$/, "");

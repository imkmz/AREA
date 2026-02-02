import axios from "axios";
import { API_BASE_URL } from "../config";

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

export const getAboutData = async () => {
  try {
    console.log("Fetching /about.json...");
    const response = await axios.get(`${API_BASE_URL}/about.json`);
    console.log("About data received:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching about data:", error);
    throw error;
  }
};

export default apiClient;

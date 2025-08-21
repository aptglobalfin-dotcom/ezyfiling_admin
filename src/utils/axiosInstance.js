import axios from "axios";
import CryptoJS from "crypto-js";

const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

const isProduction =  true || process.env.REACT_APP_NODE_ENV === "production" || false;


// AES Key setup
const keyString = process.env.REACT_APP_AES_KEY;
const aesKey = CryptoJS.SHA256(keyString);

// Token Getter
const getToken = () => localStorage.getItem("accessToken");

// Encrypt Function
const encrypt = (data) => {

  if (!isProduction) return data;

  if(typeof data === "string" && data?.includes("encrypted")){
    return data
  }

  try {
    const iv = CryptoJS.lib.WordArray.random(16);
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), aesKey, {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    const payload = {
      data: encrypted.toString(),
      iv: CryptoJS.enc.Base64.stringify(iv),
    };

    return { encrypted: btoa(JSON.stringify(payload)) };
  } catch (error) {
    console.error("Encryption Error:", error);
    return null;
  }
};

// Decrypt Function
const decrypt = (encryptedString) => {
  if (!isProduction) return encryptedString;

  try {
    const decodedPayload = atob(encryptedString);
    const payload = JSON.parse(decodedPayload);

    const ivWordArray = CryptoJS.enc.Base64.parse(payload.iv);
    const encryptedData = payload.data;

    const decrypted = CryptoJS.AES.decrypt(encryptedData, aesKey, {
      iv: ivWordArray,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedText);
  } catch (error) {
    console.error("Decryption Error:", { error, encryptedString });
    return null;
  }
};

// Refresh Token Function
const refreshAccessToken = async () => {
  try {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return null;

    const response = await axiosInstance.post(
      `/api/v1/organization/auth/refresh`,
      {
        refreshToken: refreshToken,
      }
    );

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
      response.data.data;

    return { newAccessToken, newRefreshToken };
  } catch (error) {
    console.error("Error refreshing access token", error);
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.reload();
    }
    return null;
  }
};

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const isFormData = config.data instanceof FormData;
    const isJson = config.headers["Content-Type"]?.includes("application/json");

    if (config.data && isJson && !isFormData) {
      const encryptedPayload = encrypt(config.data);
      if (isProduction && encryptedPayload) {
        config.data = encryptedPayload;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  async (response) => {
    const contentType = response.headers["content-type"] || "";
    if (
      isProduction &&
      response.data?.encrypted &&
      contentType.includes("application/json")
    ) {
      const decryptedData = decrypt(response.data.encrypted);
      if (decryptedData) {
        response.data = decryptedData;
      } else {
        console.error("Failed to decrypt response.");
      }
    }
    return response;
  },
  async (error) => {
    if (error.response) {
      const status = error.response.status;
      const originalRequest = error.config;
  
      // 🔓 Decrypt error response if needed
      if (
        isProduction &&
        error.response.data?.encrypted &&
        error.response.headers["content-type"]?.includes("application/json")
      ) {
        const decryptedError = decrypt(error.response.data.encrypted);
        if (decryptedError) {
          error.response.data = decryptedError;
        } else {
          console.error("Failed to decrypt error response.");
        }
      }
  
      if (status === 511) {
        console.warn("Access token expired, trying to refresh...");
  
        const tokens = await refreshAccessToken();
        if (tokens?.newAccessToken) {
          localStorage.setItem("accessToken", tokens.newAccessToken);
          localStorage.setItem("refreshToken", tokens.newRefreshToken);
  
          originalRequest.headers.Authorization = `Bearer ${tokens.newAccessToken}`;
          return axiosInstance(originalRequest);
        }
      }
  
      // Optional: Handle other status codes
      // if (status === 403) window.location.href = "/unauthorized";
      // else if (status === 500) window.location.href = "/error";
      // else if (status === 404) console.error("404: Not Found");
  
    } else if (error.request) {
      console.error("Network error, no response.");
    } else {
      console.error("Request setup error:", error.message);
    }
  
    return Promise.reject(error);
  }
  
);

export default axiosInstance;

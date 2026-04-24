import axios from 'axios';
import {GoogleSignin} from '@react-native-google-signin/google-signin';


const axiosClient = axios.create({
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});


// ─── Request Interceptor ───────────────────────────────────────────────────
// Automatically attaches the Google access token to every request
axiosClient.interceptors.request.use(
  async (config) => {
    
    try {
      const tokens = await GoogleSignin.getTokens();

      if (tokens?.accessToken) {
        config.headers.Authorization = `Bearer ${tokens.accessToken}`;
      }
    
    } catch {
  
      // Token unavailable — try silent sign-in once
      try {

        await GoogleSignin.signInSilently();
        
        const tokens = await GoogleSignin.getTokens();
        
        if (tokens?.accessToken) {
          config.headers.Authorization = `Bearer ${tokens.accessToken}`;
        }
      
      } 
      catch (silentError) {
      
        console.warn(
          'Silent sign-in failed in request interceptor:',
          silentError.message,
        );
      
      }
  
    }

    return config;
  
  },
  (error) => Promise.reject(error),
);


// ─── Response Interceptor ──────────────────────────────────────────────────
// Normalizes all API errors into a single consistent Error object
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {

    const status = error.response?.status;
    const apiMessage = error.response?.data?.error?.message;

    if (status === 401) {
      
      // Token expired — attempt silent refresh once and retry
      try {

        await GoogleSignin.signInSilently();

        const tokens = await GoogleSignin.getTokens();

        if (tokens?.accessToken) {
          // Retry the original request with the new token
          error.config.headers.Authorization = `Bearer ${tokens.accessToken}`;
          return axiosClient.request(error.config);
        }

      } 
      catch {
        return Promise.reject(
          new Error('Session expired. Please sign in again.'),
        );
      }

    }

    if (status === 403) {
      return Promise.reject(
        new Error(
          apiMessage ||
            'You do not have permission to perform this action.',
        ),
      );
    }

    if (status === 404) {
      return Promise.reject(
        new Error(apiMessage || 'The requested resource was not found.'),
      );
    }

    if (status === 429) {
      return Promise.reject(
        new Error('Too many requests. Please wait a moment and try again.'),
      );
    }

    if (status >= 500) {
      return Promise.reject(
        new Error('Google server error. Please try again later.'),
      );
    }

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(
        new Error('Request timed out. Check your internet connection.'),
      );
    }

    return Promise.reject(
      new Error(apiMessage || error.message || 'Something went wrong.'),
    );
  },
);


export default axiosClient;

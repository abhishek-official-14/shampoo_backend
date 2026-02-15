// src/config/shiprocket.js
const axios = require('axios');

let shiprocketToken = process.env.SHIPROCKET_TOKEN;

const shiprocket = axios.create({
  baseURL: 'https://apiv2.shiprocket.in/v1/external',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${shiprocketToken}`
  }
});

// Function to refresh token if expired
const refreshShiprocketToken = async () => {
  try {
    const response = await axios.post('https://apiv2.shiprocket.in/v1/external/auth/login', {
      email: process.env.SHIPROCKET_EMAIL,
      password: process.env.SHIPROCKET_PASSWORD
    });
    
    shiprocketToken = response.data.token;
    shiprocket.defaults.headers.Authorization = `Bearer ${shiprocketToken}`;
    
    console.log('Shiprocket token refreshed');
  } catch (error) {
    console.error('Error refreshing shiprocket token:', error.message);
  }
};

module.exports = { shiprocket, refreshShiprocketToken };
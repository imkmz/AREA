import axios from 'axios';

export async function getBitcoinPrice(): Promise<number> {
  try {
    console.log('₿ Fetching Bitcoin price from CoinGecko API...');
    
    const apiKey = process.env.COINGECKO_API_KEY;
    if (!apiKey) {
      console.warn('⚠️ COINGECKO_API_KEY not set, using public API (rate limited)');
    }

    const headers = apiKey ? {
      'x-cg-pro-api-key': apiKey,
      'Accept': 'application/json'
    } : {
      'Accept': 'application/json'
    };

    const response = await axios.get(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd',
      { headers }
    );

    const price = response.data.bitcoin.usd;
    console.log(`₿ Current Bitcoin price: $${price.toLocaleString()}`);
    
    return price;
  } catch (error: any) {
    console.error('❌ Error fetching Bitcoin price:', error.message);
    if (error.response) {
      console.error('📋 API Response:', error.response.status, error.response.data);
    }
    throw error;
  }
}

export function checkBitcoinThreshold(
  currentPrice: number,
  lastPrice: number | null,
  threshold: number,
  triggerType: 'above' | 'below'
): boolean {
  if (triggerType === 'above') {
    return lastPrice === null ? currentPrice >= threshold : lastPrice < threshold && currentPrice >= threshold;
  } else {
    return lastPrice === null ? currentPrice <= threshold : lastPrice > threshold && currentPrice <= threshold;
  }
}
import { config } from 'dotenv';
config({ path: '.env.local' });

const basketId = crypto.randomUUID();
const url = 'http://localhost:3000/api/basket';
const body = JSON.stringify({ gameId: '1', quantity: 1 });
const headers = {
  'Content-Type': 'application/json',
  'X-Basket-Id': basketId,
};

console.log('Testing POST to', url);
console.log('Headers:', headers);
console.log('Body:', body);

try {
  const response = await fetch(url, {
    method: 'POST',
    headers,
    body,
  });
  
  console.log('Response status:', response.status);
  const text = await response.text();
  console.log('Response body:', text);
  
  if (!response.ok) {
    console.error('Request failed');
    process.exit(1);
  }
} catch (error) {
  console.error('Fetch error:', error);
  process.exit(1);
}
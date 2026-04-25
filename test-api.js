async function test() {
  const basketId = '8211dab7-a57b-4fdf-a800-0a1a96a0a041';
  const gameId = '1';
  const quantity = 1;
  
  const response = await fetch('http://localhost:3000/api/basket', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Basket-Id': basketId,
    },
    body: JSON.stringify({ gameId, quantity }),
  });
  
  console.log('Status:', response.status);
  console.log('Headers:', Object.fromEntries(response.headers.entries()));
  const text = await response.text();
  console.log('Body:', text);
}

test().catch(console.error);
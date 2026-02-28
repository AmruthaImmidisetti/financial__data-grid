const fs = require('fs');
const path = require('path');

const TOTAL = 1000000;

const merchants = ['Amazon', 'Flipkart', 'TechCorp', 'Walmart', 'Apple'];
const categories = ['Shopping', 'Food', 'Travel', 'Bills', 'Other'];
const statuses = ['Completed', 'Pending', 'Failed'];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const outputPath = path.join(__dirname, '../public/transactions.json');
const stream = fs.createWriteStream(outputPath);

stream.write('[\n');

for (let i = 1; i <= TOTAL; i++) {
  const record = {
    id: i,
    date: new Date(Date.now() - Math.random() * 1e12).toISOString(),
    merchant: randomItem(merchants),
    category: randomItem(categories),
    amount: +(Math.random() * 1000).toFixed(2),
    status: randomItem(statuses),
    description: `Transaction ${i}`
  };

  stream.write(JSON.stringify(record));

  if (i !== TOTAL) stream.write(',\n');

  if (i % 10000 === 0) {
    console.log(`Generated ${i}`);
  }
}

stream.write('\n]');
stream.end();

console.log('✅ transactions.json created successfully');
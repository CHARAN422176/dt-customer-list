// src/dataGenerator.js
import { db } from './db';
import { faker } from '@faker-js/faker';

const TOTAL_RECORDS = 100000;
const BATCH_SIZE = 10000; // Generate 1k records at a time

// Helper function to create a single customer
function createRandomCustomer() {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  return {
    name: `${firstName} ${lastName}`,
    phone: faker.phone.number(),
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    score: faker.number.int({ min: 0, max: 100 }),
    lastMessageAt: faker.date.recent({ days: 30 }).toISOString(),
    addedBy: faker.person.fullName(),
    avatar: faker.image.avatar(),
  };
}

// Recursive function to generate data in batches
async function generateInBatches(
  currentCount,
  total,
  batchSize,
  setLoadingMessage
) {
  if (currentCount >= total) {
    setLoadingMessage(
      `Generation complete! ${total.toLocaleString()} records created.`
    );
    return;
  }

  const batch = [];
  for (let i = 0; i < batchSize; i++) {
    batch.push(createRandomCustomer());
  }

  // Add batch to IndexedDB
  await db.customers.bulkAdd(batch);

  const newCount = currentCount + batchSize;
  const percentage = ((newCount / total) * 100).toFixed(1);
  setLoadingMessage(
    `Generating... ${newCount.toLocaleString()} / ${total.toLocaleString()} (${percentage}%)`
  );

  // Use setTimeout to yield to the main thread, preventing UI freeze
  setTimeout(
    () => generateInBatches(newCount, total, batchSize, setLoadingMessage),
    0
  );
}

// Main function to check and initiate data generation
export async function checkAndGenerateData(setLoadingMessage) {
  try {
    const count = await db.customers.count();
    if (count >= TOTAL_RECORDS) {
      setLoadingMessage(
        `${count.toLocaleString()} customer records already in database.`
      );
      return true; // Data is ready
    }

    setLoadingMessage('No data found. Starting generation...');
    await generateInBatches(count, TOTAL_RECORDS, BATCH_SIZE, setLoadingMessage);
    return false; // Data is being generated
  } catch (error) {
    console.error('Failed to generate data:', error);
    setLoadingMessage('Error during data generation.');
    return false;
  }
}
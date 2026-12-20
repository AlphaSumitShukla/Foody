const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const db = require('./db');
const MenuItemModel = require('../models/schemas/MenuItemModel');
const UserModel = require('../models/schemas/UserModel');

let connected = false;
let connectionError = null;
let connectPromise = null;
let hasSeeded = false;

function isPlaceholderUri(uri) {
  if (!uri) return true;
  return uri.includes('NEW_PASSWORD') || uri.includes('DATABASE_NAME');
}

async function seedDatabase() {
  try {
    // Sync menu items so all categories & images stay current in MongoDB
    const ops = db.products.map((p) => ({
      updateOne: {
        filter: { itemId: p.id },
        update: {
          $set: {
            itemId: p.id,
            name: p.name,
            price: p.price,
            numericPrice: p.numericPrice,
            category: p.category,
            isVeg: typeof p.isVeg === 'boolean' ? p.isVeg : true,
            description: p.description || '',
            image: p.image,
            rating: p.rating || 4.5,
            isPopular: !!p.isPopular
          }
        },
        upsert: true
      }
    }));

    if (ops.length > 0) {
      await MenuItemModel.bulkWrite(ops);
    }

    // Seed default demo user if missing
    const defaultUser = db.users[0];
    if (defaultUser) {
      const existing = await UserModel.findOne({ email: defaultUser.email.toLowerCase() });
      if (!existing) {
        const hashedPassword = await bcrypt.hash(defaultUser.password, 10);
        await UserModel.create({
          name: defaultUser.name,
          email: defaultUser.email.toLowerCase(),
          password: hashedPassword
        });
      }
    }

    console.log(`[MongoDB] Seeded ${db.products.length} menu items successfully.`);
  } catch (err) {
    console.warn('[MongoDB] Seed warning:', err.message);
  }
}

async function connectDB() {
  if (isDbConnected()) {
    if (!hasSeeded) {
      await seedDatabase();
      hasSeeded = true;
    }
    return true;
  }

  if (connectPromise) {
    return connectPromise;
  }

  const uri = process.env.MONGO_URI;

  if (!uri || isPlaceholderUri(uri)) {
    connectionError = 'MONGO_URI is missing or still contains placeholder values (NEW_PASSWORD / DATABASE_NAME).';
    console.warn(`[MongoDB] ${connectionError} Running with in-memory fallback store.`);
    return false;
  }

  connectPromise = (async () => {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000
      });
      connected = true;
      connectionError = null;
      console.log(`[MongoDB] Connected to database: ${mongoose.connection.name}`);
      if (!hasSeeded) {
        await seedDatabase();
        hasSeeded = true;
      }
      return true;
    } catch (err) {
      connected = false;
      connectionError = err.message;
      console.error(`[MongoDB] Connection failed (${err.message}). Running with in-memory fallback store.`);
      return false;
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
}

mongoose.connection.on('disconnected', () => {
  connected = false;
});

mongoose.connection.on('reconnected', () => {
  connected = true;
  connectionError = null;
});

function isDbConnected() {
  return connected && mongoose.connection.readyState === 1;
}

function getDbStatus() {
  return {
    connected: isDbConnected(),
    databaseName: isDbConnected() ? mongoose.connection.name : null,
    mode: isDbConnected() ? 'mongodb' : 'in-memory-fallback',
    error: isDbConnected() ? null : connectionError
  };
}

module.exports = {
  connectDB,
  isDbConnected,
  getDbStatus
};

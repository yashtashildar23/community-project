require('dotenv').config();
const mongoose = require('mongoose');
const Helpline = require('../models/Helpline');
const Article = require('../models/Article');
const { helplines, articles } = require('../data');
const { stats } = require('../config/sqlite');

async function seed() {
  const local = stats();
  console.log(`SQLite seeded automatically at startup: ${local.helplines} helplines, ${local.articles} articles.`);

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('MONGODB_URI not set — skipping MongoDB seed (SQLite is ready).');
    return;
  }

  try {
    await mongoose.connect(uri);
    await Helpline.bulkWrite(
      helplines.map((item) => ({
        updateOne: { filter: { id: item.id }, update: { $set: item }, upsert: true },
      }))
    );
    await Article.bulkWrite(
      articles.map((item) => ({
        updateOne: { filter: { id: item.id }, update: { $set: item }, upsert: true },
      }))
    );
    console.log(`Seeded ${helplines.length} helplines and ${articles.length} articles into MongoDB.`);
  } catch (error) {
    console.error('MongoDB seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();

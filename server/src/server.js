require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { stats } = require('./config/sqlite');

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  const counts = stats();
  console.log(
    `[db] SQLite ready — ${counts.helplines} helplines, ${counts.articles} articles, ${counts.users} users.`
  );
  app.listen(PORT, () => {
    console.log(`[mindline] API listening on http://localhost:${PORT}`);
  });
})();

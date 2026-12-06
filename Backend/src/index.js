const http = require("http");
// Error reporting first, so it sees everything that follows (off without SENTRY_DSN)
require("./lib/monitoring").initMonitoring();
const app = require("./app");
const env = require("./config/env");
const connectDb = require("./config/db");
const { initSocketIO } = require("./lib/socketIO");
const seedSuperAdmin = require("./utils/seedSuperAdmin");

const bootstrap = async () => {
  await connectDb();
  await seedSuperAdmin();

  const server = http.createServer(app);
  // Live order alerts for the mobile app (see lib/appNotifications)
  initSocketIO(server);

  // Repeat orders: places due subscriptions every 15 minutes (Mongo lock, so
  // several API processes never double-place)
  require("./lib/subscriptions").startSubscriptionScheduler();

  server.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running on port ${env.port}`);
  });
};

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Server startup failed:", error);
  process.exit(1);
});

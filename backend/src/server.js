const app = require('./app');
const { connectDB, getDbStatus } = require('./config/mongo');
const { getMailerConfigStatus } = require('./config/mailer');

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  const dbStatus = getDbStatus();
  const mailStatus = getMailerConfigStatus();

  const server = app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 Foody Backend API Server Running on port ${PORT}`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`🗄️  Database: ${dbStatus.connected ? `MongoDB (${dbStatus.databaseName})` : 'In-Memory Fallback'}`);
    console.log(`📧 Email: ${mailStatus.configured ? `${mailStatus.mode} (${mailStatus.sender})` : 'Not Configured'}`);
    console.log(`🔗 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`🍔 Menu API: http://localhost:${PORT}/api/menu`);
    console.log(`💳 Payment API: http://localhost:${PORT}/api/payment/methods`);
    console.log(`===============================================`);
  });

  return server;
}

const serverPromise = startServer();

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
});

module.exports = serverPromise;

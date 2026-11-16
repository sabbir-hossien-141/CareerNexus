import { app } from './app';
import { ENV } from './config/env';
import { testDbConnection } from './config/db';

const PORT = ENV.PORT;

async function startServer() {
  console.log('----------------------------------------------------');
  console.log('🚀 Initializing CareerNexus Backend Application Server');
  console.log(`Environment: ${ENV.NODE_ENV}`);
  console.log(`Target Port: ${PORT}`);
  console.log('----------------------------------------------------');

  // Test database connection
  const dbHealth = await testDbConnection();
  if (dbHealth.connected) {
    console.log('✅ Database: Successfully connected to PostgreSQL via Prisma');
  } else {
    console.warn(`⚠️ Database Notice: ${dbHealth.message}`);
  }

  const server = app.listen(PORT, () => {
    console.log(`🌟 CareerNexus Backend running at http://localhost:${PORT}`);
    console.log(`🏥 Health Check available at http://localhost:${PORT}/api/health`);
    console.log('----------------------------------------------------');
  });

  const shutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}. Shutting down CareerNexus server gracefully...`);
    server.close(() => {
      console.log('CareerNexus server stopped.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Fatal error starting server:', err);
  process.exit(1);
});

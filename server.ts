import app from './app';
import { ENV } from './config/env';

const server = app.listen(ENV.PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🎓 BCET Academic Automation System - Backend Server`);
  console.log(`🏛️  Bengal College of Engineering and Technology, Durgapur`);
  console.log(`🌐 Server running at: http://localhost:${ENV.PORT}`);
  console.log(`📋 API Docs:        http://localhost:${ENV.PORT}/api/v1/docs`);
  console.log(`❤️  Healthcheck:     http://localhost:${ENV.PORT}/api/v1/health`);
  console.log(`======================================================\n`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

export default server;

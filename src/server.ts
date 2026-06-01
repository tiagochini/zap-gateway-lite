import { app } from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(`zap-gateway-lite online at ${env.baseUrl}`);
  console.log(`mock mode: ${env.mockMode ? 'enabled' : 'disabled'}`);
});

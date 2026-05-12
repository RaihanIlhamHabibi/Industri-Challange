import { env } from "./config/env";
import { sequelize } from "./db/sequelize";
import { app } from "./app";
import "./models/Category";
import "./models/Todo";

async function bootstrap() {
  await sequelize.authenticate();
  app.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});


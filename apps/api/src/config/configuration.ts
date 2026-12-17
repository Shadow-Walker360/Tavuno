export default () => ({
  port: Number(process.env.PORT ?? 3001),
  environmnet: process.env.NODE_ENV ?? "development",
  appName: process.env.APP_NAME ?? "Tavuno API",
  databaseUrl: process.env.DATABASE_URL,
});

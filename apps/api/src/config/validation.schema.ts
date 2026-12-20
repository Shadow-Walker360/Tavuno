import Joi from "joi";

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid("development", "production", "test")
    .default("development"),
    PORT: Joi.number().port().default(3001),
    APP_NAME: Joi.string().default("Tavuno API"),
    DATABASE_URL: Joi.string()
      .uri({ scheme: ["postgress", "postgresql"]})
      .required(),
    WEB_ORIGIN: Joi.string()
      .uri({ scheme: ["http", "https"]})
      .default("http://localhost:3000")
})
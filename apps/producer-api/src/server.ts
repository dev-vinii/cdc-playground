import fastifyAutoload from "@fastify/autoload";
import fastifySwagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import fastify from "fastify";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import path from "path";

const server = fastify({ logger: true }).withTypeProvider<ZodTypeProvider>();

server.setValidatorCompiler(validatorCompiler);
server.setSerializerCompiler(serializerCompiler);

server.register(fastifySwagger, {
  openapi: {
    info: {
      title: "producer-api",
      description: "Writes orders that emit CDC events to Kafka via Debezium",
      version: "1.0.0",
    },
    tags: [
      { name: "Orders", description: "Order lifecycle endpoints" },
      { name: "Health", description: "Liveness and readiness probes" },
    ],
  },
  transform: jsonSchemaTransform,
});

server.register(swaggerUi, {
  routePrefix: "/docs",
  uiConfig: {
    docExpansion: "list",
    deepLinking: true,
    tagsSorter: "alpha",
    operationsSorter: "alpha",
  },
});

server.register(fastifyAutoload, {
  dir: path.join(__dirname, "interfaces/http/routes"),
  options: {
    prefix: "/api",
  },
});

server.get(
  "/health",
  {
    schema: {
      tags: ["Health"],
      summary: "Liveness probe",
      description: "Returns 200 when the process is up.",
    },
  },
  async (_, reply) => {
    return reply.status(200).send({ status: "ok" });
  },
);

const port = Number(process.env.PORT ?? 8080);

server.listen({ port, host: "0.0.0.0" }, (err, address) => {
  if (err) {
    server.log.error(err);
    process.exit(1);
  }
  console.log(`Server listening at ${address}`);
});

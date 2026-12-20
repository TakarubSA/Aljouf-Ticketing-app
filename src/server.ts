import "dotenv/config";
import Fastify from "fastify";
import { fail, getComment, getOrder } from "./controllers/order.controller.js";

const app = Fastify({ logger: true });

// Any thrown error (network, bad response) becomes a 500.
app.setErrorHandler((error, req, reply) => {
  req.log.error(error);
  return fail(reply, 500, "An unexpected error occurred.");
});

app.get("/", async () => ({ success: true, message: "AlJouf API is running" }));
app.get("/myresource/getOrder/:id", getOrder);
app.get("/myresource/comment/:id", getComment);

await app.listen({ port: Number(process.env.PORT || 3000), host: "0.0.0.0" });

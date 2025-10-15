import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { typeDefs } from "./schema";
import { resolvers } from "./resolvers";
import { logger } from "./logger";

async function startServer() {
  const server = new ApolloServer({ typeDefs, resolvers });

  const { url } = await startStandaloneServer(server, {
    listen: { port: 4001 },
  });

  logger.info("Server started successfully", { url, port: 4001 });
}

startServer().catch((error) => {
  logger.error("Failed to start server", { error: String(error) });
  process.exit(1);
});

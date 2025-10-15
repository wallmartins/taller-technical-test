import { User } from "./types";
import { logger } from "./logger";

const users: User[] = [
  { id: "1", name: "Alice", email: "alice@example.com", age: 34 },
  { id: "2", name: "George", email: "george@example.com", age: 30 },
  { id: "3", name: "Mark", email: "mark@example.com", age: 24 },
];

export const resolvers = {
  Query: {
    getUser: (_: unknown, { id }: { id: string }) => {
      logger.info("Fetching user", { userId: id });
      const user = users.find((user) => user.id === id) || null;

      if (!user) {
        logger.warn("User not found", { userId: id });
      }

      return user;
    },
    listUsers: (_: unknown, { limit }: { limit?: number }) => {
      if (limit !== undefined && limit < 0) {
        logger.error("Invalid limit parameter", { limit });
        throw new Error("Limit must be a positive number");
      }

      logger.info("Listing users", { limit: limit || "all" });
      return limit ? users.slice(0, limit) : users;
    },
  },
};

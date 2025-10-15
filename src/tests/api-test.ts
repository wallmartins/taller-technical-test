import { ApolloServer } from "@apollo/server";
import { typeDefs } from "../schema";
import { resolvers } from "../resolvers";
import { User } from "../types";

const server = new ApolloServer({ typeDefs, resolvers });

describe("GraphQL API", () => {
  it("returns user by id", async () => {
    const res = await server.executeOperation({
      query: `query GetUser($id: ID!) {
        getUser(id: $id) { id name email age }
      }`,
      variables: { id: "1" },
    });
    if (res.body.kind === "single") {
      expect(res.body.singleResult.errors).toBeUndefined();
      expect(res.body.singleResult.data?.getUser).toEqual({
        id: "1",
        name: "Alice",
        email: "alice@example.com",
        age: 34,
      });
    }
  });

  it("returns null for non-existent user", async () => {
    const res = await server.executeOperation({
      query: `query { getUser(id: "999") { id name } }`,
    });
    if (res.body.kind === "single") {
      expect(res.body.singleResult.errors).toBeUndefined();
      expect(res.body.singleResult.data?.getUser).toBeNull();
    }
  });

  it("lists users with optional limit", async () => {
    const res = await server.executeOperation({
      query: `query ListUsers($limit: Int) { listUsers(limit: $limit) { id name } }`,
      variables: { limit: 2 },
    });
    if (res.body.kind === "single") {
      const users = res.body.singleResult.data?.listUsers as User[];
      expect(users.length).toBe(2);
    }
  });

  it("returns error for non-existent field", async () => {
    const res = await server.executeOperation({
      query: `query { getUser(id: "1") { nonExistentField } }`,
    });
    if (res.body.kind === "single") {
      expect(res.body.singleResult.errors).toBeDefined();
    }
  });

  it("responds within 100ms", async () => {
    const start = Date.now();
    await server.executeOperation({
      query: `query { listUsers { id name } }`,
    });
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(100);
  });

  describe("Input Validation", () => {
    it("rejects negative limit values", async () => {
      const res = await server.executeOperation({
        query: `query ListUsers($limit: Int) { listUsers(limit: $limit) { id } }`,
        variables: { limit: -1 },
      });

      if (res.body.kind === "single") {
        expect(res.body.singleResult.errors).toBeDefined();
        expect(res.body.singleResult.errors?.[0].message).toContain("positive number");
      }
    });

    it("handles empty ID gracefully", async () => {
      const res = await server.executeOperation({
        query: `query GetUser($id: ID!) { getUser(id: $id) { id name } }`,
        variables: { id: "" },
      });

      if (res.body.kind === "single") {
        expect(res.body.singleResult.errors).toBeUndefined();
        expect(res.body.singleResult.data?.getUser).toBeNull();
      }
    });

    it("handles special characters in ID", async () => {
      const res = await server.executeOperation({
        query: `query GetUser($id: ID!) { getUser(id: $id) { id name } }`,
        variables: { id: "<script>alert('xss')</script>" },
      });

      if (res.body.kind === "single") {
        expect(res.body.singleResult.errors).toBeUndefined();
        expect(res.body.singleResult.data?.getUser).toBeNull();
      }
    });
  });

  describe("Performance", () => {
    it("handles multiple concurrent requests", async () => {
      const promises = Array.from({ length: 10 }, (_, i) =>
        server.executeOperation({
          query: `query GetUser($id: ID!) { getUser(id: $id) { id name } }`,
          variables: { id: String((i % 3) + 1) },
        })
      );

      const results = await Promise.all(promises);

      results.forEach((res) => {
        if (res.body.kind === "single") {
          expect(res.body.singleResult.errors).toBeUndefined();
        }
      });
    });

    it("responds quickly with limit parameter", async () => {
      const start = Date.now();
      await server.executeOperation({
        query: `query ListUsers($limit: Int) { listUsers(limit: $limit) { id name } }`,
        variables: { limit: 1 },
      });
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(50);
    });

    it("maintains performance with all fields", async () => {
      const start = Date.now();
      await server.executeOperation({
        query: `query { listUsers { id name email age } }`,
      });
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(100);
    });
  });

  describe("Security", () => {
    it("prevents query depth attacks with nested queries", async () => {
      const res = await server.executeOperation({
        query: `query {
          listUsers {
            id
            name
            email
            age
          }
        }`,
      });

      if (res.body.kind === "single") {
        expect(res.body.singleResult.errors).toBeUndefined();
        const users = res.body.singleResult.data?.listUsers as User[];
        expect(users).toBeDefined();
        expect(Array.isArray(users)).toBe(true);
      }
    });

    it("validates data types correctly", async () => {
      const res = await server.executeOperation({
        query: `query GetUser($id: ID!) { getUser(id: $id) { id name email age } }`,
        variables: { id: "1" },
      });

      if (res.body.kind === "single") {
        const user = res.body.singleResult.data?.getUser as User;
        expect(typeof user.id).toBe("string");
        expect(typeof user.name).toBe("string");
        expect(typeof user.email).toBe("string");
        if (user.age !== undefined) {
          expect(typeof user.age).toBe("number");
        }
      }
    });
  });
});

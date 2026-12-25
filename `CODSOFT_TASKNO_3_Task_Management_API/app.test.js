const request = require("supertest");
const app = require("../src/app");

describe("Task Management API", () => {
  test("health route returns API information", async () => {
    const response = await request(app).get("/");
    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe("Task Management API");
    expect(response.body.docs).toBe("/api-docs");
  });

  test("unknown route returns 404", async () => {
    const response = await request(app).get("/does-not-exist");
    expect(response.statusCode).toBe(404);
  });
});

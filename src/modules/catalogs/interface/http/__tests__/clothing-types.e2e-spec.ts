import "reflect-metadata";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../../../../../app.module";

describe("ClothingTypes (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    process.env.JWT_SECRET = "test-jwt-secret";

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix("api/v1");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/v1/catalogs/clothing-types without auth returns 401", async () => {
    await request(app.getHttpServer())
      .get("/api/v1/catalogs/clothing-types")
      .expect(401);
  });

  it("POST /api/v1/catalogs/clothing-types without auth returns 401", async () => {
    await request(app.getHttpServer())
      .post("/api/v1/catalogs/clothing-types")
      .send({ sectionId: "fake", nameEn: "Test", nameEs: "Prueba" })
      .expect(401);
  });

  it("PUT /api/v1/catalogs/clothing-types/:id without auth returns 401", async () => {
    await request(app.getHttpServer())
      .put("/api/v1/catalogs/clothing-types/some-id")
      .send({ nameEn: "Test" })
      .expect(401);
  });

  it("PATCH /api/v1/catalogs/clothing-types/:id/active without auth returns 401", async () => {
    await request(app.getHttpServer())
      .patch("/api/v1/catalogs/clothing-types/some-id/active")
      .send({ active: false })
      .expect(401);
  });

  it("DELETE /api/v1/catalogs/clothing-types/:id without auth returns 401", async () => {
    await request(app.getHttpServer())
      .delete("/api/v1/catalogs/clothing-types/some-id")
      .expect(401);
  });
});

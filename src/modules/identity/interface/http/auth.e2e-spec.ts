import "reflect-metadata";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import request from "supertest";
import { AppModule } from "../../../../app.module";
import { BcryptPasswordHasher } from "../../infrastructure/security/bcrypt-password-hasher";

function rawCookies(res: request.Response): string[] {
  const raw = res.headers["set-cookie"];
  if (!raw) return [];
  return Array.isArray(raw) ? (raw as string[]) : [raw as string];
}

function findCookie(res: request.Response, name: string): string | undefined {
  return rawCookies(res).find((c) => c.startsWith(`${name}=`));
}

function cookieValue(res: request.Response, name: string): string | undefined {
  return findCookie(res, name)?.split(";")[0]?.replace(`${name}=`, "");
}

describe("identity auth API - dual token", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const hasher = new BcryptPasswordHasher();

    process.env.NODE_ENV = "test";
    process.env.JWT_SECRET = "test-jwt-secret";
    process.env.ACCESS_TOKEN_TTL_SECONDS = "900";
    process.env.REFRESH_TOKEN_TTL_SECONDS = "604800";
    process.env.NEXO_SEED_ADMIN_EMAIL = "admin@nexo.test";
    process.env.NEXO_SEED_ADMIN_PASSWORD_HASH = await hasher.hash("admin-password");
    process.env.NEXO_SEED_OPERATOR_EMAIL = "operator@nexo.test";
    process.env.NEXO_SEED_OPERATOR_PASSWORD_HASH = await hasher.hash("operator-password");

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix("api/v1");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("rejects unauthenticated protected requests", async () => {
    await request(app.getHttpServer())
      .get("/api/v1/auth/admin-workspace")
      .expect(401);
  });

  it("login sets both access and refresh httpOnly cookies", async () => {
    const agent = request.agent(app.getHttpServer());

    const loginRes = await agent
      .post("/api/v1/auth/login")
      .send({ email: "admin@nexo.test", password: "admin-password" })
      .expect(201);

    expect(loginRes.body.user).toBeDefined();
    expect(loginRes.body.user.role).toBe("Admin");
    expect(loginRes.body.accessToken).toBeUndefined();
    expect(loginRes.body.refreshToken).toBeUndefined();

    const accessCookie = findCookie(loginRes, "nexo_access_token");
    const refreshCookie = findCookie(loginRes, "nexo_refresh_token");

    expect(accessCookie).toBeDefined();
    expect(refreshCookie).toBeDefined();
    expect(accessCookie).toContain("HttpOnly");
    expect(refreshCookie).toContain("HttpOnly");
  });

  it("allows Admin to access workspaces with access token cookie", async () => {
    const agent = request.agent(app.getHttpServer());

    await agent
      .post("/api/v1/auth/login")
      .send({ email: "admin@nexo.test", password: "admin-password" })
      .expect(201);

    await agent
      .get("/api/v1/auth/admin-workspace")
      .expect(200)
      .expect(({ body }) => {
        expect(body.area).toBe("admin");
        expect(body.user.role).toBe("Admin");
      });

    await agent
      .get("/api/v1/auth/operator-workspace")
      .expect(200);
  });

  it("allows access via Bearer header with access token", async () => {
    const loginRes = await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({ email: "admin@nexo.test", password: "admin-password" })
      .expect(201);

    const token = cookieValue(loginRes, "nexo_access_token");

    await request(app.getHttpServer())
      .get("/api/v1/auth/admin-workspace")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
  });

  it("refresh endpoint issues new access token", async () => {
    const agent = request.agent(app.getHttpServer());

    await agent
      .post("/api/v1/auth/login")
      .send({ email: "admin@nexo.test", password: "admin-password" })
      .expect(201);

    const refreshRes = await agent
      .post("/api/v1/auth/refresh")
      .expect(201);

    expect(refreshRes.body.user).toBeDefined();
    expect(refreshRes.body.user.email).toBe("admin@nexo.test");
    expect(refreshRes.body.user.role).toBe("Admin");

    const accessCookie = findCookie(refreshRes, "nexo_access_token");
    expect(accessCookie).toBeDefined();

    // Should be able to use the new access token
    await agent
      .get("/api/v1/auth/me")
      .expect(200);
  });

  it("refresh token rejected on protected endpoints", async () => {
    const loginRes = await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({ email: "admin@nexo.test", password: "admin-password" })
      .expect(201);

    const refreshToken = cookieValue(loginRes, "nexo_refresh_token");

    await request(app.getHttpServer())
      .get("/api/v1/auth/admin-workspace")
      .set("Authorization", `Bearer ${refreshToken}`)
      .expect(401);
  });

  it("refresh rejects without refresh token", async () => {
    await request(app.getHttpServer())
      .post("/api/v1/auth/refresh")
      .expect(401);
  });

  it("rejects invalid credentials", async () => {
    await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({ email: "operator@nexo.test", password: "wrong-password" })
      .expect(401);
  });

  it("clears both cookies on logout", async () => {
    const agent = request.agent(app.getHttpServer());

    await agent
      .post("/api/v1/auth/login")
      .send({ email: "operator@nexo.test", password: "operator-password" })
      .expect(201);

    const logoutRes = await agent
      .post("/api/v1/auth/logout")
      .expect(201);

    expect(logoutRes.body.message).toBe("Logged out");

    const accessCookie = findCookie(logoutRes, "nexo_access_token");
    const refreshCookie = findCookie(logoutRes, "nexo_refresh_token");

    expect(accessCookie).toBeDefined();
    expect(refreshCookie).toBeDefined();

    await agent
      .get("/api/v1/auth/operator-workspace")
      .expect(401);
  });

  it("returns current user via /me", async () => {
    const agent = request.agent(app.getHttpServer());

    await agent
      .post("/api/v1/auth/login")
      .send({ email: "admin@nexo.test", password: "admin-password" })
      .expect(201);

    const meRes = await agent
      .get("/api/v1/auth/me")
      .expect(200);

    expect(meRes.body.user.email).toBe("admin@nexo.test");
    expect(meRes.body.user.role).toBe("Admin");
  });

  it("allows Operator to access operator workspace", async () => {
    const agent = request.agent(app.getHttpServer());

    await agent
      .post("/api/v1/auth/login")
      .send({ email: "operator@nexo.test", password: "operator-password" })
      .expect(201);

    await agent
      .get("/api/v1/auth/operator-workspace")
      .expect(200)
      .expect(({ body }) => {
        expect(body.area).toBe("operator");
        expect(body.user.role).toBe("Operator");
      });
  });

  it("denies Operator from admin workspace", async () => {
    const agent = request.agent(app.getHttpServer());

    await agent
      .post("/api/v1/auth/login")
      .send({ email: "operator@nexo.test", password: "operator-password" })
      .expect(201);

    await agent
      .get("/api/v1/auth/admin-workspace")
      .expect(403);
  });
});

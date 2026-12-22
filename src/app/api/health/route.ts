import { redis } from "@/lib/redis";

export async function GET() {
  try {
    await redis.get("health_check");
    return Response.json({ status: "ok" });
  } catch (error) {
    // Logged only on the server, so Redis connection details are never exposed.
    console.error("Health check failed:", error);
    return Response.json(
      { status: "error", message: "Redis connection failed" },
      { status: 500 },
    );
  }
}

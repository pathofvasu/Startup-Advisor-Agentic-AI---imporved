import { connectDB } from "@/lib/db/mongodb"

export async function GET() {
  await connectDB()

  return Response.json({
    success: true,
    message: "MongoDB connected successfully",
  })
}
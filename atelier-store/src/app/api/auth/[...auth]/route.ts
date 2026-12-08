import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  return auth.handler(request);
}

export async function GET(request: Request) {
  return auth.handler(request);
}

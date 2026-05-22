import { NextRequest, NextResponse } from "next/server";

const CREDENTIALS = {
  email: "zaib@earth.com",
  password: "zaiB@123", 
};

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (
    body.email?.toLowerCase() !== CREDENTIALS.email ||
    body.password !== CREDENTIALS.password
  ) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("session", secret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });

  return response;
}

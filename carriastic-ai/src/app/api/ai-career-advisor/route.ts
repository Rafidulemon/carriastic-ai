import { NextRequest, NextResponse } from "next/server";

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: NextRequest) {
  return NextResponse.json({
    result: `✅ Mock AI Career Advice:\n- Recommended Job: Frontend Developer\n- Skills to Learn: TypeScript, Next.js, Tailwind CSS\n- Suggested Courses: Udemy React + Next.js`,
  });
}

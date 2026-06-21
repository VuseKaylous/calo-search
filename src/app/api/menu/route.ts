import { NextResponse } from "next/server";
import { loadMenuItems } from "../../../lib/menu";

export async function GET() {
  const items = loadMenuItems();
  return NextResponse.json({ items });
}

import { NextResponse } from "next/server";
import { getTopSellers } from "@/lib/games-repository";

export async function GET() {
  try {
    const games = await getTopSellers();
    return NextResponse.json(games);
  } catch (error) {
    console.error("Error fetching top sellers:", error);
    return NextResponse.json(
      { error: "Failed to fetch top sellers" },
      { status: 500 }
    );
  }
}

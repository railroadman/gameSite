import { NextResponse } from "next/server";
import { getNewGames } from "@/lib/games-repository";

export async function GET() {
  try {
    const games = await getNewGames();
    return NextResponse.json(games);
  } catch (error) {
    console.error("Error fetching new games:", error);
    return NextResponse.json(
      { error: "Failed to fetch new games" },
      { status: 500 }
    );
  }
}

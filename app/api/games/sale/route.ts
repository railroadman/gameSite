import { NextResponse } from "next/server";
import { getOnSaleGames } from "@/lib/games-repository";

export async function GET() {
  try {
    const games = await getOnSaleGames();
    return NextResponse.json(games);
  } catch (error) {
    console.error("Error fetching on sale games:", error);
    return NextResponse.json(
      { error: "Failed to fetch on sale games" },
      { status: 500 }
    );
  }
}

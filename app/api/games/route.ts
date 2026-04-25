import { NextRequest, NextResponse } from "next/server";
import { getGamesWithFilters, getAllGames } from "@/lib/games-repository";
import { FilterOptions, GameGenre, GamePlatform } from "@/types/game";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    const hasFilters = searchParams.has("genres") || 
                      searchParams.has("platforms") ||
                      searchParams.has("minPrice") ||
                      searchParams.has("maxPrice") ||
                      searchParams.has("minRating") ||
                      searchParams.has("onSale") ||
                      searchParams.has("isNew");

    if (hasFilters) {
      const filters: FilterOptions = {
        genres: (searchParams.get("genres")?.split(",") || []) as GameGenre[],
        platforms: (searchParams.get("platforms")?.split(",") || []) as GamePlatform[],
        minPrice: Number(searchParams.get("minPrice")) || 0,
        maxPrice: Number(searchParams.get("maxPrice")) || 100,
        minRating: Number(searchParams.get("minRating")) || 0,
        onSale: searchParams.get("onSale") === "true",
        isNew: searchParams.get("isNew") === "true",
      };

      const sortBy = searchParams.get("sortBy") || "newest";
      const games = await getGamesWithFilters(filters, sortBy);
      return NextResponse.json(games);
    } else {
      const games = await getAllGames();
      return NextResponse.json(games);
    }
  } catch (error) {
    console.error("Error fetching games:", error);
    return NextResponse.json(
      { error: "Failed to fetch games" },
      { status: 500 }
    );
  }
}

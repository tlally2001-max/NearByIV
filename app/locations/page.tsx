import Link from "next/link";
import { readDirectory } from "@/lib/aws/directory";
import type { DirectoryProvider } from "@/lib/directory-validation";
import type { Metadata } from "next";
import { createClient } from "@/lib/aws/server";
import { Header } from "@/components/header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { USAMapComponent } from "./usa-map-component";
import { LocationSearch } from "./location-search";
import { canonicalStateName, dedupeValidatedProviders, isValidCity, slugifyLocation } from "@/lib/directory-validation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Best Mobile IV Therapy By City | NearbyIV" },
  description:
    "Find reviewed mobile IV therapy listings by city, including hydration, NAD+, hangover relief, and wellness services near you.",
  alternates: { canonical: "https://nearbyiv.com/locations" },
  openGraph: {
    title: "Best Mobile IV Therapy By City | NearbyIV",
    description:
      "Find reviewed mobile IV therapy listings by city and learn how NearbyIV evaluates directory evidence.",
    url: "https://nearbyiv.com/locations",
    type: "website",
  },
};

export default async function LocationsPage() {
  const supabase = await createClient();

  // Fetch state counts
  const { data: stateCountsData } = await supabase.rpc("get_state_counts");
  const stateCounts = new Map<string, number>();
  (stateCountsData || []).forEach((row: { state: string; count: number }) => {
    if (row.state) {
      const stateSlug = row.state
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      stateCounts.set(stateSlug, Number(row.count));
    }
  });

  // Fetch top 20 cities by provider count
  const allProviders = await readDirectory<DirectoryProvider & { postal_code?: string | null }>("business_name,City,State,postal_code,treatments,personalized_bio,service_areas,is_confirmed_mobile");

  const validatedProviders = dedupeValidatedProviders(allProviders || []);

  const cityCounts = new Map<string, { city: string; state: string; count: number; zips: Set<string> }>();
  validatedProviders.forEach((provider) => {
    if (isValidCity(provider.City) && provider.State) {
      const city = provider.City!.trim();
      const state = canonicalStateName(provider.State);
      const key = `${city.toLowerCase()}|${state.toLowerCase()}`;
      if (cityCounts.has(key)) {
        const existing = cityCounts.get(key)!;
        if (provider.postal_code) {
          existing.zips.add(provider.postal_code);
        }
        cityCounts.set(key, { ...existing, count: existing.count + 1 });
      } else {
        const zips = new Set<string>();
        if (provider.postal_code) {
          zips.add(provider.postal_code);
        }
        cityCounts.set(key, {
          city,
          state,
          count: 1,
          zips,
        });
      }
    }
  });

  const topCities = Array.from(cityCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Build city list for search component
  const cityList = Array.from(cityCounts.values()).map(({ city, state, zips }) => ({
    city,
    state,
    zips: Array.from(zips),
  }));

  // Get unique states with providers for Browse section
  const uniqueStates = new Set<string>();
  validatedProviders.forEach((provider) => {
    if (provider.State) uniqueStates.add(canonicalStateName(provider.State));
  });

  const stateLocations: Record<string, string[]> = {};
  validatedProviders.forEach((provider) => {
    if (provider.State && provider.City && isValidCity(provider.City)) {
      const state = canonicalStateName(provider.State);
      if (!stateLocations[state]) {
        stateLocations[state] = [];
      }
      if (!stateLocations[state].includes(provider.City)) {
        stateLocations[state].push(provider.City);
      }
    }
  });

  // Sort cities within each state
  Object.keys(stateLocations).forEach((state) => {
    stateLocations[state].sort();
  });
  const featuredUrls = new Set(
    topCities.map(({ city, state }) => `/${slugifyLocation(state)}/${slugifyLocation(city)}`)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <Header />

      {/* Breadcrumbs */}
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Locations" }]} />

      {/* Header */}
      <header className="bg-white border-b border-gray-100 pt-14">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900">
            Best Mobile IV Therapy By City
          </h1>
          <p className="mt-3 text-gray-500 text-lg max-w-2xl mx-auto">
            Choose your state or city below to find the best mobile IV therapy providers in your area — hangover relief, NAD+, hydration, and more.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 pt-6 text-center text-sm text-gray-600">
        Listings use published directory evidence. <Link href="/verification" className="font-semibold text-blue-600 underline">Learn how our review labels work.</Link>
      </div>

      {/* Interactive USA Map */}
      <section className="max-w-7xl mx-auto px-6 py-12 hidden md:block">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Find Providers by State</h2>
        <USAMapComponent stateCounts={stateCounts} />
      </section>

      {/* Location Search Bar */}
      <LocationSearch cities={cityList} />

      {/* Top Cities */}
      {topCities.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Top Cities by Provider Count</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topCities.map(({ city, state, count }) => {
              const stateSlug = slugifyLocation(state);
              const citySlug = slugifyLocation(city);
              return (
                <Link
                  key={`${state}-${city}`}
                  href={`/${stateSlug}/${citySlug}`}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <h3 className="font-semibold text-gray-900">{city}</h3>
                  <p className="text-sm text-gray-600">{state}</p>
                  <div className="mt-3 inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full">
                    {count} provider{count !== 1 ? "s" : ""}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Browse by State */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by State & City</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(stateLocations)
            .sort(([stateA], [stateB]) => stateA.localeCompare(stateB))
            .map(([state, cities]) => (
              <div
                key={state}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <h3 className="text-lg font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100">
                  {state} Mobile IV Therapy
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {cities.filter((city) => !featuredUrls.has(`/${slugifyLocation(state)}/${slugifyLocation(city)}`)).map((city) => (
                    <Link
                      key={city}
                      href={`/${slugifyLocation(state)}/${slugifyLocation(city)}`}
                      className="text-sm text-[#0066FF] hover:text-[#0052cc] hover:underline transition-colors py-1"
                    >
                      {city}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8 mt-auto">
        <p className="text-center text-sm text-gray-400">
          &copy; 2026 NearbyIV.com
        </p>
      </footer>
    </div>
  );
}

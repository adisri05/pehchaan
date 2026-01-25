import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CaseCard from "@/components/CaseCard";
import SearchFilters from "@/components/SearchFilters";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const Cases = () => {
  const [casesData, setCasesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stateFilter, setStateFilter] = useState("All States");
  const [ageRange, setAgeRange] = useState([0, 100]);

  // ==============================
  // FETCH CASES (FINAL & SAFE)
  // ==============================
  useEffect(() => {
    const fetchCases = async () => {
      try {
        const res = await fetch(`${BASE_URL}/cases`);
        if (!res.ok) throw new Error("Failed to fetch cases");

        const json = await res.json();

        // ✅ Handles ALL backend formats
        const rawCases = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
          ? json.data
          : [];

        const normalizedCases = rawCases.map((item: any) => {
          const age =
            item.birth_year !== null && item.birth_year !== undefined
              ? new Date().getFullYear() - item.birth_year
              : undefined;

          return {
            id: item.FinalPersonId,
            name: item.name,
            gender: item.sex,
            age,
            state: item.state,
            district: item.district,
            police_station: item.police_station,
            status: item.tracing_status,
            image: item.image_file
              ? `/uploads/${item.image_file}`
              : "/placeholder.jpg",
          };
        });

        setCasesData(normalizedCases);
      } catch (error) {
        console.error("Error fetching cases:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCases();
  }, []);

  // ==============================
  // FILTER CASES (UNCHANGED)
  // ==============================
  const filteredCases = casesData.filter((caseItem) => {
    const matchesSearch =
      caseItem.name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false;

    const matchesGender =
      genderFilter === "all" || caseItem.gender === genderFilter;

    const matchesStatus =
      statusFilter === "all" || caseItem.status === statusFilter;

    const matchesState =
      stateFilter === "All States" || caseItem.state === stateFilter;

    const matchesAge =
      caseItem.age === undefined ||
      (caseItem.age >= ageRange[0] && caseItem.age <= ageRange[1]);

    return (
      matchesSearch &&
      matchesGender &&
      matchesStatus &&
      matchesState &&
      matchesAge
    );
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 py-8 px-4">
        <div className="container mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Browse Cases
            </h1>
            <p className="text-muted-foreground">
              Explore missing and found person records in our database
            </p>
          </div>

          {loading ? (
            <div className="text-center py-20 text-muted-foreground">
              <p>Loading cases...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-1">
                <SearchFilters
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  genderFilter={genderFilter}
                  setGenderFilter={setGenderFilter}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  stateFilter={stateFilter}
                  setStateFilter={setStateFilter}
                  ageRange={ageRange}
                  setAgeRange={setAgeRange}
                />
              </div>

              <div className="lg:col-span-3">
                <div className="mb-4 text-sm text-muted-foreground">
                  Showing {filteredCases.length} of {casesData.length} cases
                </div>

                {filteredCases.length === 0 ? (
                  <div className="text-center py-12 bg-card rounded-lg border">
                    <p className="text-lg text-muted-foreground">
                      No matching cases found
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Try adjusting your filters
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredCases.map((caseItem) => (
                      <CaseCard key={caseItem.id} {...caseItem} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Cases;

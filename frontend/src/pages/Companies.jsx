import { Search, MapPin, Briefcase } from "lucide-react";
import { Globe, Users } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { CompanyContext } from "../context/CompanyContext";
import { JobsContext } from "../context/JobsContext";
import { Link, useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import Seo from "../components/Seo";
import Pagination from "../components/Pagination";
import fallbackCompanyImage from "../assets/logo.png";

const COMPANIES_PER_PAGE = 9;

const Companies = () => {
  const [pagination, setPagination] = useState({ search: "", page: 1 });
  const {fetchCompanies,companies,search,setSearch,isLoading: companiesLoading} = useContext(CompanyContext);
  const [searchInput, setSearchInput] = useState(search);
  const {fetchJobs, jobs, isLoading: jobsLoading} = useContext(JobsContext)
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(()=>{
      fetchCompanies();
      fetchJobs({ keyword: "", location: "" });
    },500)
    return ()=> clearTimeout(timer);
  },[search]);

  const activeJobs = jobs.filter((job) => job.status === "Active");
  const hiringLocations = new Set(activeJobs.map((job) => job.location).filter(Boolean)).size;
  const currentPage = pagination.search === search ? pagination.page : 1;
  const totalPages = Math.ceil(companies.length / COMPANIES_PER_PAGE);
  const visibleCompanies = companies.slice(
    (currentPage - 1) * COMPANIES_PER_PAGE,
    currentPage * COMPANIES_PER_PAGE,
  );

  const getCompanyJobCount = (companyId) => jobs.filter((job) => {
    const jobCompanyId = job.company?._id || job.company;
    return String(jobCompanyId) === String(companyId);
  }).length;



  const handleChange = (e) => {
    setSearchInput(e.target.value);
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchInput.trim();
    setPagination({ search: query, page: 1 });
    setSearch(query);
  }

  const handleImageError = (event) => {
    if (event.currentTarget.src !== fallbackCompanyImage) {
      event.currentTarget.src = fallbackCompanyImage;
    }
  }

  return (
      <main className="bg-[#F8FAFC] min-h-screen">
        <Seo
          title="Top Companies Hiring Students & Freshers"
          description="Explore top companies hiring on AbhiJob. View company profiles, hiring locations and open positions, and apply to jobs and internships that match your skills."
          path="/companies"
        />
        {/* Hero Section */}
        <section className="companies-hero relative bg-linear-to-br from-[#1E246D] via-[#2F368C] to-[#5365E8] text-white overflow-hidden py-16">
          <div className="max-w-7xl mx-auto px-6">
            <h1 className="text-5xl font-bold">Explore Top Companies</h1>

            <p className="mt-4 text-lg text-gray-200">
              Discover companies actively hiring students and freshers.
            </p>

            <form onSubmit={handleSearchSubmit} className="bg-white rounded-2xl p-4 mt-8 flex gap-4">
              <input
                type="text"
                name='search'
                placeholder="Search company..."
                className="flex-1 border border-gray-200 rounded-xl outline-none text-black px-4 py-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={searchInput}
                onChange={handleChange}
              />

              <button type="submit" className="bg-[#F4BC19] text-black px-6 py-3 rounded-xl flex items-center gap-2 font-semibold">
                <Search size={18} />
                Search
              </button>
            </form>
          </div>
        </section>

        {/* Stats */}
        <section className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow text-center">
              <h2 className="text-4xl font-bold text-[#6055FF]">{companies.length}</h2>
              <p className="text-gray-500 mt-2">Partner Companies</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow text-center">
              <h2 className="text-4xl font-bold text-[#6055FF]">{activeJobs.length}</h2>
              <p className="text-gray-500 mt-2">Active Jobs</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow text-center">
              <h2 className="text-4xl font-bold text-[#6055FF]">{hiringLocations}</h2>
              <p className="text-gray-500 mt-2">Hiring Locations</p>
            </div>
          </div>
        </section>

        {/* Companies Grid */}
        <section className="max-w-7xl mx-auto px-6 pb-16">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">Featured Companies</h2>

            <span className="text-gray-500">{companies.length} Companies</span>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {companiesLoading || jobsLoading ? <Loader className="col-span-full py-8" /> : visibleCompanies.map((company, index) => (
              <div key={index} className="w-80 bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all">
                {/* Banner */}
                <div className="relative h-32">
                  <img
                    src={company.coverImage || fallbackCompanyImage}
                    alt={`${company.name} cover`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                    onError={handleImageError}
                  />

                  <div className="absolute inset-0 bg-black/25" />

                  {/* Logo */}
                  <div className="absolute -bottom-8 left-4">
                    <div className="w-16 h-16 bg-white rounded-xl p-2 shadow-md">
                      <img
                        src={company.logo || fallbackCompanyImage}
                        alt={`${company.name} logo`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain"
                        onError={handleImageError}
                      />
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="pt-10 px-4 pb-4">
                  <h3 className="text-lg font-semibold truncate hover:text-[#6055FF]">
                    <Link to={`/company/${company._id}`}>{company.name}</Link>
                  </h3>

                  <div className="flex items-center gap-1 text-gray-500 text-sm mt-1">
                    <MapPin size={14} />
                    <span>{company.location}</span>
                  </div>

                  <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                    {company.description}
                  </p>

                  {/* Info */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Globe size={15} className="text-blue-500" />
                      <span className="truncate">{company.website}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users size={15} className="text-green-500" />
                      <span>{company.userCount??company.userId?.length??0} Users</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Briefcase size={15} className="text-blue-500" />
                      <span>{getCompanyJobCount(company._id)} Jobs</span>
                    </div>
                  </div>

                  <button className="w-full mt-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"  onClick={() => navigate(`/jobs?company=${company._id}`)}>
                    View Jobs
                  </button>
                </div>
              </div>
            ))}
          </div>
          {!companiesLoading && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => setPagination({ search, page })}
              variant="ring"
            />
          )}
        </section>

        {/* CTA */}
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="bg-[#6055FF] rounded-3xl p-12 text-center text-white">
            <h2 className="text-4xl font-bold">Looking for Talent?</h2>

            <p className="mt-4 text-gray-200">
              Join our placement network and hire top students.
            </p>

            <button
              type="button"
              onClick={() => navigate("/register-company")}
              className="bg-[#F4BC19] text-black px-8 py-4 rounded-xl font-semibold mt-8"
            >
              Register as Recruiter
            </button>
          </div>
        </section>
      </main>
  );
};

export default Companies;

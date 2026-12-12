import { Search } from "lucide-react";
import { useContext, useState } from "react";
import { JobsContext } from "../context/JobsContext.jsx";
import { useEffect } from "react";
import { FaPlus } from "react-icons/fa";
import { MdWorkHistory } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../context/AuthContext.jsx";
import { useSearchParams } from "react-router-dom";
import Loader from "../components/Loader";
import Seo from "../components/Seo";
import Pagination from "../components/Pagination";

const JOBS_PER_PAGE = 6;

const Jobs = () => {
  //calling hooks
  const [pagination, setPagination] = useState({ filterKey: "", page: 1 });
  const [selectedJobType, setSelectedJobType] = useState("All");
  const [selectedExperience, setSelectedExperience] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [showMyJobs, setShowMyJobs] = useState(false);

  const navigate = useNavigate();
  
  const {
    fetchJobs,
    fetchMyApplications,
    applyToJob,
    jobs,
    myApplications,
    keyword,
    setKeyword,
    location,
    setLocation,
    isLoading,
  } = useContext(JobsContext);

  const { getUserData, userData,isStudent,isLoggedIn } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const [keywordInput, setKeywordInput] = useState(searchParams.get("keyword") ?? keyword);
  const [locationInput, setLocationInput] = useState(searchParams.get("location") ?? location);

  useEffect(() => {
    const urlKeyword = searchParams.get("keyword");
    const urlLocation = searchParams.get("location");
    if (urlKeyword !== null) setKeyword(urlKeyword);
    if (urlLocation !== null) setLocation(urlLocation);
  }, [searchParams, setKeyword, setLocation]);

  useEffect(() => {
    const timer = setTimeout(()=>{
      fetchJobs();
      if(isLoggedIn && isStudent) {
        fetchMyApplications();
      }
      if(isLoggedIn){
        getUserData();
      }
    },500)
    return ()=> clearTimeout(timer);
  },[keyword,location,isLoggedIn,isStudent]);

  //custom data
  const companyId = searchParams.get("company");
  const filterKey = JSON.stringify([
    selectedJobType,
    selectedExperience,
    selectedLocation,
    showMyJobs,
    keyword,
    location,
    companyId,
  ]);
  const currentPage = pagination.filterKey === filterKey ? pagination.page : 1;
  const jobTypes = ["All", ...new Set(jobs.map((job) => job.jobType))];
  const appliedJobIds = new Set(
    myApplications.map((application) => (application.job?._id || application.job)?.toString())
  );

  const filteredJobs = jobs.filter((job) => {
    // Job Type Filter
    const jobTypeMatch =
      selectedJobType === "All" ||
      job.jobType === selectedJobType;

    // Location Filter
    const locationMatch =
      !selectedLocation ||
      job.location.toLowerCase().includes(selectedLocation.toLowerCase());

    // Experience Filter
    let experienceMatch = true;

    if (selectedExperience === "Fresher") {
      experienceMatch = job.experience === "Fresher";
    } else if (selectedExperience === "1-3") {
      experienceMatch = ["1", "2", "3"].includes(job.experience);
    } else if (selectedExperience === "3+") {
      experienceMatch =
        job.experience !== "Fresher" &&
        Number(job.experience) >= 3;
    }

    const companyMatch =!companyId ||(job.company?._id || job.company)?.toString() === companyId;
    const ownerMatch =!showMyJobs || job?.createdBy?.toString() === userData?.userId?.toString();

    return jobTypeMatch && locationMatch && experienceMatch && ownerMatch && companyMatch;
  });
  const totalPages = Math.ceil(filteredJobs.length / JOBS_PER_PAGE);
  const visibleJobs = filteredJobs.slice(
    (currentPage - 1) * JOBS_PER_PAGE,
    currentPage * JOBS_PER_PAGE,
  );

  const handleApply = async (job) => {
    if (!userData) {
      navigate("/login");
      return;
    }

    const applied = appliedJobIds.has(job._id?.toString());
    if (applied) {
      return;
    }

    if (job.applyLink) {
      const applyMessage = `Application started for ${job.title}. Please come back to continue.`;
      sessionStorage.setItem("jobPortalApplyToast", JSON.stringify({
        title: job.title,
        message: applyMessage,
      }));
      window.open(job.applyLink, "_blank", "noopener,noreferrer");
    }

    const result = await applyToJob(job._id);
    if (result.success) {
      toast.success(result.alreadyApplied ? "Already applied to this role." : "Application submitted successfully.");
    } else {
      toast.error(result.message || "Unable to apply to this job.");
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setKeyword(keywordInput.trim());
    setLocation(locationInput.trim());
    setPagination({ filterKey: "", page: 1 });
  };

  return (
    // <div className="mt-32">
    <main className="bg-[#F8FAFC] min-h-screen">
      <Seo
        title={keyword ? `${keyword} Jobs & Internships` : "Browse Jobs & Internships"}
        description="Browse the latest full-time, part-time, remote and internship openings for students and freshers on AbhiJob. Filter by job type, experience and location, then apply in one click."
        path="/jobs"
      />

      {/* Hero */}
      <section className="relative bg-linear-to-br from-[#1E246D] via-[#2F368C] to-[#5365E8] text-white overflow-hidden py-16">
        <div className="max-w-7xl mx-auto px-6">

          <h1 className="text-5xl font-bold">
            Find Your Dream Job
          </h1>

          <p className="mt-4 text-lg text-gray-200">
            {isLoading
              ? "Finding opportunities that match your search..."
              : `${filteredJobs.length} ${filteredJobs.length === 1 ? "job opportunity is" : "job opportunities are"} currently listed from top companies.`}
          </p>

          {/* Search */}
          <form onSubmit={handleSearchSubmit} className="bg-white rounded-2xl p-4 mt-8 flex flex-col md:flex-row gap-4">
            <input
              name="keyword"
              type="text"
              placeholder="Job title, keyword..."
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              className="flex-1 border border-gray-200 rounded-xl outline-none text-black px-4 py-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />

            <input
              type="text"
              placeholder="Location"
              name="location"
              value={locationInput}
              onChange={(e)=>setLocationInput(e.target.value)}
              className="flex-1 border border-gray-200 rounded-xl outline-none text-black px-4 py-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />

            <button type="submit" className="bg-[#F4BC19] text-black px-8 py-3 rounded-xl font-semibold flex items-center gap-2 justify-center">
              <Search size={18} />
              Search
            </button>

          </form>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-6 py-12">

        <div className="grid lg:grid-cols-4 gap-8">

          {/* Filters */}
          <div className="bg-white p-6 rounded-2xl shadow h-fit">

            <h2 className="font-bold text-xl mb-6">
              Filters
              </h2>

            <div className="space-y-5">
              <div>
                <label className="font-medium block mb-2">Job Type</label>
                <select
                  className="w-full border border-gray-200 rounded-lg p-3"
                  value={selectedJobType}
                  onChange={(e) =>setSelectedJobType(e.target.value)}
                >
                  {jobTypes.map((jobtype)=>(
                    <option key={jobtype} value={jobtype}>{jobtype}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-medium block mb-2">Experience</label>

                <select
                  className="w-full border border-gray-200 rounded-lg p-3"
                  onChange={(e) => setSelectedExperience(e.target.value)}
                >
                  <option value={"All"}>All</option>
                  <option value={"Fresher"}>Fresher</option>
                  <option value={"1-3"}>1-3 Years</option>
                  <option value="3+">3+ Years</option>
                </select>
              </div>

              <div>
                <label className="font-medium block mb-2">Location</label>

                <input
                  type="text"
                  value={selectedLocation}
                  onChange={(e)=>setSelectedLocation(e.target.value)}
                  placeholder="Location"
                  className="w-full border border-gray-200 rounded-lg p-3"
                />
              </div>

            </div>

          </div>

          {/* Jobs */}
          <div className="lg:col-span-3">

            <div className="flex justify-between items-center mb-6">

              <h2 className="text-2xl font-bold">
                 {companyId? `${filteredJobs[0]?.company?.name || "Company"} Jobs`: "Available Jobs"}
                </h2>

              <div className="text-gray-500 flex-col gap-2">
                {filteredJobs.length} Jobs Found
                {!isStudent && (
                  <div className="job-buttons flex items-center justify-center">
                    <button
                      className="bg-[#6055FF] hover:bg-[#434ec1] rounded-2xl m-2 py-4 px-4 gap-2 flex items-center  text-white"
                      onClick={() => navigate("/createjobs")}
                    >
                      Create Job <FaPlus className="text-shadow-white" />
                    </button>
                    <button
                      className="bg-[#6055FF] hover:bg-[#434ec1] rounded-2xl m-2 py-4 px-4 gap-2 flex items-center  text-white"
                      onClick={() => setShowMyJobs(!showMyJobs)}
                    >
                       {showMyJobs ? "All Jobs" : "My Jobs"}
                      <MdWorkHistory
                        className="text-shadow-white"
                        size={"22px"}
                      />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              {isLoading ? <Loader /> : visibleJobs.map((job) => {
                const isOwner =userData?.userId.toString() === (job?.createdBy?.toString())
                const isActive = job.status === "Active";
                return(
                <div
                  key={job._id}
                  className="bg-white rounded-2xl shadow p-6 hover:shadow-xl transition"
                >
                  <div className="flex flex-col md:flex-row justify-between">

                    <div>

                      <div className="flex flex-wrap gap-2">
                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                          {job.jobType}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm ${isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"}`}>
                          {job.status || "Status unavailable"}
                        </span>
                      </div>

                      <h3 className="text-2xl font-bold mt-3">{job.title}</h3>

                      <p className="text-gray-500 mt-1">{job.company?.name}</p>

                      <div className="flex gap-4 mt-4 text-gray-600">
                        <span>{job.location}</span>
                        <span>₹{job.salary}</span>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-4">
                        {Array.isArray(job.requirements) && job.requirements.length > 0
                          ? job.requirements.map((requirement, index) => (
                            <span key={`${requirement}-${index}`} className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                              {requirement}
                            </span>
                          ))
                          : <span className="text-sm text-gray-500">No skills listed</span>}
                      </div>

                    </div>

                    <div className="mt-6 md:mt-0 flex flex-col gap-3">
                      {isStudent?(
                        <button
                          className={`px-8 py-3 rounded-xl ${appliedJobIds.has(job._id?.toString()) ? "bg-green-600 text-white cursor-default" : "bg-[#6055FF] text-white"} disabled:opacity-60`}
                          onClick={() => !appliedJobIds.has(job._id?.toString()) && isActive && handleApply(job)}
                          disabled={appliedJobIds.has(job._id?.toString()) || !isActive}
                        >
                          {appliedJobIds.has(job._id?.toString()) ? "Applied" : isActive ? "Apply Now" : "Not accepting applications"}
                        </button>
                      ):isOwner?(
                        <button className="bg-[#6055FF] text-white px-8 py-3 rounded-xl" onClick={()=>navigate(`/update-job/${job._id}`)}>
                        Edit
                      </button>
                      ):null}

                      <button className="border border-[#6055FF] text-[#6055FF] px-8 py-3 rounded-xl" onClick={() => navigate(`/job/${job._id}`)}>
                        View Details
                      </button>

                    </div>

                  </div>
                </div>
              );
              })}

            </div>
            {!isLoading && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => setPagination({ filterKey, page })}
                variant="ring"
              />
            )}

          </div>

        </div>

      </section>
    </main>
    // </div>

  );
};

export default Jobs;
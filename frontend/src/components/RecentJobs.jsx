import { useState } from "react";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import Popup from "./Popup";
import Loader from "./Loader";
import { useNavigate } from "react-router-dom";

const statusColor = {
  Active: "bg-green-100 text-green-700",
  Closed: "bg-red-100 text-red-600",
  Paused: "bg-yellow-100 text-yellow-700",
};

const RecentJobs = ({ userJobs, loading, updateJob,deleteJob }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const navigate = useNavigate();

  const convertDate = (updatedAt) => {
    const date = new Date(updatedAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    return date;
  };

  const handleDeleteClick = (jobId) => {
  setSelectedJobId(jobId);
  setShowPopup(true);
};
  const handleConfirmDelete = async () => {
    await deleteJob(selectedJobId);
    setShowPopup(false);
    setSelectedJobId(null);
  };

  return (
    <>
    
    <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-4 lg:p-5">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-bold">
            Recent Jobs
            </h2>

          <p className="text-gray-500 text-sm">
            Latest jobs posted by your company
          </p>
        </div>

        <button type="button" onClick={() => navigate("/jobs")} className="text-[#6055FF] font-semibold hover:underline text-sm">
          View All
        </button>
      </div>

      <div className="sm:hidden space-y-3">
        {loading ? (
          <div className="py-6"><Loader /></div>
        ) : userJobs.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">No jobs found for this recruiter.</p>
        ) : userJobs.map((job) => (
          <div key={job._id} className="rounded-2xl border border-gray-100 p-3 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold text-sm wrap-break-words">{job.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{job.location}</p>
              </div>
              <select value={job.status || "Active"} onChange={(event) => updateJob({ status: event.target.value }, job._id)} className={`shrink-0 px-2.5 py-1 rounded-full text-xs border-0 ${statusColor[job.status] || statusColor.Active}`}>
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Posted {convertDate(job.createdAt)}</span>
              <div className="flex gap-4 text-[#6055FF] text-sm">
                <button type="button" aria-label={`View ${job.title}`} onClick={() => navigate(`/job/${job._id}`)}><FaEye /></button>
                <button type="button" aria-label={`Edit ${job.title}`} onClick={() => navigate(`/update-job/${job._id}`)}><FaEdit /></button>
                <button type="button" aria-label={`Delete ${job.title}`} onClick={() => handleDeleteClick(job._id)}><FaTrash /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden sm:block overflow-x-auto">

        <table className="w-full">
          
          <thead>
            <tr className="text-left border-b">
              
              <th className="pb-3">Job</th>
              <th className="pb-3">Location</th>
              <th className="pb-3">Status</th>
              <th className="pb-3">Posted</th>
              <th className="pb-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-sm text-gray-500">
                  <Loader />
                </td>
              </tr>
            ) : userJobs.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-sm text-gray-500">
                  No jobs found for this recruiter.
                </td>
              </tr>
            ) : userJobs.map((job) => (
              <tr  className="border-b hover:bg-gray-50" key={job._id}>
                <td className="py-3 font-medium text-sm">
                  {job.title}
                </td>

                <td className="text-sm">{job.location}</td>
                <td>
                  <select value={job.status || "Active"} onChange={(event) => updateJob({ status: event.target.value }, job._id)} className={`px-2.5 py-1 rounded-full text-xs border-0 ${statusColor[job.status] || statusColor.Active}`}>
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                    <option value="Closed">Closed</option>
                  </select>
                </td>

                <td className="text-sm">{convertDate(job.createdAt)}</td>

                <td>
                  <div className="flex gap-3 text-[#6055FF] text-sm">

                    <button type="button" aria-label={`View ${job.title}`} onClick={() => navigate(`/job/${job._id}`)} className="hover:text-black">
                      <FaEye />
                    </button>

                    <FaEdit className="cursor-pointer hover:text-green-600" onClick={()=>navigate(`/update-job/${job._id}`)} />

                    <FaTrash className="cursor-pointer hover:text-red-500" onClick={()=>handleDeleteClick(job._id)}/>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
    {showPopup && (
        <Popup
          title="Delete Job?"
          message="Are you sure you want to delete this job? This action cannot be undone."
          onCancel={()=>setShowPopup(false)}
          onConfirm={()=>handleConfirmDelete()}
        />
      )}
    </>
  );
};

export default RecentJobs;
import React, { useContext, useState } from "react";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  PlusCircle,
  Building2,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Star,
  UserRound,
  Menu,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Sidebar = ({user,companyLocation,companyId,viewid,isStudent = false}) => {
  const navigate = useNavigate();
  const {logout} = useContext(AuthContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const profilePhoto = user?.profile?.profilePhoto;
  const profilePhotoUrl = profilePhoto?.startsWith("http") ? profilePhoto : profilePhoto ? `${import.meta.env.VITE_BACKEND_URL}${profilePhoto}` : "";
  const navigateFromMenu = (path) => {
    setMobileMenuOpen(false);
    navigate(path);
  };
  return (
    <>
      <div className="lg:hidden sticky top-0 z-30 flex min-h-14 items-center gap-3 border-b border-gray-200 bg-white px-4 py-2 shadow-sm">
        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close dashboard menu" : "Open dashboard menu"}
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700"
        >
          {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <span className="font-bold text-gray-800">Dashboard</span>
      </div>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close dashboard menu"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

    <aside className={`${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-50 w-[min(18rem,85vw)] min-h-screen bg-white border-r border-gray-200 shadow-xl flex flex-col transition-transform duration-200 lg:static lg:z-auto lg:w-72 lg:shrink-0 lg:translate-x-0 lg:shadow-sm`}>

      {/* Profile */}

      <div className="m-4 lg:m-5 bg-[#F8FAFC] rounded-2xl p-4 lg:p-5 border border-gray-200">
        <div className="flex items-center gap-4">
          {profilePhotoUrl ? <img src={profilePhotoUrl} alt="Profile" className="h-14 w-14 rounded-full object-cover" /> : <div className="h-14 w-14 rounded-full bg-[#6055FF] text-white flex items-center justify-center font-bold text-xl">{user?.username?.[0]?.toUpperCase() || <UserRound size={24} />}</div>}

          <div>
            <h3 className="font-semibold">{isStudent ? user?.username : user?.companyName}</h3>

            <p className="text-sm text-gray-500">{isStudent ? user?.email : companyLocation}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}

      <div className="px-4 space-y-2 flex-1">
        <button className="w-full flex items-center gap-4 bg-primary text-white rounded-xl px-5 py-3.5 lg:py-4 font-semibold hover:bg-primary/90 transition" onClick={() => setMobileMenuOpen(false)}>
          <LayoutDashboard size={20} />
          Dashboard
        </button>

        <button className="w-full flex items-center gap-4 hover:bg-gray-100 rounded-xl px-5 py-4"
        onClick={()=>navigateFromMenu("/jobs")}>
          <BriefcaseBusiness size={20} />
          Jobs
        </button>

        <button className="w-full flex items-center gap-4 hover:bg-gray-100 rounded-xl px-5 py-4"
        onClick={()=>navigateFromMenu(isStudent ? '/jobs' : '/createjobs')}>
          <PlusCircle size={20} />
          {isStudent ? "Apply Job" : "Create Job"}
        </button>

        <button className="w-full flex items-center gap-4 hover:bg-gray-100 rounded-xl px-5 py-3.5 lg:py-4" onClick={()=>navigateFromMenu(isStudent ? '/my-applications' : '/recruiter-dashboard')}>
          <Users size={20} />
          {isStudent ? "My Applications" : "Applications"}
        </button>

        <button className="w-full flex items-center gap-4 hover:bg-gray-100 rounded-xl px-5 py-3.5 lg:py-4" onClick={()=>navigateFromMenu(isStudent ? '/profile' : companyId ? `/company/${companyId}` : '/recruiter-dashboard')}>
          <Building2 size={20} />
          {/* <Building2 size={20} onClick={()=>navigate(`/view-job/:${viewid}`)}/> */}
          {isStudent ? "Update Profile" : "Company Profile"}
        </button>

        <button className="w-full flex items-center gap-4 hover:bg-gray-100 rounded-xl px-5 py-3.5 lg:py-4">
          <BarChart3 size={20} />
          Analytics
        </button>

        {!isStudent && <button className="w-full flex items-center gap-4 hover:bg-gray-100 rounded-xl px-5 py-3.5 lg:py-4">
          <Star size={20} />
          Shortlisted
        </button>}
      </div>

      {/* CTA */}

      <div className="p-5">
        <button className="w-full bg-[#6055FF] hover:bg-[#434ec1] text-white rounded-xl py-3.5 lg:py-4 font-semibold" onClick={()=>navigateFromMenu(isStudent ? "/profile" : "/createjobs")}>
          {isStudent ? "Update Profile" : "+ Create New Job"}
        </button>
      </div>

      {/* Logout */}

      <div className="border-t border-gray-200 p-5">
        <button className="w-full flex items-center justify-center gap-3 text-red-500 hover:bg-red-50 rounded-xl py-3" onClick={() => { setMobileMenuOpen(false); logout(); }}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
    </>
  );
};

export default Sidebar;

import { useState } from "react";
import { useNavigate } from "react-router-dom";

const SearchBar = () => {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set("keyword", keyword.trim());
    params.set("location", location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <section className="-mt-10 relative z-10">
      <div className="max-w-5xl mx-auto bg-white shadow-xl rounded-2xl p-6">

        <form onSubmit={handleSubmit} className="grid md:grid-cols-3 gap-4">

          <input
            type="text"
            aria-label="Job title or skill"
            placeholder="Job title or skill"
            className="border border-gray-200 p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />

          <input
            type="text"
            aria-label="Location"
            placeholder="Location"
            className="border border-gray-200 p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />

          <button type="submit" className="bg-blue-600 text-white rounded-lg">
            Search
          </button>

        </form>
      </div>
    </section>
  );
};

export default SearchBar;
import { ChevronLeft, ChevronRight } from "lucide-react";

const getPageNumbers = (currentPage, totalPages) => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];
  const firstVisiblePage = Math.max(2, currentPage - 1);
  const lastVisiblePage = Math.min(totalPages - 1, currentPage + 1);

  if (firstVisiblePage > 2) pages.push("start-ellipsis");
  for (let page = firstVisiblePage; page <= lastVisiblePage; page += 1) {
    pages.push(page);
  }
  if (lastVisiblePage < totalPages - 1) pages.push("end-ellipsis");
  pages.push(totalPages);

  return pages;
};

const Pagination = ({ currentPage, totalPages, onPageChange, variant = "filled", size = "default" }) => {
  if (totalPages <= 1) return null;

  const isCompact = size === "compact";
  const isGrouped = variant === "compact" || isCompact;
  const pages = getPageNumbers(currentPage, totalPages);
  const buttonSize = isCompact ? "h-9 min-w-9 text-sm" : "h-11 min-w-11";
  const baseButton = `inline-flex ${buttonSize} items-center justify-center rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6055FF] focus-visible:ring-offset-2`;
  const inactiveButton = "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800";
  const activeButton = variant === "ring"
    ? "border-2 border-[#6055FF] bg-white text-[#6055FF] dark:bg-[#151E2E] dark:text-[#A5B4FC]"
    : "bg-[#1E246D] text-white shadow-sm";
  const groupClass = isGrouped
    ? "rounded-full bg-slate-100 p-1 dark:bg-slate-800"
    : "";

  return (
    <nav aria-label="Pagination" className="mt-8 flex justify-center">
      <div className={`flex items-center gap-1 ${groupClass}`}>
        <button
          type="button"
          className={`${baseButton} ${inactiveButton}`}
          aria-label="Previous page"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>

        {pages.map((page) => (
          typeof page === "string" ? (
            <span key={page} className="px-1 text-slate-400" aria-hidden="true">…</span>
          ) : (
            <button
              key={page}
              type="button"
              className={`${baseButton} ${page === currentPage ? activeButton : inactiveButton}`}
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          )
        ))}

        <button
          type="button"
          className={`${baseButton} ${inactiveButton}`}
          aria-label="Next page"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;

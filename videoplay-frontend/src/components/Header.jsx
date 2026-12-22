
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Search, Video, Bell } from "lucide-react";

function Header({ onMenuClick, onSearch }) {
  const [search, setSearch] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(search);
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between border-b border-[#272727] bg-[#0f0f0f] px-4">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Toggle menu"
          className="rounded-full p-2 hover:bg-[#272727]"
        >
          <Menu size={23} />
        </button>

        <Link to="/" className="flex items-center gap-2">
          <span className="rounded-lg bg-red-600 p-1.5">
            <Video size={21} />
          </span>
          <span className="text-xl font-bold tracking-tight">
            Video<span className="text-red-500">Play</span>
          </span>
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mx-4 hidden w-full max-w-xl items-center sm:flex"
      >
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search videos"
          className="h-10 w-full rounded-l-full border border-[#303030] bg-[#121212] px-5 text-sm outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          aria-label="Search"
          className="flex h-10 w-16 items-center justify-center rounded-r-full border border-l-0 border-[#303030] bg-[#222] hover:bg-[#333]"
        >
          <Search size={20} />
        </button>
      </form>

      <div className="flex items-center gap-3">
        <button
          aria-label="Notifications"
          className="rounded-full p-2 hover:bg-[#272727]"
        >
          <Bell size={21} />
        </button>
      </div>
    </header>
  );
}

export default Header;

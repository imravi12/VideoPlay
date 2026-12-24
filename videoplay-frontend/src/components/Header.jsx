
import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Menu, Search, Video, ChevronDown, LogOut, LayoutDashboard, Upload, User } from "lucide-react";
import { logoutUser } from "../features/auth/authSlice";

function Header({ onMenuClick, onSearch }) {
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch?.(search.trim());
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    await dispatch(logoutUser());
  };

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : user?.username?.[0]?.toUpperCase() || "U";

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
        {isAuthenticated ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((previous) => !previous)}
              className="flex items-center gap-2 rounded-full p-1 hover:bg-[#272727]"
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile"
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-700 text-sm font-semibold">
                  {initials}
                </span>
              )}
              <ChevronDown size={16} />
            </button>

            {profileOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close profile menu"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setProfileOpen(false)}
                />

                <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-[#303030] bg-[#202020] p-3 shadow-xl">
                  <div className="mb-3 flex items-center gap-3 border-b border-[#383838] pb-3">
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt="Profile"
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-700 font-semibold">
                        {initials}
                      </span>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {user?.fullName || user?.username}
                      </p>
                      <p className="truncate text-xs text-gray-400">
                        @{user?.username}
                      </p>
                    </div>
                  </div>

                  {user?.username && (
                    <Link
                      to={`/channel/${user.username}`}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-[#333]"
                    >
                      <User size={18} />
                      Your channel
                    </Link>
                  )}

                  <Link
                    to="/upload"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-[#333]"
                  >
                    <Upload size={18} />
                    Upload video
                  </Link>

                  <Link
                    to="/dashboard"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-[#333]"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 flex w-full items-center gap-3 border-t border-[#383838] px-3 py-3 text-left text-sm text-red-400 hover:bg-[#333]"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-full border border-[#3f3f3f] px-4 py-2 text-sm font-medium text-blue-400 hover:bg-[#272727]"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="hidden rounded-full bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-gray-200 sm:block"
            >
              Create account
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;

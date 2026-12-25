
import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Home,
  Upload,
  LayoutDashboard,
  User,
  LogIn,
  UserPlus,
  History,
  ListVideo,
  X,
} from "lucide-react";

function Sidebar({ open, onClose }) {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const navClass = ({ isActive }) =>
    `flex items-center gap-5 rounded-lg px-4 py-3 text-sm transition ${
      isActive
        ? "bg-[#272727] font-semibold"
        : "hover:bg-[#272727]"
    }`;

  return (
    <>
      {/* Mobile backdrop */}
      <button
        type="button"
        aria-label="Close sidebar"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-300 md:hidden ${
          open
            ? "visible opacity-100"
            : "invisible opacity-0 pointer-events-none"
        }`}
      />

      {/* Sidebar */}
      <aside
        className={`fixed bottom-0 left-0 top-16 z-40 flex w-64 flex-col overflow-y-auto border-r border-[#272727] bg-[#0f0f0f] p-3 transition-transform duration-300 ease-in-out md:w-60 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Mobile close button */}
        <div className="mb-3 flex justify-end md:hidden">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-full p-2 hover:bg-[#272727]"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="space-y-1">
          <NavLink to="/" onClick={onClose} className={navClass}>
            <Home size={21} />
            Home
          </NavLink>
        </nav>

        <div className="my-4 border-t border-[#272727]" />

        {isAuthenticated ? (
          <>
            <h3 className="px-4 py-2 text-sm font-semibold">You</h3>

            <nav className="space-y-1">
              {user?.username && (
                <NavLink
                  to={`/channel/${user.username}`}
                  onClick={onClose}
                  className={navClass}
                >
                  <User size={21} />
                  Your channel
                </NavLink>
              )}

              <NavLink to="/upload" onClick={onClose} className={navClass}>
                <Upload size={21} />
                Upload video
              </NavLink>

              <NavLink to="/history" onClick={onClose} className={navClass}>
                <History size={21} />
                Watch history
              </NavLink>

              <NavLink to="/playlists" onClick={onClose} className={navClass}>
                <ListVideo size={21} />
                Playlists
              </NavLink>

              <NavLink to="/dashboard" onClick={onClose} className={navClass}>
                <LayoutDashboard size={21} />
                Dashboard
              </NavLink>
            </nav>
          </>
        ) : (
          <div className="px-3 py-4">
            <p className="mb-4 text-sm leading-6 text-gray-300">
              Sign in to upload videos, like videos, subscribe to channels
              and join the conversation.
            </p>

            <Link
              to="/login"
              onClick={onClose}
              className="mb-2 flex items-center justify-center gap-2 rounded-full border border-[#3f3f3f] px-4 py-2.5 text-sm font-semibold text-blue-400 hover:bg-[#272727]"
            >
              <LogIn size={18} />
              Login
            </Link>

            <Link
              to="/register"
              onClick={onClose}
              className="flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-gray-200"
            >
              <UserPlus size={18} />
              Create account
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}

export default Sidebar;

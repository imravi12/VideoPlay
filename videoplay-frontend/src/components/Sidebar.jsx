
import { NavLink } from "react-router-dom";
import {
  Home,
  Clapperboard,
  Users,
  History,
  Clock,
  ThumbsUp,
  Menu,
  PlaySquare,
} from "lucide-react";

const links = [
  { label: "Home", icon: Home, path: "/" },
  { label: "Shorts", icon: Clapperboard, path: "/shorts" },
  { label: "Subscriptions", icon: Users, path: "/subscriptions" },
];

const libraryLinks = [
  { label: "History", icon: History },
  { label: "Watch later", icon: Clock },
  { label: "Liked videos", icon: ThumbsUp },
  { label: "Your videos", icon: PlaySquare },
];

function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <button
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-16 z-40 w-60 overflow-y-auto border-r border-[#272727] bg-[#0f0f0f] p-3 transition-transform md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <nav className="space-y-1">
          {links.map(({ label, icon: Icon, path }) => (
            <NavLink
              key={label}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-5 rounded-lg px-4 py-3 text-sm ${
                  isActive
                    ? "bg-[#272727] font-semibold"
                    : "hover:bg-[#272727]"
                }`
              }
            >
              <Icon size={21} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="my-4 border-t border-[#272727]" />

        <h3 className="px-4 py-2 text-sm font-semibold">You</h3>

        <nav className="space-y-1">
          {libraryLinks.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              className="flex w-full items-center gap-5 rounded-lg px-4 py-3 text-left text-sm hover:bg-[#272727]"
              onClick={() => {
                onClose();
              }}
            >
              <Icon size={21} />
              {label}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;

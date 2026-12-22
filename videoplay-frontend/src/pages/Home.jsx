import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { logoutUser } from "../features/auth/authSlice";

function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (error) {
      toast.error(error || "Logout failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4 text-white">
      <div className="w-full max-w-md rounded-xl bg-[#1f1f1f] p-8 text-center">
        <h1 className="mb-3 text-3xl font-bold">Welcome to VideoPlay</h1>

        <p className="mb-6 text-gray-400">
          {user?.fullName || user?.username || "User"}
        </p>

        {user?.avatar && (
          <img
            src={user.avatar}
            alt="Profile"
            className="mx-auto mb-6 h-24 w-24 rounded-full object-cover"
          />
        )}

        <button
          onClick={handleLogout}
          className="rounded-lg bg-red-600 px-6 py-2 font-semibold hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Home;
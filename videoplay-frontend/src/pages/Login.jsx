import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { loginUser } from "../features/auth/authSlice";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || "/";

  const { isAuthenticated } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
  return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email.trim() || !form.password) {
      return toast.error("Please fill in all fields");
    }

    setLoading(true);

    try {
      await dispatch(loginUser(form)).unwrap();
      toast.success("Login successful!");
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4 text-white">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-[#181818] p-8"
      >
        <h1 className="text-center text-3xl font-bold text-red-500">
          VideoPlay
        </h1>

        <h2 className="text-center text-xl font-semibold">Welcome Back</h2>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            className="w-full rounded-lg border border-white/10 bg-[#252525] p-3 outline-none focus:border-red-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Password
          </label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className="w-full rounded-lg border border-white/10 bg-[#252525] p-3 outline-none focus:border-red-500"
          />
        </div>

        <button
          disabled={loading}
          className="w-full rounded-lg bg-red-600 p-3 font-semibold hover:bg-red-700 disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-center text-sm text-gray-400">
          Don't have an account?{" "}
          <Link to="/register" className="text-red-400 hover:underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
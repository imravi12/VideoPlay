import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { registerUser } from "../features/auth/authSlice";

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    avatar: null,
    coverImage: null,
  });

  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.fullName.trim() ||
      !form.username.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.avatar
    ) {
      return toast.error("Please complete all required fields and select an avatar");
    }

    if (form.password.length < 8) {
      return toast.error("Password must be at least 8 characters");
    }

    const formData = new FormData();

    formData.append("fullName", form.fullName);
    formData.append("username", form.username);
    formData.append("email", form.email);
    formData.append("password", form.password);
    formData.append("avatar", form.avatar);

    if (form.coverImage) {
      formData.append("coverImage", form.coverImage);
    }

    setLoading(true);

    try {
      await dispatch(registerUser(formData)).unwrap();
      toast.success("Registration successful! Please log in.");
      navigate("/login");
    } catch (error) {
      toast.error(error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4 py-10 text-white">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg space-y-4 rounded-2xl border border-white/10 bg-[#181818] p-8"
      >
        <h1 className="text-center text-3xl font-bold text-red-500">
          VideoPlay
        </h1>

        <h2 className="text-center text-xl font-semibold">
          Create Your Account
        </h2>

        {[
          { name: "fullName", label: "Full Name", type: "text" },
          { name: "username", label: "Username", type: "text" },
          { name: "email", label: "Email", type: "email" },
          { name: "password", label: "Password", type: "password" },
        ].map((field) => (
          <div key={field.name}>
            <label className="mb-1 block text-sm text-gray-300">
              {field.label}
            </label>
            <input
              type={field.type}
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-[#252525] p-3 outline-none focus:border-red-500"
            />
          </div>
        ))}

        <div>
          <label className="mb-1 block text-sm text-gray-300">
            Avatar (required)
          </label>
          <input
            type="file"
            name="avatar"
            accept="image/*"
            onChange={handleChange}
            required
            className="w-full text-sm text-gray-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-gray-300">
            Cover Image (optional)
          </label>
          <input
            type="file"
            name="coverImage"
            accept="image/*"
            onChange={handleChange}
            className="w-full text-sm text-gray-400"
          />
        </div>

        <button
          disabled={loading}
          className="w-full rounded-lg bg-red-600 p-3 font-semibold hover:bg-red-700 disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link to="/login" className="text-red-400 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
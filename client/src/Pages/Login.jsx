import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/ContextApi";
import { FaEnvelope, FaLock } from "react-icons/fa";

// ---------- ZOD VALIDATION ----------
const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const Login = ({ setIsAuth }) => {
  const [serverMessage, setServerMessage] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth(); // ✅ use AuthContext

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(LoginSchema) });

  const onSubmit = async (data) => {
    setServerMessage("");

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      console.log("Login Response:", result);

      if (result?.token && result?.user) {
        // ✅ CORRECT ORDER (matches Context)
        login(result.user, result.token);

        // 🔁 ROLE BASED NAVIGATION
        if (result.user.role === "donor") {
          navigate("/donation");
        } else if (result.user.role === "ngo") {
          navigate("/ngo-dashboard");
        } else {
          navigate("/admin/users");
        }
      } else {
        // 🔥 Show backend error message (Invalid credentials / Email does not exist)
        setServerMessage(result?.msg || "Invalid email or password");
      }
    } catch (error) {
      setServerMessage("⚠️ Server unreachable, please try again.");
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center bg-gradient-to-br from-green-200 to-green-500 p-4">
      {/* LEFT SECTION */}
      <div className="hidden md:flex flex-col w-1/2 text-white px-10 animate-fadeIn">
        <h1 className="text-5xl font-extrabold mb-4 drop-shadow-lg">
          Welcome Back 🍀
        </h1>
        <p className="text-lg text-green-900 font-semibold">
          Login to continue helping the community ❤️
        </p>
        <div className="text-7xl mt-10 animate-bounce">🔐</div>
      </div>

      {/* FORM SECTION */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full md:w-1/2 max-w-md bg-white p-8 rounded-2xl shadow-xl transition duration-300 hover:shadow-2xl"
      >
        <h2 className="text-3xl font-bold text-center text-green-700 mb-6">
          Login
        </h2>

        {/* Email */}
        <div className="inputWrapper">
          <FaEnvelope className="icon" />
          <input
            {...register("email")}
            placeholder="Email"
            className="inputBoxNoRadius"
          />
        </div>
        {errors.email && <p className="error">{errors.email.message}</p>}

        {/* Password */}
        <div className="inputWrapper">
          <FaLock className="icon" />
          <input
            {...register("password")}
            type="password"
            placeholder="Password"
            className="inputBoxNoRadius"
          />
        </div>
        {errors.password && <p className="error">{errors.password.message}</p>}

        <button
          disabled={isSubmitting}
          className="w-full bg-green-600 hover:bg-green-700 text-white p-3 font-bold rounded-lg mt-4 transition"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>

        {/* SERVER MESSAGE */}
        {serverMessage && (
          <p
            className={`mt-4 text-center font-semibold ${
              serverMessage.toLowerCase().includes("success")
                ? "text-green-700"
                : "text-red-600"
            }`}
          >
            {serverMessage}
          </p>
        )}

        <p className="mt-4 text-center text-sm">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/registration")}
            className="text-green-700 font-semibold hover:underline"
          >
            Register
          </button>
        </p>
      </form>

      {/* CSS */}
      <style>{`
        .inputWrapper {
          display: flex;
          align-items: center;
          background: #f7f7f7;
          border-radius: 10px;
          padding: 10px;
          margin-bottom: 10px;
          border: 1px solid #ccc;
        }
        .icon {
          font-size: 20px;
          color: #22c55e;
          margin-right: 10px;
        }
        .inputBoxNoRadius {
          width: 100%;
          background: transparent;
          outline: none;
          border: none;
        }
        .error {
          color: red;
          font-size: 12px;
          margin-bottom: 8px;
        }
      `}</style>
    </div>
  );
};

export default Login;
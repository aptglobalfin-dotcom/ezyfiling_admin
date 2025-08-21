import React, { useState } from "react";
import { Icon } from "@iconify/react";
import { useDispatch, useSelector } from "react-redux";

import InputField from "../InputField/InputField";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../../redux/authSlice/authSlice";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { isAuthenticated, error, role } = useSelector((state) => state.auth);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      dispatch(login({ email: formData.email, password: formData.password }));
    } catch (error) {
      console.log("error:", error);
    }
  };

  const isFormValid = formData.email && formData.password;

  if (isAuthenticated) {
    if (role === "Admin" || role === "Super Admin" || role === "Analytics") {
      navigate("/analytics-reports");
    } else {
      navigate("/ticket-management");
    }
  }

  return (
    <div className="w-full">
      <div className="flex lg:visible md:visible sm:invisible mobile:invisible mb-10  flex-col gap-2">
        <h2 className="text-[32px] font-semibold">Welcome 👋🏻</h2>
        <p className="text-lg text-[#898384]">Welcome back, Please Login</p>
      </div>
      <div className="">
        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Email Input */}
          <InputField
            label="Email Id"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Enter your email address"
            required
            pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
            errorMessage={
              formData.email &&
              !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(
                formData.email
              )
                ? "Invalid email address"
                : ""
            }
          />

          {/* Password Input */}
          <div className="mt-6">
            <label className="block text-xs mb-1">Password</label>
            <div className="relative">
              <input
                type={passwordVisible ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Enter your password"
                required
                className="w-full hide-ie-eye border border-gray-300 rounded-lg px-[16px] py-[13px] focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="button"
                className="absolute right-3 top-4 text-gray-500"
                onClick={() => setPasswordVisible(!passwordVisible)}
              >
                {!passwordVisible ? (
                  <Icon icon="ep:hide" width="20" height="20" />
                ) : (
                  <Icon icon="clarity:eye-show-line" width="20" height="20" />
                )}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          <div
            className={`flex ${
              error ? "justify-between" : "justify-end"
            } items-center mb-4`}
          >
            {error && (
              <span className="text-sm mb-5 text-[#E11D48]">{error}</span>
            )}

            <Link
              to="/forgot-password"
              className="text-sm  text-[#3E3EF7] hover:underline "
            >
              Forgot Password?
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isFormValid}
            className={`w-full rounded-lg py-[14px] text-sm ${
              isFormValid
                ? "bg-[#FCDE58] text-black  "
                : "bg-[#F2F2F2] text-gray-400 cursor-not-allowed"
            }`}
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

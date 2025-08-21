import React, { useState } from "react";
import InputField from "../InputField/InputField";
import { Link, useNavigate } from "react-router-dom";

import ForgetPasswordIcon from "../../assets/icons/forgetPassword.svg";

import axiosInstance from "../../utils/axiosInstance";
import { formatEmail } from "../../utils/formatEmail";
import { message } from "antd";

const ForgetPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Reset Password
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    confirmPassword: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (step === 1) {
      handleForgotPasswordSendLink();
    } else if (step === 2) {
      // try {
      //   const response = await axiosInstance.post(
      //     "/api/v1/auth/verify-reset-otp",
      //     {
      //       email: formData.email,
      //       otp: formData.otp,
      //     }
      //   );
      //   if (response?.data?.success) {
      //     setResetToken(response.data.data.resetToken);
      //     setStep(3);
      //     setRecordSteps(3);
      //   }
      // } catch (error) {
      //   console.error(
      //     "Error in verify-reset-otp API:",
      //     error.response || error
      //   );
      //   setError(error.response?.data?.message || "Something went wrong!");
      // }
    } else if (step === 3) {
      // try {
      //   const response = await axiosInstance.post(
      //     "/api/v1/auth/reset-password",
      //     { newPassword: formData.confirmPassword },
      //     {
      //       headers: {
      //         "reset-token": resetToken,
      //       },
      //     }
      //   );
      //   if (response?.data?.success) {
      //     navigate("/login");
      //   }
      // } catch (err) {
      //   setError(err.response?.data?.message || "Something went wrong!");
      // } finally {
      //   setLoading(false);
      // }
    }
  };

  const isFormValid = formData.email;

  const handleForgotPasswordSendLink = async () => {
    try {
      // Make the API call to add the designation
      const response = await axiosInstance.post(
        "/api/v1/organization/auth/forgot-password",
        {
          email: formData.email,
        }
      );
      if (response?.data?.success) {
        setStep(2);
        message.success("Forgot password Link sent successfully!");
      }
    } catch (error) {
      message.error(
        error?.response?.data?.message ||
          "Forgot password Link sent failed !. Please try again."
      );
    }
  };

  return (
    <div className="w-full">
      <div>
        {/* Step Header */}
        <button
          className="flex flex-col lg:visible md:visible sm:invisible mobile:invisible mb-10 text-[32px] font-semibold"
          onClick={() => {
            if (step > 1) {
              setStep(step - 1);
              setError("");
            } else {
              navigate("/login");
            }
          }}
        >
          {step === 1 ? "Forget Password" : step === 2 ? "" : "Reset Password"}
          {step === 1 && (
            <span className="text-lg font-normal text-[#898384]">
              Welcome back, Please Login
            </span>
          )}
        </button>

        {/* Step Form */}
        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <>
              <InputField
                label="Email Id"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email address"
                required
              />
              {error && <span className="text-xs text-red-400">{error}</span>}
              <button
                type="submit"
                disabled={!isFormValid}
                className={`w-full rounded-lg py-[14px] text-sm ${
                  isFormValid
                    ? "bg-[#FCDE58] text-black "
                    : "bg-[#F2F2F2] text-gray-400 cursor-not-allowed"
                }`}
              >
                Send Link
              </button>
            </>
          )}

          {step === 2 && (
            <div className="flex justify-center items-center flex-col gap-6">
              <img src={ForgetPasswordIcon} alt="icon" />

              <div className="flex flex-col gap-4 items-center">
                <div>
                  <h3 className="text-[32px] text-center font-semibold">
                    Forget Password
                  </h3>
                  <p className="text-[#898384]">
                    We've sent new login credentials to your email. Please check
                    your inbox.
                  </p>
                </div>
                <p className="text-[#898384]">
                  Didn’t receive Link?{" "}
                  <span
                    className="text-[#3E3EF7] hover:underline cursor-pointer"
                    onClick={handleForgotPasswordSendLink}
                  >
                    Resend Link
                  </span>
                </p>
              </div>
            </div>
          )}

          {step === 3 && (
            <>
              <p className="text-gray-600 text-sm mb-4">
                Reset your password by entering the details below.
              </p>

              <InputField
                label="New Password"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="Confirm your new password"
                required
              />

              {error && <span className="text-xs text-red-400">{error}</span>}

              <button
                type="submit"
                className="w-full bg-black text-white rounded-full py-3 text-sm hover:bg-gray-900 mt-4"
              >
                Reset Password
              </button>
            </>
          )}
        </form>
        <p className="text-center text-sm  text-[#3E3EF7] mt-6">
          <Link to="/login" className=" hover:underline font-medium">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgetPassword;

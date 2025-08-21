// src/pages/LoginPage.js
import React from "react";
import { useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";

import LoginImage from "../../assets/icons/registerImage.svg";
import Login from "../../components/Login/Login";

const LoginPage = () => {
  const { isAuthenticated, user = "user" } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  if (isAuthenticated) {
    if (user === "user") {
      return <Navigate to="/" />;
    }
  }

  return (
    <div className="lg:grid lg:grid-cols-2 md:grid md:grid-cols-2 sm:flex sm:flex-col sm:gap-5 mobile:flex mobile:flex-col mobile:gap-5">
      <div>
        <div className="w-2/3 m-auto lg:h-[100vh] md:h-[100vh] flex justify-center items-center">
          <Login />
        </div>
      </div>
      <div className="bg-[#FCDE58]">
        <div className="flex lg:hidden md:hidden sm:visible mobile:visible gap-3 items-center mb-10 sm:my-10 sm:ml-4 mobile:ml-4 mobile:my-10">
          <span
            onClick={() => navigate(-1)}
            className="mr-2 cursor-pointer text-2xl font-semibold"
          >
            ←
          </span>{" "}
          <h2 className="text-2xl font-semibold">Login</h2>
        </div>
        <img
          className="lg:h-[100vh] md:h-[100vh] sm:h-[350px] mobile:h-[350px] w-full"
          src={LoginImage}
          alt="img"
        />
      </div>
    </div>
  );
};

export default LoginPage;

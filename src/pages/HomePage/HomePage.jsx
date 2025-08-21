import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const { isAuthenticated, role } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (role === "Admin" || role === "Super Admin" || role === "Analytics") {
        navigate("/analytics-reports");
      } else {
        navigate("/ticket-management");
      }
    }
  }, [role, isAuthenticated, navigate]);

  return <div></div>;
};

export default HomePage;

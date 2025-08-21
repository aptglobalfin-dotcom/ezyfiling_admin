import React, { Suspense, useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";

import PrivateRoute from "./utils/PrivateRoute";
import LoadingSpinner from "./components/LoadingSpinner/LoadingSpinner";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import SupportLeads from "./pages/SupportLeads/SupportLeads";
import { message } from "antd";
import OfflinePage from "./pages/OfflinePage/OfflinePage";
import Summary from "./components/SupportLeads/Summary/Summary";
import { useDispatch, useSelector } from "react-redux";
import { fetchCountries } from "./redux/countriesSlice/countriesSlice";
import { getUserDetails } from "./redux/authSlice/authSlice";

const DashboardLayout = React.lazy(() =>
  import("./pages/DashboardLayout/DashboardLayout")
);
const LoginPage = React.lazy(() => import("./pages/LoginPage/LoginPage"));
const UnauthorizedPage = React.lazy(() =>
  import("./pages/UnauthorizedPage/UnauthorizedPage")
);
const NotFoundPage = React.lazy(() =>
  import("./pages/NotFoundPage/NotFoundPage")
);
const ServerErrorPage = React.lazy(() =>
  import("./pages/ServerErrorPage/ServerErrorPage")
);

const App = () => {
  const dispatch = useDispatch();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const isPermission = useSelector((state) => state?.auth?.user?.permissions);
  const { user } = useSelector((state) => state.auth);
  const { countries, status } = useSelector((state) => state.countries);

  useEffect(() => {
    if (user?._id) {
      if (status === "idle" && countries.length === 0) {
        dispatch(fetchCountries(user?._id));
      }
    }
  }, [dispatch, user?._id, countries.length, status]);

  useEffect(() => {
    user && dispatch(getUserDetails());
  }, [dispatch]);

  useEffect(() => {
    const updateOnlineStatus = () => {
      const onlineStatus = navigator.onLine;
      setIsOnline(onlineStatus);
      if (onlineStatus) {
        message.success("You are back online!");
      } else {
        message.error("You are offline. Check your internet connection.");
      }
    };

    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);

    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
    };
  }, []);

  if (!isOnline) {
    return (
      <Suspense fallback={<LoadingSpinner />}>
        <OfflinePage />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />.
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/"
          element={
            <PrivateRoute roles={["Admin", "Super Admin", "Analytics"]}>
              <DashboardLayout>
                <div>Page 1</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/analytics-reports"
          element={
            <PrivateRoute roles={["Admin", "Super Admin", "Analytics"]}>
              <DashboardLayout>
                <div>Page 1</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        {isPermission?.includes("CLIENT_DASHBOARD") && (
          <Route
            path="/client-management"
            element={
              <PrivateRoute
                roles={[
                  "Admin",
                  "Super Admin",
                  "Employee",
                  "Senior Consultant",
                  "Partners",
                ]}
              >
                <DashboardLayout>
                  <div>Page 1</div>
                </DashboardLayout>
              </PrivateRoute>
            }
          />
        )}
        <Route
          path="user-management"
          element={
            <PrivateRoute roles={["Admin", "Super Admin"]}>
              <DashboardLayout>
                <div>Page 2</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        {isPermission?.includes("INVOICE") && (
          <Route
            path="/invoice"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <div>Page 1</div>
                </DashboardLayout>
              </PrivateRoute>
            }
          />
        )}
        <Route
          path="revenue-management"
          element={
            <PrivateRoute roles={["Partners"]}>
              <DashboardLayout>
                <div>Page 1</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="ticket-management"
          element={
            <PrivateRoute
              roles={[
                "Admin",
                "Super Admin",
                "Employee",
                "Senior Consultant",
                "Partners",
              ]}
            >
              <DashboardLayout>
                <div>Page 3</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="ticket-detail"
          element={
            <PrivateRoute
              roles={[
                "Admin",
                "Super Admin",
                "Employee",
                "Senior Consultant",
                "Partners",
              ]}
            >
              <DashboardLayout>
                <div>Page 4</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="partner-management"
          element={
            <PrivateRoute
              roles={[
                "Admin",
                "Super Admin",
                isPermission?.includes("PARTNER_APPROVAL") && "Admin",
              ]}
            >
              <DashboardLayout>
                <div>Page 3</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="new-leads"
          element={
            <PrivateRoute
              roles={[
                "Admin",
                "Super Admin",
                isPermission?.includes("NEW_LEADS") && "Employee",
                "Senior Consultant",
                "Partners",
              ]}
            >
              <DashboardLayout>
                <div>Page 7</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="ticket-detail/:serviceId"
          element={
            <PrivateRoute
              roles={[
                "Admin",
                "Super Admin",
                "Employee",
                "Senior Consultant",
                "Partners",
              ]}
            >
              <DashboardLayout>
                <SupportLeads />
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="ticket-management/:serviceId"
          element={
            <PrivateRoute
              roles={[
                "Admin",
                "Super Admin",
                "Employee",
                "Senior Consultant",
                "Partners",
              ]}
            >
              <DashboardLayout>
                <Summary />
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/organization-chart"
          element={
            <PrivateRoute
              roles={["Admin", "Super Admin", "Employee", "Senior Consultant"]}
            >
              <DashboardLayout>
                <div>Page 8</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        <Route
          path="/coupons"
          element={
            <PrivateRoute
              roles={[
                "Admin",
                "Super Admin",
                "Employee",
                "Senior Consultant",
                "Partners",
              ]}
            >
              <DashboardLayout>
                <div>Page 9</div>
              </DashboardLayout>
            </PrivateRoute>
          }
        />
        {/* 404 Page Not Found */}
        <Route path="*" element={<NotFoundPage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="/error" element={<ServerErrorPage />} />
      </Routes>
    </Suspense>
  );
};

export default App;

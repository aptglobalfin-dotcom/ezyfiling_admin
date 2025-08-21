import React, { useState, useEffect, useRef } from "react";
import {
  LeftOutlined,
  RightOutlined,
  UserOutlined,
  DownOutlined,
  MoneyCollectOutlined,
} from "@ant-design/icons";
import {
  Button,
  Layout,
  Menu,
  theme,
  Avatar,
  Modal,
  Input,
  Form,
  message,
  Select,
} from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import AdminList from "../../components/UserManagement/AdminList";
import { logout } from "../../redux/authSlice/authSlice";
import { useDispatch, useSelector } from "react-redux";
import PartnerAdminList from "../../components/PartnerManagement/PartnerAdminList";
import AnalyticsPage from "../AnalyticsPage/AnalyticsPage";
import KeyIcon from "../../assets/icons/key.svg";
import LogoutIcon from "../../assets/icons/logout.svg";
import { getInitials } from "../../utils/getInitials";
import axiosInstance from "../../utils/axiosInstance";
import { ReactComponent as AdminAnalytics } from "../../assets/icons/adminAnalytics.svg";
import { ReactComponent as AdminTicket } from "../../assets/icons/adminTicket.svg";
import { ReactComponent as AdminAccess } from "../../assets/icons/adminAccess.svg";
import WIPLeadsList from "../../components/WIPLeads/WipLeadLists";
import ServiceDetails from "../../components/WIPLeads/ServiceDetails";
import NewLeads from "../NewLeads/NewLeads";
import DynamicModal from "../../components/DynamicModal/DynamicModal";
import SuccessIcon from "../../assets/icons/successIcon.svg";
import SupportLeads from "../SupportLeads/SupportLeads";
import Summary from "../../components/SupportLeads/Summary/Summary";
import { UserSwitchOutlined, DiffOutlined } from "@ant-design/icons";
import OrganisationTreePage from "../OrganisationTreePage/OrganisationTreePage";
import logo from "../../assets/icons/Yellow bg_logo.svg";
import Coupons from "../Coupons/Coupons";
import {
  clearSelectedCountryIds,
  setSelectedCountryIds,
} from "../../redux/countrySlice/countrySlice";
import Invoice from "../Invoice/Invoice";
import RevenueManagement from "../RevenueManagement/RevenueManagement";
import HomePage from "../HomePage/HomePage";
import ClientManagement from "../ClientManagement/ClientManagement";
const { Option } = Select;

const { Header, Sider, Content } = Layout;

const DashboardLayout = () => {
  const dropdownRef = useRef(null);
  const [collapsed, setCollapsed] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isDynamicModalVisible, setIsDynamicModalVisible] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  const { name, email, profileImage } = useSelector((el) => el.auth.user);
  const avatarUrl = profileImage?.fileUrl;
  const { role } = useSelector((el) => el.auth);
  const [form] = Form.useForm();
  const { countries } = useSelector((state) => state.countries);

  const isPermission = useSelector((state) => state?.auth?.user?.permissions);

  const handleClosePasswordModal = () => {
    setIsDynamicModalVisible(false);
  };

  const showPasswordModal = () => {
    setIsDynamicModalVisible(true);
  };

  const [selectedPage, setSelectedPage] = useState("analytics-reports");
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const handleOpenModal = () => {
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  const showModal = () => {
    setIsLogoutModalVisible(true);
  };

  const handleCancel = () => {
    setIsLogoutModalVisible(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearSelectedCountryIds());
    setIsModalVisible(false);
    window.location.reload();
  };

  const handleSendOtp = async () => {
    try {
      await axiosInstance.get("/api/v1/auth/org-user-send-otp");
      message.success("OTP sent successfully!");
    } catch (error) {
      console.error(error);
      message.error("Failed to send OTP");
    }
  };

  // Update selected page based on the URL
  useEffect(() => {
    const path = location.pathname.split("/").pop();
    const serviceDetailPage = location.pathname.split("/")[1];
    const dynamicId = location.pathname.split("/").pop();
    if (
      path === "user-management" ||
      path === "ticket-management" ||
      path === "ticket-detail" ||
      path === "partner-management" ||
      path === "new-leads" ||
      path === "analytics-reports" ||
      path === "organization-chart" ||
      path === "coupons" ||
      path === "invoice" ||
      path === "revenue-management" ||
      path === "client-management"
    ) {
      setSelectedPage(path);
    } else if (serviceDetailPage === "ticket-management" && dynamicId) {
      setSelectedPage("support-summary");
    } else if (serviceDetailPage === "ticket-detail" && dynamicId) {
      setSelectedPage("service-details");
    } else {
      setSelectedPage("");
    }
  }, [location]);

  // Render content based on selectedPage
  const renderContent = () => {
    switch (selectedPage) {
      case "analytics-reports":
        return <AnalyticsPage />;
      case "organization-chart":
        return <OrganisationTreePage />;
      case "coupons":
        return <Coupons />;
      case "user-management":
        return <AdminList />;
      case "partner-management":
        return <PartnerAdminList />;
      case "ticket-management":
        return <SupportLeads />;
      case "new-leads":
        return <NewLeads />;
      case "ticket-detail":
        return <WIPLeadsList />;
      case "service-details":
        return <ServiceDetails />;
      case "support-summary":
        return <Summary />;
      case "invoice":
        return <Invoice />;
      case "revenue-management":
        return <RevenueManagement />;
      case "client-management":
        return <ClientManagement />;
      default:
        return <HomePage />;
    }
  };

  // Handle menu item click
  const handleMenuClick = ({ key }) => {
    setSelectedPage(key);
    navigate(`/${key}`); // Navigate to the selected page
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const selectedCountryIds = useSelector(
    (state) => state.country.selectedCountryIds
  );

  const handleChange = (selectedIds) => {
    dispatch(setSelectedCountryIds(selectedIds));
  };

  const validateForm = () => {
    const values = form.getFieldsValue();
    const errors = form.getFieldsError();

    console.log(errors);
    const newPassword = values.newPassword;
    const confirmPassword = values.confirmPassword;
    const otp = values.otp;

    const isValidOtp = typeof otp === "string";
    const hasErrors = errors.some((f) => f.errors.length > 0);

    const allFieldsValid =
      newPassword?.length >= 8 && confirmPassword === newPassword && isValidOtp;

    setIsFormValid(allFieldsValid && !hasErrors);
  };

  return (
    <Layout style={{ height: "100vh" }}>
      {/* Header */}
      <Header
        style={{
          paddingRight: "16px",
          padding: "0",
          background: colorBgContainer,
          position: "fixed",
          width: "100%",
          zIndex: 1000,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <img className="max-h-full" src={logo} alt="" />

        {/* User Profile and Dropdown */}
        <div className="flex justify-end w-1/2 items-center gap-2">
          {(role === "Super Admin" || role === "Admin") && (
            <div
              className={`${
                selectedCountryIds?.length > 1 ? "w-fit" : "w-[30%]"
              } `}
            >
              <Select
                mode="multiple"
                style={{ width: "100%" }}
                placeholder="Select countries"
                value={selectedCountryIds}
                onChange={handleChange}
              >
                {countries?.data?.map((country) => (
                  <Option key={country._id} value={country._id}>
                    {country.name}
                  </Option>
                ))}
              </Select>
            </div>
          )}

          <div className="relative cursor-pointer" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 focus:outline-none"
            >
              {avatarUrl ? (
                <Avatar shape="square" src={avatarUrl} />
              ) : (
                <div className="w-10 h-10 bg-[#c6c6f7] text-[#6f6ff7] flex justify-center items-center rounded-md">
                  {getInitials(name)}
                </div>
              )}
              <div className="flex flex-col text-nowrap text-sm">
                <span>{name}</span>
                <span className="text-gray-500">{role}</span>
              </div>
              <DownOutlined />
            </button>

            {isDropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-fit bg-white border border-gray-200 shadow-lg rounded-md z-10"
                onClick={() => setIsDropdownOpen(false)} // Close dropdown on clicking outside
              >
                {/* User Info */}
                <div className="flex items-center gap-3 p-4 border-b border-gray-200">
                  <Avatar size={40} icon={<UserOutlined />} />
                  <div>
                    <p className="text-lg font-medium">{name}</p>
                    <p className="text-sm text-gray-500">{email}</p>
                  </div>
                </div>

                {/* Menu Items */}
                <div
                  className="flex items-center gap-2 px-4 py-3 text-sm cursor-pointer hover:bg-gray-100"
                  onClick={handleOpenModal}
                >
                  <img src={KeyIcon} alt="Change Password" />
                  <span>Change Password</span>
                </div>
                {role !== "Partners" && (
                  <div
                    className="flex items-center gap-2 px-4 py-3 text-sm cursor-pointer hover:bg-gray-100"
                    onClick={() => navigate("/organization-chart")}
                  >
                    <UserSwitchOutlined />
                    <span>Organization Chart</span>
                  </div>
                )}
                <div
                  className="flex items-center gap-2 px-4 py-3 text-sm text-red-500 cursor-pointer hover:bg-gray-100"
                  onClick={showModal}
                >
                  <img src={LogoutIcon} alt="Logout" />
                  <span>Logout</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Header>
      {/* Sidebar and Content */}
      <Layout style={{ marginTop: "64px", height: "calc(100vh - 64px)" }}>
        {/* Fixed Sidebar */}
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          width={250}
          collapsedWidth={80}
          style={{
            background: "#fff",
            boxShadow: "1px 0 10px rgba(0, 0, 0, 0.1)",
            overflow: "hidden",
            height: "100%",
            position: "fixed",
            left: 0,
            top: "64px", // Below the header
            bottom: 0,
          }}
        >
          <Menu
            theme="light"
            mode="inline"
            style={{
              height: "88%",
            }}
            selectedKeys={[
              selectedPage === "service-details"
                ? "ticket-detail"
                : selectedPage, // Map "serviceDetails" to "ticketDetail"
              selectedPage === "service-details" ? "ticket-detail" : null, // Ensure parent "ticketManagement" is also active
            ]?.filter(Boolean)} // Filter out null values
            onClick={handleMenuClick}
            items={[
              // Conditionally render Analytics & Reports based on role
              ...(role === "Super Admin" || role === "Admin"
                ? [
                    {
                      key: "analytics-reports",
                      icon: <AdminAnalytics />,
                      label: "Analytics & Reports",
                    },
                    {
                      key: "access-management",
                      icon: <AdminAccess />,
                      label: "Access Management",
                      children: [
                        {
                          key: "user-management",
                          label: "User Management",
                        },
                        isPermission?.includes("PARTNER_APPROVAL") && {
                          key: "partner-management",
                          label: "Partner Management",
                        },
                      ],
                    },
                  ]
                : []),
              {
                key: "ticket-management",
                icon: <AdminTicket />,
                label: "Ticket Management",
                children: [
                  isPermission?.includes("NEW_LEADS") && {
                    key: "new-leads",
                    label: "New Leads",
                  },
                  {
                    key: "ticket-detail",
                    label: "WIP Leads",
                  },
                  {
                    key: "ticket-management",
                    label: "Support Leads",
                  },
                ],
              },
              role?.toLowerCase() === "partners" && {
                key: "revenue-management",
                label: "Revenue Management",
                icon: <MoneyCollectOutlined />,
              },
              isPermission?.includes("CLIENT_DASHBOARD") && {
                key: "client-management",
                icon: <UserOutlined />,
                label: "Client Management",
              },
               isPermission?.includes("INVOICE") && {
                key: "invoice",
                icon: <MoneyCollectOutlined />,
                label: "Invoices",
              },
               isPermission?.includes("COUPON") && {
                key: "coupons",
                icon: <DiffOutlined />,
                label: "Coupons",
              },
            ]}
          />
          <Button
            type="text"
            icon={collapsed ? <RightOutlined /> : <LeftOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{
              fontSize: "16px",
              width: "100%",
            }}
          />
        </Sider>

        {/* Scrollable Content */}
        <Layout
          style={{
            marginLeft: collapsed ? "80px" : "250px", // Adjust content position based on sidebar collapse state
            transition: "margin-left 0.2s",
          }}
        >
          <Content
            style={{
              margin: "24px 16px",
              padding: 24,
              background: colorBgContainer,
              overflow: "auto", // Enable scroll here
              height: "100%", // Ensures full height for scroll
              borderRadius: "16px",
            }}
          >
            {renderContent()}
          </Content>
        </Layout>
      </Layout>
      <Modal
        title={
          <div className="flex flex-col items-start">
            <span>Change Password</span>
            <div className="w-full h-[1px] bg-gray-200 mt-2"></div>
          </div>
        }
        open={isModalVisible}
        onCancel={handleCloseModal}
        footer={null}
      >
        <Form
          layout="vertical"
          form={form}
          onValuesChange={validateForm}
          onFinish={async (values) => {
            try {
              const { newPassword, confirmPassword } = values;

              // Check if newPassword and confirmPassword match
              if (newPassword !== confirmPassword) {
                return Promise.reject(new Error("Passwords do not match!"));
              }
              // Send data to the backend
              const response = await axiosInstance.post(
                "/api/v1/organization/auth/reset-password",
                {
                  newPassword,
                  otp: values.otp,
                }
              );
              if (response.status === 201) {
                form.resetFields();
                handleCloseModal();
                showPasswordModal();
              } else {
                console.error("Failed to change password:", response.data);
              }
            } catch (error) {
              console.error("Error during password change:", error);
              message.error(
                error?.response?.data?.message || "Something went wrong!"
              );
            }
          }}
        >
          <Form.Item
            label="New Password"
            name="newPassword"
            rules={[
              { required: true, message: "Please create a new password" },
              { min: 8, message: "Password must be at least 8 characters" },
            ]}
          >
            <Input.Password placeholder="Create New Password" />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="confirmPassword"
            dependencies={["newPassword"]}
            rules={[
              { required: true, message: "Please confirm your password" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("newPassword") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match!"));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Confirm New Password" />
          </Form.Item>

          <Form.Item
            label="OTP"
            name="otp"
            rules={[{ required: true, message: "Please enter the OTP" }]}
          >
            <Input
              placeholder="Enter OTP"
              onChange={(e) => {
                const onlyNumbers = e.target.value.replace(/\D/g, ""); // Remove non-digits
                form.setFieldsValue({ otp: onlyNumbers });
              }}
              value={form.getFieldValue("otp")}
              maxLength={6} // Optional: restrict to 6 digits
              suffix={
                <Button
                  type="link"
                  onClick={handleSendOtp}
                  style={{ padding: 0 }}
                >
                  Send OTP
                </Button>
              }
            />
          </Form.Item>

          <div className="flex gap-2">
            <Button onClick={handleCloseModal} className=" w-full">
              Cancel
            </Button>
            <Button
              disabled={!isFormValid}
              type="primary"
              htmlType="submit"
              className="w-full"
            >
              Confirm
            </Button>
          </div>
        </Form>
      </Modal>

      <Modal
        title={
          <div className="flex flex-col items-start">
            <span>Are you sure you want to Logout?</span>
            <div className="w-full h-[1px] bg-gray-200 mt-2"></div>
          </div>
        }
        open={isLogoutModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <p className="h-[136px] py-6">
          You will be signed out from this device, but you can access your
          account again anytime.
        </p>

        <div className="flex gap-2 mt-4">
          <Button
            onClick={handleCancel}
            className="text-blue-500 w-full border-blue-500 hover:bg-blue-100"
          >
            No, Go Back
          </Button>
          <Button
            type="primary"
            danger
            onClick={handleLogout}
            className="bg-red-500 w-full hover:bg-red-600 text-white"
          >
            Log out
          </Button>
        </div>
      </Modal>

      <DynamicModal
        isOpen={isDynamicModalVisible}
        onClose={handleClosePasswordModal}
        heading={"Password Changed Successfully "}
        message="Congratulations! Your password has been Changed successfully."
        icon={SuccessIcon}
      />
    </Layout>
  );
};

export default DashboardLayout;

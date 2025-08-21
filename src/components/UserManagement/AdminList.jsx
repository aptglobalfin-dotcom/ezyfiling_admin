import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Drawer,
  Input,
  Space,
  Tag,
  Dropdown,
  Menu,
  message,
  Tooltip,
  Modal,
  Spin,
  Select,
  DatePicker,
} from "antd";
import {
  PlusOutlined,
  FilterOutlined,
  SearchOutlined,
  MoreOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import debounce from "lodash.debounce";

import CustomPagination from "../CustomPagination/CustomPagination";
import AdminDetails from "./AdminDetails";
import Filter from "./Filter";
import AddAdmin from "./AddAdmin";
import axiosInstance from "../../utils/axiosInstance";
import { fetchPermissions, fetchRoles } from "../../api";
import { useSelector } from "react-redux";
import { formatString } from "../../utils/formatString";
import { useNavigate } from "react-router-dom";
import { Option } from "antd/es/mentions";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { CONSTANTS } from "../../Constants";
import { formatIndianCurrencyZero } from "../../utils/FixToTwoDecimal";
const { RangePicker } = DatePicker;
const { Column } = Table;

const AdminList = () => {
  const { role } = useSelector((state) => state.auth);
  const [adminDetailsVisible, setAdminDetailsVisible] = useState(false);
  const [addAdminVisible, setAddAdminVisible] = useState(false);
  const [editAdminVisible, setEditAdminVisible] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [dataPerPage, setDataPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [visible, setVisible] = useState(false);
  const [usersList, setUserList] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [services, setServices] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [countriesList, setCountriesList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [render, setRender] = useState(false);
  const [isDeactivateMdal, setIsDeactivateMdal] = useState(false);
  const [userId, setUserId] = useState("");
  const [tabValue, setTabValue] = useState("1");
  const [loading, setLoading] = useState(false);
  const [search, setsearch] = useState();
  const [isPartnerDetails, setIsPartnerDetails] = useState(false);
  const [partnerDetails, setPartnerDetails] = useState({});
  const navigate = useNavigate();
  const [partnerId, setPartnerId] = useState(null);
  const [count, setCount] = useState({});
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1,
  });
  const statusOptions = {
    NEW_LEAD: [
      { label: "Open", id: "OPEN" },
      { label: "Connected", id: "CONNECTED" },
      { label: "Rejected", id: "REJECTED" },
      { label: "Future Reference", id: "FUTURE_REFERENCE" },
      { label: "Converted", id: "CONVERTED" },
    ],
    WIP_LEAD: [
      { label: "Unassigned", id: "FIRST_REVIEW" },
      { label: "Ongoing", id: "ON_GOING" },
      { label: "In Review", id: "IN_REVIEW" },
      { label: "Completed", id: "CLOSED" },
    ],
  };

  const userStats = [
    { key: "totalUsers", label: "Total Users", bgColor: "#b3c6e7" },
    { key: "activeUsers", label: "Active Users", bgColor: "#c5e0b3" },
    { key: "deletedUsers", label: "Deleted Users", bgColor: "#ffe59a" },
    { key: "inactiveUsers", label: "Inactive Users", bgColor: "#f7caab" },
  ];

  function StatsCards() {
    return (
      <div className="flex gap-4 flex-wrap">
        {userStats.map(({ key, label, bgColor }) => (
          <div
            key={key}
            className="rounded-lg p-4 text-center w-[250px]"
            style={{ backgroundColor: bgColor }}
          >
            <div className="text-sm text-gray-700 leading-tight">{label}</div>
            <div className="text-2xl font-bold mt-2">{count?.[key] || 0}</div>
          </div>
        ))}
      </div>
    );
  }

  const [leadType, setLeadType] = useState(null);
  const [status, setStatus] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [userList2, setUsersList2] = useState([]);
  const [filters, setFilters] = useState({
    designation: [],
    rights: [],
    userType: [],
    serviceLine: [],
    grade: [],
    reportingManager: null,
    sortBy: [],
    roles: [],
  });
  const selectedCountryIds = useSelector(
    (state) => state.country.selectedCountryIds
  );
  const { service, _id: logedUserId } = useSelector((state) => state.auth.user);
  const userData = useSelector((state) => state.auth);

  const filteredServices = services?.filter((item) =>
    service.includes(item.id)
  );

  useEffect(() => {
    const isBothDatesSelected = dateRange && dateRange[0] && dateRange[1];
    const isNoDateSelected =
      !dateRange ||
      (Array.isArray(dateRange) && dateRange.every((date) => !date));

    if (partnerId && (isBothDatesSelected || isNoDateSelected)) {
      fetchPartnerDetails(partnerId);
    }
  }, [partnerId, status, dateRange, leadType]);

  const allOptions = {
    designation: ["All", ...designations?.map((d) => d?.name)],
    rights: ["All", ...permissions],
    serviceLine: ["All", ...filteredServices?.map((s) => s?.name)],
    grade: ["All", ...designations?.map((d) => d?.grade)],
    sortBy: ["Latest", "Oldest"],
    reportingManagers: [...userList2?.map((s) => s?.name)],
    roles: ["All", ...roles?.map((s) => s?.name)],
    userType: ["All", "Active", "Inactive", "Deleted"],
  };

  // Toggle selection for Tags
  const toggleSelection = (category, value) => {
    setFilters((prev) => {
      if (category === "sortBy") {
        // If the selected value is already in the array, deselect it
        const isSelected = prev?.[category]?.includes(value);
        return {
          ...prev,
          [category]: isSelected ? [] : [value], // Deselect if selected, otherwise select only the clicked value
        };
      } else {
        if (value === "All") {
          // If "All" is selected, toggle between selecting all and deselecting all
          const isAllSelected = prev?.[category]?.includes("All");
          return {
            ...prev,
            [category]: isAllSelected ? [] : [...allOptions[category]], // Select/deselect all options
          };
        } else {
          // Normal toggle logic for individual options
          const updated = prev?.[category]?.includes(value)
            ? prev?.[category]?.filter((item) => item !== value) // Deselect
            : [...prev?.[category], value]; // Select

          const isAllDeselected = updated.length < allOptions[category].length;

          // Automatically include "All" if all non-"All" options are selected
          const isAllIncluded =
            updated.length === allOptions[category].length - 1 &&
            !updated.includes("All");

          return {
            ...prev,
            [category]: isAllIncluded
              ? [...allOptions[category]]
              : isAllDeselected
              ? updated?.filter((item) => item !== "All")
              : updated,
          };
        }
      }
    });
  };

  // Handle dropdown (Select) changes
  const handleDropdownChange = (category, value) => {
    setFilters({ ...filters, [category]: value });
  };

  // Check if any filter is selected
  const isFilterSelected = Object.values(filters).some((value) =>
    Array.isArray(value) ? value.length > 0 : value
  );

  const resetFilters = () => {
    setFilters({
      designation: [],
      rights: [],
      serviceLine: [],
      grade: [],
      reportingManager: null,
      sortBy: [],
      userType: [],
    });
    fetchUsersData(currentPage, dataPerPage);
  };

  const handleApplyFilter = () => {
    const selectedFilters = {
      designation: filters.designation
        ?.filter((name) => name !== "All")
        ?.map((name) => designations.find((d) => d.name === name)?._id),
      rights: filters.rights?.filter((right) => right !== "All"),
      serviceLine: filters.serviceLine
        ?.filter((name) => name !== "All")
        ?.map((name) => services.find((s) => s.name === name)?.id),
      grade: filters.grade
        ?.filter((grade) => grade !== "All")
        ?.map((grade) => {
          const designation = designations.find((d) => d.grade === grade);
          return designation ? designation.grade : null;
        }),
      reportingManager: userList2.find(
        (user) => user.name === filters.reportingManager
      )?.id,
      sortBy: filters.sortBy[0], // Use the first selected sortBy value
      roleIds: filters.roles
        ?.filter((role) => role !== "All")
        ?.map((roleName) => roles.find((r) => r.name === roleName)?._id)
        .join(","),
      userType: filters.userType.map((val) => val.toLowerCase()).join(","),
    };

    fetchUsersData(currentPage, dataPerPage, selectedFilters);
  };

  const showAdminDetails = (admin) => {
    setSelectedAdmin(admin);
    setAdminDetailsVisible(true);
  };
  const closeAdminDetailsDrawer = () => setAdminDetailsVisible(false);

  // Open Add Admin Drawer
  const showAddAdminDrawer = () => setAddAdminVisible(true);
  const closeAddAdminDrawer = () => setAddAdminVisible(false);
  const showEditAdminDrawer = () => setEditAdminVisible(true);
  const closeEditAdminDrawer = () => setEditAdminVisible(false);

  const handleMenuClick = async (action, id, status) => {
    try {
      if (action === "deactivate") {
        const isActive = !status;
        await axiosInstance.patch(`/api/v1/organization/user/${id}/status`, {
          isActive: isActive,
        });
        fetchUsersData(currentPage, dataPerPage);
        message.success(`User status updated successfully!`);
        setsearch("");
      } else if (action === "delete") {
        await axiosInstance.delete(`/api/v1/organization/user/${id}`);
        fetchUsersData(currentPage, dataPerPage);
        setIsDeactivateMdal(false);
        message.success(`User Deleted successfully!`);
      }

      // If the request is successful, show a success message
      // Optionally, refresh the table data here
    } catch (error) {
      // Handle errors
      console.error(`Error during ${action}:`, error);
      const errorMessage =
        error.response?.data?.message ||
        `Failed to ${action} user. Please try again.`;
      message.error(errorMessage);
    }
  };

  const fetchPartnerDetails = async (partnerId) => {
    try {
      let url = `/api/v1/leads/payment-summary?partnerId=${partnerId}`;

      if (leadType) {
        url += `&leadType=${leadType}`;
      }

      if (status) {
        url += `&leadStatus=${status}`;
      }

      if (dateRange && dateRange.length === 2 && dateRange[0] && dateRange[1]) {
        const [startDate, endDate] = dateRange;

        const isoStart = dayjs(startDate).utc().toISOString();
        const isoEnd = dayjs(endDate).endOf("day").utc().toISOString(); // 👈 includes full end day

        url += `&startDate=${isoStart}&endDate=${isoEnd}`;
      }

      const res = await axiosInstance(url);
      setPartnerDetails(res.data.data);
      return res?.data?.data;
    } catch (error) {
      console.error(error);
    }
  };

  const handleClearFilter = () => {
    setLeadType(null);
    setStatus(null);
    setDateRange(null);
  };

  useEffect(() => {
    handleClearFilter();
  }, [partnerId]);

  const handleDownLoad = () => {
    const filteredData = partnerDetails?.leadSummaries?.map((data) => ({
      "Lead Id": data?.leadNo,
      "Percentage Share": data.partnerShare?.percentageShare,
      "Status": CONSTANTS[data?.leadDetails?.status] || data?.leadDetails?.status,
      "Base price":
        data?.basePrice === null
          ? "Custom"
          : formatIndianCurrencyZero(data?.basePrice),
      "Partner Amount":
        data?.partnerShare?.totalShare === null
          ? "Manual"
          : formatIndianCurrencyZero(data?.partnerShare?.totalShare),
    }));

    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // Trigger browser download without file-saver
    XLSX.writeFile(workbook, `${partnerId}.xlsx`);
  };

  // Action Menu
  const renderActionMenu = (id, status) => (
    <Menu>
      <Menu.Item
        key="1"
        onClick={() => handleMenuClick("deactivate", id, status)}
      >
        {status ? "Deactivate" : "Activate"}
      </Menu.Item>
      {role === "Super Admin" && (
        <Menu.Item
          key="2"
          onClick={() => {
            setIsDeactivateMdal(true);
            setUserId(id);
          }}
        >
          Delete
        </Menu.Item>
      )}
    </Menu>
  );

  const fetchTeamData = async () => {
    try {
      let url = `/api/v1/organization/user/team?page=1&limit=1000`;
      const response = await axiosInstance.get(url);

      if (response?.status === 200) {
        const filteredData2 =
          response.data.data.users?.map((user) => ({
            designation: user.designation.name,
            name: user.name,
            countries: user.countries,
            service: user.service,
            id: user._id,
          })) || [];

        setUsersList2(filteredData2);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, [selectedCountryIds, selectedCountryIds?.length]);

  const fetchUsersData = async (
    page = 1,
    limit = 10,
    filters = {},
    query = ""
  ) => {
    try {
      setLoading(true);
      // Initialize an empty params object
      let params = {
        page,
        limit,
        ...(selectedCountryIds?.length > 0 && {
          countryIds: selectedCountryIds?.join(","),
        }),
      };

      // Conditionally add each filter to the params if it's available (not empty)
      if (
        filters.grade &&
        filters.grade.length > 0 &&
        filters.grade[0] !== "All"
      ) {
        params.grades = filters.grade.join(","); // Joining grades as comma-separated values
      }
      if (
        filters.designation &&
        filters.designation.length > 0 &&
        filters.designation[0] !== "All"
      ) {
        params.designationIds = filters.designation.join(","); // Joining designation IDs as comma-separated values
      }
      if (
        filters.rights &&
        filters.rights.length > 0 &&
        filters.rights[0] !== "All"
      ) {
        params.permissions = filters.rights.join(","); // Joining rights as comma-separated values
      }

      if (userData?.role === "Super Admin") {
        if (
          filters.serviceLine &&
          filters.serviceLine.length > 0 &&
          filters.serviceLine[0] !== "All"
        ) {
          params.serviceIds = filters.serviceLine.join(","); // Joining rights as comma-separated values
        }
      } else {
        if (
          filters.serviceLine &&
          filters.serviceLine.length > 0 &&
          filters.serviceLine[0] !== "All"
        ) {
          params.serviceIds = filters.serviceLine.join(","); // Joining rights as comma-separated values
        } else {
          params.serviceIds = service?.join(","); // Joining rights as comma-separated values
        }
      }

      if (filters?.sortBy?.length > 0) {
        params.latest = filters.sortBy === "Latest"; // Set latest to true or false based on the value of sortBy
      } else {
        params.latest = true;
      }
      if (filters?.reportingManager) {
        params.reportingManagerId = filters.reportingManager; // Set latest to true or false based on the value of sortBy
      }

      if (filters?.userType) {
        params.userStatus = filters.userType;
      }

      if (filters?.roleIds) {
        params.roleIds = filters.roleIds; // Set latest to true or false based on the value of sortBy
      }

      if (query) {
        params.search = query;
      }

      params.excludeUserIds = logedUserId;
      // Make the API request with the filtered params
      const response = await axiosInstance.get(`/api/v1/organization/user`, {
        params,
      });

      if (response?.data?.success) {
        const { users, pagination, counts } = response.data.data;
        setUserList(users);
        setCount(counts);
        setPagination(pagination);
        setVisible(false);
      }
    } catch (error) {
      console.log("error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const selectedFilters = {
      designation: filters.designation
        ?.filter((name) => name !== "All")
        ?.map((name) => designations.find((d) => d.name === name)?._id),
      rights: filters.rights?.filter((right) => right !== "All"),
      serviceLine: filters.serviceLine
        ?.filter((name) => name !== "All")
        ?.map((name) => services.find((s) => s.name === name)?.id),
      grade: filters.grade
        ?.filter((grade) => grade !== "All")
        ?.map((grade) => {
          const designation = designations.find((d) => d.grade === grade);
          return designation ? designation.grade : null;
        }),
      reportingManager: usersList.find(
        (user) => user.name === filters.reportingManager
      )?._id,
      sortBy: filters.sortBy[0], // Use the first selected sortBy value
      roleIds: filters.roles
        ?.filter((role) => role !== "All")
        ?.map((roleName) => roles.find((r) => r.name === roleName)?._id)
        .join(","),
    };
    fetchUsersData(currentPage, dataPerPage, selectedFilters, searchQuery);
  }, [
    currentPage,
    dataPerPage,
    searchQuery,
    render,
    selectedCountryIds?.length,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handlePageChange = (page) => {
    setCurrentPage(page.page);
    setDataPerPage(page.pageSize);
  };

  const handleSearch = debounce((value) => {
    setSearchQuery(value); // Update search query state
    setCurrentPage(1);
  }, 500);

  const checkFilters = () => {
    let isFilter = false;

    Object.keys(filters).forEach((key) => {
      const value = filters[key];
      if (
        (Array.isArray(value) && value.length > 0) || // Non-empty arrays
        (typeof value === "string" && value.trim() !== "") || // Non-empty strings
        (typeof value === "number" && !isNaN(value)) || // Valid numbers
        (value && typeof value === "object" && Object.keys(value).length > 0) // Non-empty objects
      ) {
        isFilter = true;
      }
    });

    return isFilter;
  };

  useEffect(() => {
    const fetchDesignations = async () => {
      try {
        const response = await axiosInstance.get(
          "/api/v1/organization/designations"
        );
        setDesignations(response.data.data);
      } catch (error) {
        console.error("Error fetching designations:", error.response?.data);
        message.error(
          error.response?.data.message || "Failed to fetch designations."
        );
      }
    };
    fetchDesignations();

    const fetchCountriesList = async () => {
      try {
        const response = await axiosInstance.get("/api/v1/services/countries");
        if (response.data.success) setCountriesList(response.data.data);
      } catch (error) {
        console.error(error.message || "Failed to fetch countries");
        message.error(error.message || "Failed to fetch countries.");
      }
    };
    fetchCountriesList();

    const getRoles = async () => {
      try {
        const data = await fetchRoles();
        setRoles(data.data);
      } catch (error) {
        console.error(error.message || "Failed to fetch roles");
        message.error(error.message || "Failed to fetch roles.");
      }
    };

    getRoles();

    const getPermissions = async () => {
      try {
        const data = await fetchPermissions();
        setPermissions(data.data);
      } catch (error) {
        console.error(error.message || "Failed to fetch roles");
        message.error(error.message || "Failed to fetch designations.");
      }
    };

    getPermissions();

    const fetchServices = async () => {
      try {
        const response = await axiosInstance.get("/api/v1/services");
        const serviceData = response.data.data?.map((service) => ({
          name: service.name,
          id: service.id,
        }));

        setServices(serviceData);
      } catch (error) {
        console.error("Error fetching services:", error);
      }
    };

    fetchServices();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <StatsCards />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "16px",
        }}
        className="mt-5"
      >
        <h2>User List</h2>
        <Space>
          <Input
            placeholder="Search by Name/ID"
            prefix={<SearchOutlined />}
            style={{ width: 200 }}
            value={search}
            onChange={(e) => {
              setsearch(e.target.value);
              handleSearch(e.target.value);
            }}
          />
          <Button
            onClick={showAddAdminDrawer}
            type="primary"
            icon={<PlusOutlined />}
            style={{
              backgroundColor: "#3E3EF7",
              color: "white",
              padding: "12px 16px",
            }}
          >
            Add User
          </Button>
        </Space>
      </div>
      <div className="flex justify-end">
        <Button
          className={`relative ${checkFilters() && "border-2 border-red-400"}`}
          icon={<FilterOutlined />}
          onClick={() => setVisible(true)}
        >
          Filter
          {checkFilters() && (
            <div className="h-2 w-2 bg-red-600 top-1 left-6 rounded-full absolute"></div>
          )}
        </Button>
      </div>
      {loading ? (
        <div className="min-h-80 w-full flex justify-center items-center">
          <Spin size="large" />
        </div>
      ) : (
        <Table
          dataSource={usersList}
          pagination={false}
          scroll={{ x: true }}
          rowKey="key"
        >
          <Column
            title="Employee ID"
            dataIndex="employee_id"
            render={(text, record) => (
              <span
                onClick={() => showAdminDetails(record)}
                style={{ color: "#5757F7", cursor: "pointer" }}
                className="underline"
              >
                {text || record?._id}
              </span>
            )}
          />
          <Column
            title="User Name"
            dataIndex="name"
            render={(data, record) => {
              return (
                <div className="flex items-center justify-between gap-2">
                  <span>{data}</span>
                  <div>
                    {record?.role?.name?.toLowerCase() === "partners" && (
                      <InfoCircleOutlined
                        onClick={() => {
                          setIsPartnerDetails(true);
                          fetchPartnerDetails(record?._id);
                          setPartnerId(record?._id);
                        }}
                        className="cursor-pointer hover:text-blue-400"
                      />
                    )}
                  </div>
                </div>
              );
            }}
          />
          <Column title="Mobile Number" dataIndex="phone" />
          <Column
            title="Service Line"
            dataIndex="service"
            render={(service) =>
              service?.map((el) => formatString(el.name)).join(", ")
            }
          />
          <Column
            title="Rights"
            dataIndex="permissions"
            render={(rights) => (
              <Space>
                {rights?.slice(0, 2)?.map((right, idx) => (
                  <Tag
                    key={idx}
                    style={{
                      backgroundColor: "#F6F6FF",
                      border: "1px solid #C6C6F7",
                      borderRadius: "20px",
                    }}
                  >
                    {formatString(right)}
                  </Tag>
                ))}
                {rights.length > 2 && (
                  <Tooltip
                    title={rights.slice(2)?.map(formatString).join(", ")} // Format each right using formatString
                    placement="top"
                    overlayStyle={{ maxWidth: "300px", whiteSpace: "normal" }}
                  >
                    <span style={{ color: "#5757F7", cursor: "pointer" }}>
                      +{rights.length - 2} More
                    </span>
                  </Tooltip>
                )}
              </Space>
            )}
          />

          <Column
            title="Status"
            dataIndex="isActive"
            render={(isActive, record) => (
              <Space>
                {record?.isDeleted ? (
                  <Tag color="red" style={{ borderRadius: "5px" }}>
                    Deleted
                  </Tag>
                ) : record?.isActive === true ? (
                  <Tag color="green" style={{ borderRadius: "5px" }}>
                    Active
                  </Tag>
                ) : record?.isActive === false ? (
                  <Tag color="yellow" style={{ borderRadius: "5px" }}>
                    Inactive
                  </Tag>
                ) : null}
              </Space>
            )}
          />
          {(role === "Super Admin" || role === "Admin") && (
            <Column
              title="Action"
              render={(text, record) => (
                <Dropdown
                  overlay={renderActionMenu(record._id, record.isActive)}
                  trigger={["click"]}
                >
                  <MoreOutlined style={{ cursor: "pointer" }} />
                </Dropdown>
              )}
            />
          )}
        </Table>
      )}

      <div
        style={{ marginTop: "16px", display: "flex", justifyContent: "end" }}
      >
        <CustomPagination
          totalCount={pagination?.total}
          currentPage={currentPage}
          dataPerPage={pagination?.limit}
          handlePageChange={handlePageChange}
        />
      </div>
      {/* Add Admin Drawer */}
      <Drawer
        title="Add User"
        width={500}
        onClose={closeAddAdminDrawer}
        open={addAdminVisible}
        placement="right"
      >
        <AddAdmin
          data={selectedAdmin}
          isEdit={false}
          closeAddAdminDrawer={closeAddAdminDrawer}
          selectedAdmin={selectedAdmin}
          roles={roles}
          permissions={permissions}
          designations={designations}
          services={services}
          countriesList={countriesList}
          setDesignations={setDesignations}
          setRender={setRender}
          closeAdminDetailsDrawer={closeAdminDetailsDrawer}
        />
      </Drawer>

      {/* edit drawer */}
      <Drawer
        title="Edit User"
        width={500}
        onClose={closeEditAdminDrawer}
        open={editAdminVisible}
        placement="right"
      >
        <AddAdmin
          data={selectedAdmin}
          isEdit={true}
          closeAddAdminDrawer={closeEditAdminDrawer}
          selectedAdmin={selectedAdmin}
          roles={roles}
          permissions={permissions}
          designations={designations}
          services={services}
          countriesList={countriesList}
          setDesignations={setDesignations}
          setRender={setRender}
          closeAdminDetailsDrawer={closeAdminDetailsDrawer}
          editAdminVisible={editAdminVisible}
        />
      </Drawer>

      <Drawer
        title="User Details"
        width={500}
        onClose={closeAdminDetailsDrawer}
        open={adminDetailsVisible}
        placement="right"
      >
        {selectedAdmin && (
          <AdminDetails
            selectedAdmin={selectedAdmin}
            showEditAdminDrawer={showEditAdminDrawer}
            permissions={permissions}
            adminDetailsVisible={adminDetailsVisible}
            tabValue={tabValue}
            setTabValue={setTabValue}
          />
        )}
      </Drawer>

      <Drawer
        title="Partner Details"
        width={1000}
        onClose={() => setIsPartnerDetails(false)}
        open={isPartnerDetails}
        placement="right"
      >
        <div className="flex justify-end gap-2 w-full items-end">
          <Button type="primary" onClick={handleClearFilter}>
            Clear
          </Button>
          {leadType || status || dateRange ? (
            <Button className="border" onClick={handleDownLoad}>
              Download
            </Button>
          ) : (
            <Button disabled onClick={handleDownLoad}>
              Download
            </Button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          {/* Lead Type */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium mb-1">Lead Type</label>
            <Select
              placeholder="Select Lead Type"
              value={leadType}
              onChange={(value) => {
                setLeadType(value);
                setStatus(null); // reset status on lead type change
              }}
              style={{ width: "100%" }}
            >
              <Option value="NEW_LEAD">New Lead</Option>
              <Option value="WIP_LEAD">WIP Lead</Option>
            </Select>
          </div>

          {/* Status */}
          {leadType && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium mb-1">Status</label>
              <Select
                placeholder="Select Status"
                value={status}
                onChange={setStatus}
                style={{ width: "100%" }}
                allowClear
              >
                {statusOptions[leadType]?.map((s) => (
                  <Option key={s.id} value={s.id}>
                    {s.label}
                  </Option>
                ))}
              </Select>
            </div>
          )}

          {/* Date Range */}
          {["closed", "converted"].includes(status?.toLowerCase()) && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium mb-1">Date Range</label>
              <RangePicker
                className="h-8"
                value={dateRange}
                onChange={setDateRange}
                size="small"
                disabledDate={(current) =>
                  current && current > dayjs().endOf("day")
                }
              />
            </div>
          )}
        </div>

        <Table
          dataSource={partnerDetails?.leadSummaries}
          pagination={false}
          scroll={{ x: true }}
          rowKey="key"
        >
          <Column
            title="Lead Id"
            dataIndex="leadId"
            render={(text, record) => (
              <span
                onClick={() => navigate(`/ticket-detail/${record?.leadId}`)}
                style={{ color: "#5757F7", cursor: "pointer" }}
                className="underline"
              >
                {record.leadNo || "-"}
              </span>
            )}
          />

          <Column
            title="Percentage Share (%)"
            dataIndex="percentageShare"
            render={(_, record) => (
              <span>{record?.partnerShare?.percentageShare}</span>
            )}
          />

          <Column
            title="Status"
            dataIndex="status"
            render={(_, record) => (
              <span>
                {CONSTANTS[record?.leadDetails?.status] ||
                  record?.leadDetails?.status}
              </span>
            )}
          />

          {/* <Column
            align="right"
            title="Base Price"
            dataIndex="basePrice"
            render={(_, record) => (
              <span>
                {record?.basePrice === null
                  ? "manual"
                  : formatIndianCurrencyZero(record?.basePrice)}
              </span>
            )}
          /> */}

          {/* <Column
            title="Lead Percentage Cut"
            dataIndex="partnerShare"
            render={(_, record) => {
              return (
                <div className="flex items-center justify-between gap-2">
                  <span>{record?.partnerShare?.totalShare}</span>
                </div>
              );
            }}
          /> */}
          <Column
            align="right"
            title="Base Price"
            dataIndex="basePrice"
            render={(_, record) => (
              <span>
                {record?.basePrice === null
                  ? "Custom"
                  : formatIndianCurrencyZero(record?.basePrice)}
              </span>
            )}
          />
          <Column
            title="Partner Amount"
            align="right"
            dataIndex="partnerShare"
            render={(_, record) => {
              return record?.partnerShare?.totalShare === null
                ? "Manual"
                : formatIndianCurrencyZero(record?.partnerShare?.totalShare);
            }}
          />
        </Table>
      </Drawer>

      <Drawer
        title="Filters & Sorting"
        placement="right"
        onClose={() => setVisible(false)}
        open={visible}
        width={500}
      >
        <Filter
          allOptions={allOptions}
          filters={filters}
          toggleSelection={toggleSelection}
          handleDropdownChange={handleDropdownChange}
          resetFilters={resetFilters}
          handleApplyFilter={handleApplyFilter}
          isFilterSelected={isFilterSelected}
          roles={roles}
          permissions={permissions}
          designations={designations}
          services={services}
        />
      </Drawer>

      {
        <Modal
          title={
            <div className="flex flex-col items-start">
              <span>Are you sure you want to delete?</span>
              <div className="w-full h-[1px] bg-gray-200 mt-2"></div>
            </div>
          }
          open={isDeactivateMdal}
          onCancel={() => setIsDeactivateMdal(false)}
          footer={null}
        >
          <p className="h-[136px] py-6">
            This action cannot be undone. This will permanently delete the user.
          </p>

          <div className="flex gap-2 mt-4">
            <Button
              onClick={() => setIsDeactivateMdal(false)}
              className="text-blue-500 w-full border-blue-500 hover:bg-blue-100"
            >
              No, Go Back
            </Button>
            <Button
              type="primary"
              danger
              onClick={() => {
                handleMenuClick("delete", userId);
              }}
              className="bg-red-500 w-full hover:bg-red-600 text-white"
            >
              Delete
            </Button>
          </div>
        </Modal>
      }
    </div>
  );
};

export default AdminList;

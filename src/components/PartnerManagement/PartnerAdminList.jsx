import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Drawer,
  Input,
  Space,
  Tag,
  message,
  Tooltip,
  Spin,
} from "antd";
import {
  FilterOutlined,
  SearchOutlined,
  ExportOutlined,
  CloseOutlined,
} from "@ant-design/icons";

import CustomPagination from "../CustomPagination/CustomPagination";
import PartnerFilter from "./PartnerFilter";
import ProfileDetails from "./ProfileDetails";
import axiosInstance from "../../utils/axiosInstance";
import { formatString, formatDates } from "../utils/commons";
import * as XLSX from "xlsx";
import { useSelector } from "react-redux";

const { Column } = Table;

const PartnerAdminList = () => {
  const [partnerServiceList, setPartnerServiceList] = useState([]);
  const [dataPerPage, setDataPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [visible, setVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showProfileDetailsModal, setShowProfileDetailsModal] = useState(false);
  const [profileRecordId, setProfileCardId] = useState(null);
  const [isActionTriggered, setIsActionTiggered] = useState(false);
  const [services, setServices] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1,
  });
  const [count, setCount] = useState({});
  const [loading, setLoading] = useState(false);
  const selectedCountryIds = useSelector(
    (state) => state.country.selectedCountryIds
  );
  const userData = useSelector((state) => state.auth);

  const Tabs = [
    { label: "All", value: "" },
    { label: "Unverified", value: "unverified" },
    { label: "Verified", value: "verified" },
    { label: "Rejected", value: "rejected" },
  ];
  const [activeTab, setActiveTab] = useState(Tabs[0]);

  const [filters, setFilters] = useState({
    serviceLine: [],
    sortBy: [],
    year: null,
  });

  const { service } = useSelector((state) => state.auth.user);
  const filteredServices = services?.filter((item) =>
    service.includes(item.id)
  );

  const allOptions = {
    serviceLine: ["All", ...filteredServices?.map((s) => s.name)],
    sortBy: ["Latest", "Oldest"],
    years: [2020, 2021, 2022, 2023, 2024, 2025],
  };

  const fetchPartnerServices = async (
    page = 1,
    limit = 10,
    filters = {},
    tab = {},
    isSearchAllowed = true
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
      const services = filters?.serviceLine?.filter(
        (service) => service.toLowerCase() != "all"
      );
      //adding extra filter properties to params

      if (userData?.role === "Super Admin") {
        if (services && services.length > 0) {
          params.services = services?.join(","); // Joining grades as comma-separated values
        }
      } else {
        if (services && services.length > 0) {
          params.services = services?.join(","); // Joining grades as comma-separated values
        } else {
          params.serviceIds = userData?.user?.service?.join(","); // Joining rights as comma-separated values
        }
      }

      if (filters?.year) params.year = filters?.year;
      if (filters?.sortBy?.length > 0)
        params.orderBy =
          filters?.sortBy[0].toLowerCase() !== "latest" ? "asc" : "desc";
      if (tab && tab?.value) params.status = tab?.value.toLowerCase();
      if (isSearchAllowed && searchQuery) params.search = searchQuery;

      const response = await axiosInstance.get("/api/v1/partner-onboarding/", {
        params,
      });
      if (response?.data?.success) {
        const { partners, pagination, counts } = response.data.data;
        setPartnerServiceList(partners);
        setCount(counts);
        setPagination(pagination); // Update pagination data from API
        setIsActionTiggered(false);
        return response?.data?.data?.partners;
      }
    } catch (error) {
      console.error("Error fetching services:", error);
      message.error(
        error?.response?.data?.message ||
          `Failed to load partner listing data !`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartnerServices(currentPage, dataPerPage, filters, activeTab);
  }, [currentPage, activeTab, selectedCountryIds?.length]);

  useEffect(() => {
    if (searchQuery.length >= 0) {
      const timer = setTimeout(() => {
        fetchPartnerServices(currentPage, dataPerPage, filters, activeTab);
      }, 300); // Delay of 1000ms

      // Cleanup the previous timeout if searchQuery changes before timeout
      return () => {
        clearTimeout(timer);
      };
    }
  }, [searchQuery]);

  useEffect(() => {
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
        message.error(
          error?.response?.data?.message || `Failed to load service data !`
        );
      }
    };

    fetchServices();
  }, []);

  useEffect(() => {
    if (isActionTriggered)
      fetchPartnerServices(currentPage, dataPerPage, filters, activeTab);
  }, [isActionTriggered]);

  const handleTabChange = (tabItem) => {
    setPartnerServiceList([]);
    setActiveTab(tabItem);
    fetchPartnerServices(currentPage, dataPerPage, filters, tabItem);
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

          // If any individual option is deselected, ensure "All" is removed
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

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Handle dropdown (Select) changes
  const handleDropdownChange = (category, value) => {
    setFilters({ ...filters, [category]: value });
  };

  // Check if any filter is selected
  const isFilterSelected = Object.values(filters).some((value) =>
    Array.isArray(value) ? value.length > 0 : value
  );

  //Reset the filter for side bar
  const resetFilters = () => {
    setFilters({
      serviceLine: [],
      sortBy: [],
      year: null,
    });
    fetchPartnerServices(currentPage, dataPerPage, {}, activeTab);
  };

  //Method to handle apply filter for side bar
  const handleApplyFilter = () => {
    const selectedFilters = {
      serviceLine: filters.serviceLine
        ?.filter((name) => name !== "All")
        ?.map((name) => services.find((s) => s.name === name)?.name),
      year: filters?.year,
      sortBy: filters.sortBy.length > 0 ? filters.sortBy : [], // Use the first selected sortBy value
    };

    setVisible(false);
    fetchPartnerServices(currentPage, dataPerPage, selectedFilters, activeTab);
    setCurrentPage(1);
  };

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

  const downloadFileInXlFormat = (downloadData = []) => {
    const exportHeaders = [
      "Registration ID",
      "Partner Name",
      "Mobile Number",
      "Email ID",
      "Status",
      "Services",
      "Registration Date",
    ]; // Define headers explicitly or extract them dynamically based on your columns

    const exportData = [
      exportHeaders, // Add header row
      ...downloadData?.map((record) => [
        record?._id, // Partner ID
        record?.fullName, // User Name
        record?.phoneNumber, // User Mobile NUmber,
        record?.email, // User Email ID,
        record?.status, // User Status,
        record?.services?.map((service) => formatString(service)).join(", "), //Services
        formatDates(record?.createdAt) || "NA", // Service End Date
      ]),
    ];

    // Create a new workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(exportData);

    // Append the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, "Partner Data");

    // Write the workbook to a file
    XLSX.writeFile(wb, "PartnerData.xlsx");

    message.success("Data Exported Successfully");
    fetchPartnerServices(currentPage, dataPerPage, filters, activeTab);
  };

  const handleDownload = async () => {
    const res = await fetchPartnerServices(
      currentPage,
      100000000,
      filters,
      activeTab
    );

    downloadFileInXlFormat(res);
  };

  //Methos to open partner details pop up
  const handleRegistrationLink = (profileData) => {
    setProfileCardId(profileData?._id);
    setShowProfileDetailsModal(true);
  };

  //Methods to handle clear search
  const handleClearSearch = () => {
    setSearchQuery("");
    fetchPartnerServices(currentPage, dataPerPage, filters, activeTab, false);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page.page);
    setDataPerPage(page.pageSize);
  };

  const partnerStats = [
    { key: "totalPartners", label: "Total Partners", bgColor: "#b3c6e7" },
    { key: "verifiedPartners", label: "Verified Partners", bgColor: "#c5e0b3" },
    {
      key: "unverifiedPartners",
      label: "Unverified Partners",
      bgColor: "#ffe59a",
    },
    { key: "rejectedPartners", label: "Rejected Partners", bgColor: "#f7caab" },
  ];

  function StatsCards() {
    return (
      <div className="flex gap-4 flex-wrap">
        {partnerStats.map(({ key, label, bgColor }) => (
          <div
            key={key}
            style={{ backgroundColor: bgColor }}
            className={`rounded-lg text-center p-4 w-[250px]`}
          >
            <div className="text-sm text-gray-600 leading-tight">{label}</div>
            <div className="text-2xl font-bold mt-2">{count?.[key]}</div>
          </div>
        ))}
      </div>
    );
  }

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
        <h2>Partner List</h2>
        <div className="flex justify-end">
          <Space>
            <Input
              placeholder="Search by Name/Id"
              suffix={
                searchQuery ? (
                  <CloseOutlined
                    onClick={handleClearSearch}
                    style={{ cursor: "pointer" }}
                  />
                ) : (
                  <SearchOutlined />
                )
              }
              style={{ width: 200 }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Space>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "16px",
        }}
        className="border-b-2 border-b-[#F2F2F2]"
      >
        <div className="flex space-x-4 justify-start items-center">
          {Tabs?.map((tabItem, index) => (
            <div
              key={index}
              className={`rounded-l-lg rounded-r-lg py-2 px-2 text-sm leading-[21px] font-normal cursor-pointer ${
                activeTab?.label === tabItem.label
                  ? "bg-[#F1F0FA] text-[#3E3EF7]"
                  : "text-[#898384] hover:bg-[#F1F0FA] hover:font-semibold"
              }`}
              onClick={() => handleTabChange(tabItem)}
            >
              {tabItem.label}
            </div>
          ))}
        </div>
        <div className="flex gap-[8px] justify-end">
          <Button
            className={`relative ${
              checkFilters() && "border-2 border-red-400"
            }`}
            icon={<FilterOutlined />}
            onClick={() => setVisible(true)}
          >
            Filter
            {checkFilters() && (
              <div className="h-2 w-2 bg-red-600 top-1 left-6 rounded-full absolute"></div>
            )}
          </Button>
          <Button onClick={handleDownload}>
            Download <ExportOutlined />
          </Button>
        </div>
      </div>
      {loading ? (
        <div className="min-h-80 w-full flex justify-center items-center">
          <Spin size="large" />
        </div>
      ) : (
        <Table
          dataSource={partnerServiceList}
          pagination={false}
          scroll={{ x: true }}
          rowKey="key"
        >
          <Column
            title="Partner Name"
            dataIndex="fullName"
            render={(text, record) => (
              <span
                onClick={() => {
                  handleRegistrationLink(record);
                }}
                style={{ color: "#5757F7", cursor: "pointer" }}
                className="underline"
              >
                {text}
              </span>
            )}
          />
          <Column title="Mobile Number" dataIndex="phoneNumber" />
          <Column title="Email Id" dataIndex="email" />
          {activeTab?.label == "All" && (
            <Column
              title="Status"
              dataIndex="status"
              render={(status) => (
                <Space>
                  {status === "verified" ? (
                    <Tag color="green" style={{ borderRadius: "5px" }}>
                      Verified
                    </Tag>
                  ) : status === "unverified" ? (
                    <Tag color="blue" style={{ borderRadius: "5px" }}>
                      Unverified
                    </Tag>
                  ) : status === "rejected" ? (
                    <Tag color="red" style={{ borderRadius: "5px" }}>
                      Rejected
                    </Tag>
                  ) : null}
                </Space>
              )}
            />
          )}

          <Column
            title="Service Line"
            dataIndex="services"
            render={(serviceItems) => (
              <Space>
                {serviceItems.slice(0, 2)?.map((service, idx) => (
                  <Tag
                    key={idx}
                    style={{
                      backgroundColor: "#F6F6FF",
                      border: "1px solid #C6C6F7",
                      borderRadius: "20px",
                    }}
                  >
                    {formatString(service)}
                  </Tag>
                ))}
                {serviceItems.length > 2 && (
                  <Tooltip
                    title={serviceItems.slice(2)?.map(formatString).join(", ")} // Format each right using formatString
                    placement="top"
                    overlayStyle={{ maxWidth: "300px", whiteSpace: "normal" }}
                  >
                    <span style={{ color: "#5757F7", cursor: "pointer" }}>
                      +{serviceItems.length - 2} More
                    </span>
                  </Tooltip>
                )}
              </Space>
            )}
          />
          <Column
            title="Registration Date"
            dataIndex="createdAt"
            render={(date) => <Space>{formatDates(date)}</Space>}
          />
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

      <Drawer
        title="Filters & Sorting"
        placement="right"
        onClose={() => setVisible(false)}
        open={visible}
        width={500}
      >
        <PartnerFilter
          allOptions={allOptions}
          filters={filters}
          toggleSelection={toggleSelection}
          handleDropdownChange={handleDropdownChange}
          resetFilters={resetFilters}
          handleApplyFilter={handleApplyFilter}
          isFilterSelected={isFilterSelected}
        />
      </Drawer>

      {showProfileDetailsModal && (
        <ProfileDetails
          id={profileRecordId}
          setIsActionTiggered={setIsActionTiggered}
          setShowProfileDetailsModal={setShowProfileDetailsModal}
          showProfileDetailsModal={showProfileDetailsModal}
        />
      )}
    </div>
  );
};

export default PartnerAdminList;

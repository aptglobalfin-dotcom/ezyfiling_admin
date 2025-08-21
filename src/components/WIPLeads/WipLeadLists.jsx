import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Drawer,
  Input,
  Space,
  Dropdown,
  Menu,
  Spin,
  message,
  Switch,
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  FilterOutlined,
  SearchOutlined,
  ExportOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import WIPFilter from "./Filter";
import * as XLSX from "xlsx";
import CustomPagination from "../CustomPagination/CustomPagination";
import CardContainer from "./CardsContainer";
import AssignConsultantModal from "./Components/AssignConsultantModal";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchLeads,
  fetchServiceLines,
  getConsultantList,
  getLeadsCount,
  updateConsultant,
} from "../../redux/LeadsSlice/LeadsSlice";
import dayjs from "dayjs";
import { CONSTANTS } from "../../Constants";
import StatusTag from "../NewLeads/Status/StatusTag";
import UpdateStatusCard from "./Components/StatusCard";
import axiosInstance from "../../utils/axiosInstance";
import { hasPermission } from "../../utils/hasPermission";

const { Column } = Table;

const WIPLeadsList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const wipLeads = useSelector((state) => state?.lead?.leads?.data);
  const isLeadsLoading = useSelector((state) => state?.lead?.loading);

  const { service } = useSelector((state) => state.auth.user);

  const { serviceLines } = useSelector((state) => state?.lead);
  const { data } = serviceLines;
  const filteredServices = data?.filter((item) => service.includes(item.id));
  const services = filteredServices?.map((item) => item?.name);
  const [dataPerPage, setDataPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [visible, setVisible] = useState(false);
  const [consultantSearch, setConsultantSearch] = useState("");
  const [leadData, setLeadData] = useState(null);
  const [isEditConstultant, setIsEditConstultant] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [leadId, setLeadId] = useState("");
  const [assignedTeam, setAssignedTeam] = useState([]);
  const [search, setsearch] = useState();
  const [leadDataforStatus, setLeadDataForStatus] = useState(null);
  const [userSearch, setUserSearch] = useState();
  const [users, setUsers] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [visibleAssignConsultantModal, setVisibleAssignConsultantModal] =
    useState(false);

  const { role } = useSelector((state) => state.auth);
  const selectedCountryIds = useSelector(
    (state) => state.country.selectedCountryIds
  );
  const [teamSearch, setTeamSearch] = useState();
  const [teamIds, setTeamIds] = useState([]);
  const [filters, setFilters] = useState({
    serviceLine: [],
    sortBy: [],
    country: null,
    state: null,
    teamIds: [],
  });
  const [countriesList, setCountriesList] = useState([]);
  const { user } = useSelector((state) => state.auth);
  const [isPriority, setIsPriority] = useState(false);

  const Tabs = [
    { label: "All", id: "All" },
    { label: "First Review", id: "FIRST_REVIEW" },
    { label: "Ongoing", id: "ON_GOING" },
    { label: "In Review", id: "IN_REVIEW" },
    { label: "Completed", id: "CLOSED" },
  ];
  const [activeTab, setActiveTab] = useState(Tabs[0].label);

  const fetchTeamData = async () => {
    try {
      let url = `/api/v1/organization/user?page=1&limit=1000`;

      if (userSearch) {
        url =
          "/api/v1/organization/user?page=1&limit=1000&" +
          `&search=${userSearch}`;
      }

      const response = await axiosInstance.get(url);

      if (response?.status === 200) {
        const data =
          response.data.data.users?.map((user) => ({
            name: user?.name,
            id: user._id,
            designation: user?.designation?.name,
            role: user?.role?.name,
            countries: user?.countries,
            service: user?.service,
          })) || [];

        setTeamIds(data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchTeamData();
    fetchUser();
  }, [teamSearch, selectedCountryIds, selectedCountryIds?.length]);

  const getIdsByServiceLine = () => {
    const serviceLines = filters.serviceLine?.map(
      (line) => line?.toUpperCase()?.replace(/\s+/g, "_") // Convert to uppercase and replace spaces with underscores
    );

    // Filter matching items and return their IDs
    return data
      ?.filter((item) => serviceLines.includes(item?.name))
      ?.map((item) => item.id)
      .join(",");
  };

  const leadsCardData = useSelector(
    (state) => state.lead.leadsCount?.data?.data
  );

  const handleGetPriority = () => {
    setCurrentPage(1);
    setIsPriority((prev) => !prev); // Toggle priority
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, selectedCountryIds]);

  useEffect(() => {
    dispatch(
      getLeadsCount({
        leadType: "WIP_LEAD",
        serviceIds: getIdsByServiceLine(),
        countryIds: selectedCountryIds,
      })
    );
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
  }, [dispatch, selectedCountryIds]);

  const formattedServices = services?.map((item) => {
    return CONSTANTS[item];
  });

  const allOptions = {
    serviceLine: ["All", ...formattedServices],
    country: countriesList,
    users: usersList,
    teams: teamIds,
    sortBy: ["Latest", "Oldest"],
  };

  const fetchUser = async () => {
    try {
      let url = `/api/v1/organization/user?page=1&limit=1000`;

      if (userSearch) {
        url =
          "/api/v1/organization/user?page=1&limit=1000&" +
          `&search=${userSearch}`;
      }

      const response2 = await axiosInstance.get(url);
      const filteredData2 =
        response2.data.data.users?.map((user) => ({
          designation: user.designation?.name,
          name: user?.name,
          countries: user.countries,
          service: user.service,
          id: user._id,
        })) || [];
      setUsersList(filteredData2);
    } catch (error) {
      console.error("Error while calling API:", error);
    }
  };

  const handleTabChange = (tabLabel) => {
    setActiveTab(tabLabel);
  };

  const toggleSelection = (category, value) => {
    setFilters((prev) => {
      if (category === "sortBy") {
        const isSelected = prev?.[category]?.includes(value);
        return {
          ...prev,
          [category]: isSelected ? [] : [value], // Deselect if selected, otherwise select only the clicked value
        };
      }
      if (category === "assigneIds") {
        return {
          ...prev,
          [category]: [value],
        };
      }
      if (category === "teamIds") {
        return {
          ...prev,
          [category]: [value],
        };
      } else {
        if (value === "All") {
          const isAllSelected = prev?.[category]?.includes("All");
          return {
            ...prev,
            [category]: isAllSelected ? [] : [...allOptions[category]],
          };
        } else {
          const updated = prev?.[category]?.includes(value)
            ? prev?.[category]?.filter((item) => item !== value)
            : [...prev?.[category], value]; // Select
          const isAllDeselected = updated.length < allOptions[category].length;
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
  const isFilterSelected = Object.values(filters).some((value) => {
    if (Array.isArray(value)) {
      return value.some((v) => v !== ""); // at least one non-empty string
    }
    return Boolean(value);
  });

  const IndiaId = allOptions?.country?.find(
    (country) => country?.name === "India"
  );

  const resetFilters = () => {
    setAssignedTeam([]);
    setFilters({
      serviceLine: [],
      sortBy: [],
      country: null,
      state: null,
      teamIds: [],
      assigneeIds: [],
      assigneIds: [],
    });
    setUsers([]);
    dispatch(
      getLeadsCount({
        leadType: "WIP_LEAD",
        serviceIds: "",
        countryIds: selectedCountryIds,
      })
    );
    setCurrentPage(1);
    dispatch(
      fetchLeads({
        page: 1,
        limit: dataPerPage,
        status: activeTab,
        leadType: "WIP_LEAD",
        countryIds: selectedCountryIds,
        latest: true,
      })
    );
  };

  useEffect(() => {
    const filters = { searchText: consultantSearch };
    dispatch(getConsultantList(filters));
  }, [consultantSearch, dispatch]);

  const handleDownloadData = async () => {
    const isFilterApplied = checkFilters();
    const response = await dispatch(
      fetchLeads({
        page: 1,
        limit: 1000000, // High limit to get all records
        status: activeTab,
        leadType: "WIP_LEAD",
        countryIds: selectedCountryIds,
        filter: isFilterApplied
          ? {
              service: getIdsByServiceLine(),
              sort: filters.sortBy[0] === "Latest" ? true : false,
              country: filters.country,
              priority: isPriority,
              state: IndiaId?._id === filters.country ? filters.state : null,
            }
          : undefined,
      })
    );

    try {
      // Check if any filter is applied

      // Fetch all data based on current filters (or all data if no filters)

      const dataToExport = response.payload.data.leads;

      const exportHeaders = [
        "Service ID",
        "Plan Name",
        "Service Name",
        "User Name",
        "Assigned Consultant",
        "TAT",
        "Status",
        "Service Start Date",
        "Service End Date",
      ];

      const exportData = [
        exportHeaders,
        ...dataToExport?.map((record) => [
          record?.leadNo,
          CONSTANTS[record?.plan?.name],
          record?.plan?.service?.name,
          record?.createdBy?.fullName,
          record?.assignedTo?.name || "Unassigned",
          record?.closedTat || "-",
          record?.status,
          dayjs(record?.startDate).format("D MMM YYYY") || "NA",
          dayjs(record?.endDate).format("D MMM YYYY") || "NA",
        ]),
      ];

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(exportData);
      XLSX.utils.book_append_sheet(wb, ws, "WIP Leads");
      XLSX.writeFile(wb, "WIPLeads.xlsx");

      message.success("Data exported successfully!");
      dispatch(
        fetchLeads({
          page: 1,
          limit: dataPerPage, // High limit to get all records
          status: activeTab,
          countryIds: selectedCountryIds,
          leadType: "WIP_LEAD",
          filter: isFilterApplied
            ? {
                service: getIdsByServiceLine(),
                sort: filters.sortBy[0] === "Latest" ? true : false,
                country: filters.country,
                priority: isPriority,
                state: IndiaId?._id === filters.country ? filters.state : null,
              }
            : undefined,
        })
      );
    } catch (error) {
      console.error("Error exporting data:", error);
      message.error("Failed to export data");
    }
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

  const renderActionMenu = (data) => (
    <Menu>
      <Menu.Item
        key="1"
        onClick={() => {
          const filters = { limit: 1000 };
          dispatch(getConsultantList({ consultantSearch, ...filters }));
          setIsEditConstultant(true);
        }}
      >
        {data.status === "FIRST_REVIEW"
          ? "Assign Consultant"
          : "Change Consultant"}
      </Menu.Item>
    </Menu>
  );

  const handlePageChange = ({ page, pageSize }) => {
    setCurrentPage(page);
    setDataPerPage(pageSize);
    handleApplyFilter({ page, pageSize });
  };

  const handleApplyFilter = (overrideParams = {}) => {
    const serviceIds = getIdsByServiceLine();
    const filterParams = {
      page: overrideParams.page || currentPage,
      limit: overrideParams.pageSize || dataPerPage,
      countryIds: selectedCountryIds,
      status: activeTab,
      search: search,
      leadType: "WIP_LEAD",
      filter: {
        service: serviceIds,
        sort:
          filters.sortBy.length === 0
            ? true
            : filters.sortBy[0] === "Latest"
            ? true
            : false,
        country: filters.country,
        state: filters?.state,
        teamId: filters?.teamIds?.join(","),
        priority: isPriority,
        assigneIds: filters?.assigneIds?.join(","),
      },
    };

    // Handle edge cases
    if (!filterParams?.filter.service) delete filterParams?.filter.service;
    if (!filterParams?.filter.country) delete filterParams?.filter.country;
    if (!filterParams?.filter.state) delete filterParams?.filter.state;
    if (!filterParams?.filter.teamId) delete filterParams?.filter.teamId;
    if (!filterParams?.filter.isPriority)
      delete filterParams?.filter.isPriority;
    if (!filterParams?.filter.assigneeIds)
      delete filterParams?.filter.assigneeIds;

    dispatch(
      getLeadsCount({
        leadType: "WIP_LEAD",
        countryIds: selectedCountryIds,
        serviceIds: getIdsByServiceLine(),
        assigneIds: filters?.assigneIds,
        teamId: filters?.teamIds,
      })
    );

    dispatch(fetchLeads(filterParams));
    setVisible(false);
  };

  useEffect(() => {
    handleApplyFilter();
  }, [
    search,
    dispatch,
    activeTab,
    selectedCountryIds,
    currentPage,
    isPriority,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const handleRegistrationLink = (profileData) => {
    navigate(`/ticket-detail/${profileData?._id}`);
  };

  const handleCloseStatusModal = () => {
    setIsModalVisible(false);
  };

  const handleOpenModal = (status, record) => {
    setLeadId(record?._id);
    setLeadDataForStatus(record);
    setSelectedStatus(status);
    setIsModalVisible(true);
  };

  const handlePriorityToggle = async (record, checked) => {
    try {
      const response = await axiosInstance.patch(
        `/api/v1/leads/${record._id}/priority`,
        { priority: checked }
      );
      if (response?.data?.success) {
        message.success("Priority updated successfully");
        handleApplyFilter();
      }
    } catch (error) {
      console.error("Error updating priority:", error.response?.data || error);
    }
  };

  const handleAssignConsoltant = (consultantId, percentageShare) => {
    dispatch(
      updateConsultant({
        leadId: leadData?._id,
        consultantId: consultantId,
        percentageShare: percentageShare,
      })
    ).then(() => {
      setConsultantSearch("");
      dispatch(
        fetchLeads({
          page: 1,
          limit: 10,
          leadType: "WIP_LEAD",
          countryIds: selectedCountryIds,
          filter: {
            sort: true,
          },
        })
      );
    });
    setsearch("");
    setIsEditConstultant(false);
  };

  const renderTableByStatus = () => {
    const paginatedData = wipLeads?.leads;

    return isLeadsLoading ? (
      <div className="min-h-80 w-full flex justify-center items-center">
        <Spin size="large" />
      </div>
    ) : (
      <Table
        dataSource={paginatedData}
        pagination={false}
        scroll={{ x: true }}
        rowKey="_id"
        className="text-nowrap"
        rowClassName={(record) => (record.priority ? "bg-yellow-100" : "")}
      >
        <Column
          title="Service ID"
          dataIndex="serviceId"
          render={(_, record) => (
            <span
              onClick={() => handleRegistrationLink(record)}
              style={{ color: "#5757F7", cursor: "pointer" }}
              className="underline"
            >
              {record.leadNo}
            </span>
          )}
        />
        <Column
          title="Service Name"
          dataIndex="ServiceName"
          render={(_, record) => <span>{CONSTANTS[record?.plan?.name]}</span>}
        />
        <Column
          title="User Name"
          dataIndex="userName"
          render={(_, record) => <span>{record?.createdBy?.fullName}</span>}
        />
        <Column
          title="Assigned Consultant"
          dataIndex="assignedConsultant"
          render={(_, record) => (
            <span>{record?.assignedTo?.name || "unassigned"}</span>
          )}
        />

        <Column
          title="Priority"
          dataIndex="priority"
          render={(text, record) =>
            ["Admin", "Super Admin"].includes(role) &&
            hasPermission(user.permissions, "MARK_PRIORITY") ? (
              <Switch
                checked={record.priority}
                onChange={(checked) => handlePriorityToggle(record, checked)}
              />
            ) : (
              <span>{record.priority ? "High" : "Normal"}</span>
            )
          }
        />

        {activeTab?.toLowerCase() === "closed" && (
          <Column
            title="TAT"
            dataIndex="TAT"
            key="TAT"
            render={(text, record) => (
              <span className="flex items-center justify-between max-w-[200px]">
                <div>{record?.closeTat || "-"}</div>
              </span>
            )}
          />
        )}

        <Column
          title="Change Status"
          dataIndex="status"
          render={(status, record) => (
            <Space>
              <StatusTag
                status={status}
                onClick={() => handleOpenModal(status, record)}
                style={{ cursor: "pointer" }}
              />
            </Space>
          )}
        />

        <Column
          title="Service Start Date"
          dataIndex="serviceStartDate"
          render={(text, record) =>
            dayjs(record?.startDate).format("D MMM YYYY") || "NA"
          }
        />
        <Column
          title="Service End Date"
          dataIndex="serviceEndDate"
          render={(text, record) => (
            <span>
              {record?.endDate
                ? dayjs(record?.endDate).format("D MMM YYYY")
                : "NA"}
            </span>
          )}
        />
        {activeTab !== "CLOSED" && (
          <Column
            title="Action"
            render={(text, record) => (
              <Dropdown
                onClick={() => setLeadData(record)}
                overlay={renderActionMenu(record)}
                trigger={["click"]}
              >
                <MoreOutlined style={{ cursor: "pointer" }} />
              </Dropdown>
            )}
          />
        )}
      </Table>
    );
  };

  useEffect(() => {
    dispatch(fetchServiceLines());
  }, [dispatch]);

  return (
    <>
      <UpdateStatusCard
        isVisible={isModalVisible}
        onClose={handleCloseStatusModal}
        fromStatus={selectedStatus}
        refetch={() => {
          setsearch("");
          dispatch(
            fetchLeads({
              page: 1,
              limit: 10,
              status: activeTab,
              leadType: "WIP_LEAD",
              countryIds: selectedCountryIds,
            })
          );
        }}
        status={(e) => {
          activeTab(e);
        }}
        leadData={leadDataforStatus}
        leadId={leadId}
      />
      <CardContainer data={leadsCardData?.analytics} />
      <div style={{ padding: "20px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "16px",
          }}
        >
          <h2 className="font-semibold leading-[28px] text-lg">
            WIP Lead List
          </h2>
          <div className="flex justify-end">
            <Space>
              <Input
                value={search}
                placeholder="Search by ID"
                suffix={<SearchOutlined />}
                style={{ width: 200 }}
                onChange={(e) => {
                  setsearch(e.target.value);
                }}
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
                  activeTab === tabItem.id
                    ? "bg-[#F1F0FA] text-[#3E3EF7]"
                    : "text-[#898384] hover:bg-[#F1F0FA] hover:font-semibold"
                }`}
                onClick={() => handleTabChange(tabItem.id)}
              >
                {tabItem.label}
              </div>
            ))}
          </div>
          <div className="flex gap-[8px] justify-end">
            {hasPermission(user.permissions, "MARK_PRIORITY") && (
              <div className="flex gap-[8px] justify-end">
                <Button
                  onClick={handleGetPriority}
                  className={
                    isPriority ? "bg-yellow-100" : "bg-blue-500 text-white"
                  }
                >
                  <p className="font-semibold">
                    {isPriority ? "Remove Priority" : "Get Priority"}
                  </p>
                </Button>
              </div>
            )}
            <Button
              className={`relative ${
                checkFilters() && "border-2 border-red-400"
              }`}
              icon={<FilterOutlined />}
              onClick={() => setVisible(true)}
            >
              <p className="font-semibold">Filter</p>
              {checkFilters() && (
                <div className="h-2 w-2 bg-red-600 top-1 left-6 rounded-full absolute"></div>
              )}
            </Button>
            <Button
              onClick={handleDownloadData}
              icon={<ExportOutlined />}
              style={{ marginLeft: 8 }}
            >
              Download
            </Button>
          </div>
        </div>

        {renderTableByStatus(activeTab)}

        {/* <div className=""></div>
        <ConsultantSearchModal
          data={
            role === "Admin" || role === "Super Admin"
              ? filterDataByService(service, consultantSelector)
              : getCompleteMatchData(
                  reportingTeam,
                  reportingManager,
                  consultantSelector
                )
          }
          searchText={consultantSearch}
          setSearchText={setConsultantSearch}
          isCenter={true}
          isVisible={isEditConstultant}
          onClose={() => setIsEditConstultant(false)}
          handleClick={(e) => {
            handleAssignConsoltant(e._id);
          }}
        /> */}
        <div
          style={{ marginTop: "16px", display: "flex", justifyContent: "end" }}
        >
          <CustomPagination
            totalCount={wipLeads?.pagination?.total || 0}
            currentPage={currentPage}
            dataPerPage={dataPerPage}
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
          <WIPFilter
            allOptions={allOptions}
            filters={filters}
            toggleSelection={toggleSelection}
            handleDropdownChange={handleDropdownChange}
            resetFilters={resetFilters}
            handleApplyFilter={() => {
              handleApplyFilter();
              setCurrentPage(1);
            }}
            isFilterSelected={isFilterSelected}
            setTeamSearch={setTeamSearch}
            teams={assignedTeam}
            setTeam={setAssignedTeam}
            setUsers={setUsers}
            users={users}
            setUserSearch={setUserSearch}
          />
        </Drawer>

        <Drawer
          title="Assign Consultant"
          placement="right"
          onClose={() => setVisibleAssignConsultantModal(false)}
          open={visibleAssignConsultantModal}
          width={500}
        >
          <AssignConsultantModal
            setVisibleAssignConsultantModal={setVisibleAssignConsultantModal}
          />
        </Drawer>

        <Drawer
          title="Assign Consultant"
          placement="right"
          onClose={() => {
            setIsEditConstultant(false);
          }}
          open={isEditConstultant}
          width={500}
        >
          <AssignConsultantModal
            userData={leadData}
            handleClick={async (e) => {
              handleAssignConsoltant(e._id, e.percentageShare);
              setVisibleAssignConsultantModal(false);
            }}
            setVisibleAssignConsultantModal={setIsEditConstultant}
          />
        </Drawer>
      </div>
    </>
  );
};

export default WIPLeadsList;

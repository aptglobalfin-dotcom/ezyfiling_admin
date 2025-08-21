/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import NewLeadsCardData from "../../components/NewLeads/NewLeadsCardData/NewLeadsCardData";
import {
  Table,
  Button,
  Drawer,
  Input,
  Space,
  Popover,
  Menu,
  Dropdown,
  Spin,
  Switch,
  message,
} from "antd";
import LeadDetailFilter from "../../components/NewLeads/LeadDetailFilter/LeadDetailFilter";
import CustomPagination from "../../components/CustomPagination/CustomPagination";
import ConsultantSearchModal from "../../components/WIPLeads/Components/ConsoltantSearchModal";
import AssignConsultantModal from "../../components/WIPLeads/Components/AssignConsultantModal";
import {
  FilterOutlined,
  SearchOutlined,
  ExportOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import LeadDetail from "../../components/NewLeads/LeadDetail/LeadDetail";
import StatusTag from "../../components/NewLeads/Status/StatusTag";
import UpdateStatusCard from "../../components/NewLeads/Status/UpdateStatusCard";

import {
  fetchAllLeads,
  fetchLeads,
  fetchServices,
  getConsultantList,
  getLeadsCount,
  statusChange,
  updateConsultant,
} from "../../redux/LeadsSlice/LeadsSlice";
import { useDispatch, useSelector } from "react-redux";
import dayjs from "dayjs";
import { CONSTANTS } from "../../Constants";
import * as XLSX from "xlsx";
import { fetchCountriesList } from "../../redux/countryDataSlice/countryDataSlice";
import axiosInstance from "../../utils/axiosInstance";
import { hasPermission } from "../../utils/hasPermission";

const { Column } = Table;

export default function NewLeads() {
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleLead, setVisibleLead] = useState(false);
  const [visible, setVisible] = useState(false);
  const [leadData, setLeadData] = useState([]);
  const isLeadsLoading = useSelector((state) => state?.lead?.loading);
  const { role, user } = useSelector((state) => state.auth);

  const [isEditConstultant, setIsEditConstultant] = useState(false);

  const [visibleAssignConsultantModal, setVisibleAssignConsultantModal] =
    useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [consultantSearch, setConsultantSearch] = useState("");
  const [activeTab, setActiveTab] = useState({ label: "All" });
  const [comment, setComment] = useState("");
  const [isPriority, setIsPriority] = useState(false);
  const [leadDetailObj, setLeadDetailObj] = useState({});
  const dispatch = useDispatch();
  const [assignedUser, setAssignedUser] = useState([]);
  const newLeads = useSelector((state) => state?.lead?.leads?.data);
  const [users, setUsers] = useState([]);
  const [assignedTeam, setAssignedTeam] = useState([]);
  const [userSearch, setUserSearch] = useState();
  const [teamSearch, setTeamSearch] = useState();
  const [search, setsearch] = useState("");
  const { service } = useSelector((state) => state.auth.user);
  const services = useSelector((state) => state?.lead?.services);
  const [teamIds, setTeamIds] = useState([]);
  // Filter the services based on the matching `id` in the `service` array
  const filteredServices = services?.filter((item) =>
    service.includes(item.id)
  );

  // Map over the filtered services to get the `name` of the matched data
  const serviceData = filteredServices?.map((item) => item?.name);

  const countryData = useSelector(
    (state) => state?.countryData?.requiredCountry
  );

  const selectedCountryIds = useSelector(
    (state) => state.country.selectedCountryIds
  );

  const consultantSelector = useSelector(
    (state) => state.lead?.consultants?.data?.users
  );

  const leadCounts = useSelector(
    (state) => state?.lead?.leadsCount?.data?.data
  );

  const [dataPerPage, setDataPerPage] = useState(10);

  // Add this helper function
  const getIdFromServices = (ser) => {
    return services
      ?.filter((service) => ser.includes(service?.name))
      ?.map((service) => service.id);
  };

  useEffect(() => {
    dispatch(fetchCountriesList());
  }, [dispatch]);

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
    dispatch(
      fetchAllLeads({
        page: 1,
        limit: 1000000,
        countryIds: selectedCountryIds,
        status: activeTab !== "All" ? activeTab.id : null,
        leadType: "NEW_LEAD",
      })
    );
  }, [dispatch, activeTab, , selectedCountryIds?.length]);

  const fetchTeamData = async () => {
    try {
      const response = await axiosInstance.get("/api/v1/organization/user", {
        params: {
          limit: 1000,
          countryIds: selectedCountryIds?.length
            ? selectedCountryIds?.join(",")
            : undefined,
          search: teamSearch || undefined,
          // designationIds: designation || undefined,
        },
      });

      if (response?.status === 200) {
        const data =
          response.data.data.users?.map((user) => ({
            name: user?.name,
            id: user._id,
            designation: user?.designation?.name,
            role: user?.role?.name,
            countries : user?.countries,
            service : user?.service
          })) || [];

        setTeamIds(data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, [teamSearch, selectedCountryIds, selectedCountryIds?.length]);

  const handleDownloadData = async () => {
    try {
      // Check if any filter is applied
      const isFilterApplied = checkFilters();

      // Fetch all data based on current filters (or all data if no filters)
      const response = await dispatch(
        fetchLeads({
          page: 1,
          limit: 1000000, // High limit to get all records
          leadType: "NEW_LEAD",
          countryIds: selectedCountryIds,
          status: activeTab.label !== "All" ? activeTab.id : null,
          filter: isFilterApplied
            ? {
                service: getIdFromServices(filters.serviceLine),
                sort: filters.sortBy[0] === "Latest" ? "true" : "false",
                country: filters.country,
                priority: isPriority,
                state: IndiaId?._id === filters.country ? filters.state : null,
              }
            : undefined,
        })
      );

      const dataToExport = response.payload.data.leads;

      const exportHeaders = [
        "Lead ID",
        "Service Name",
        "User Name",
        "Status",
        "TAT",
        "Priority",
        "Query Filing Date",
        "Last Updated",
      ];

      const exportData = [
        exportHeaders,
        ...dataToExport?.map((record) => [
          record?.leadNo,
          CONSTANTS[record?.plan?.service?.name] || record?.plan?.service?.name,
          record?.createdBy?.fullName,
          record?.status,
          record?.convertedTat || "-",
          record.priority ? "High" : "Normal",
          dayjs(record?.createdAt).format("ddd, DD MMM YYYY, hh:mm a"),
          dayjs(record?.updatedAt).format("ddd, DD MMM YYYY, hh:mm a") || "NA",
        ]),
      ];

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(exportData);
      XLSX.utils.book_append_sheet(wb, ws, "New Leads");
      XLSX.writeFile(wb, "NewLeads.xlsx");

      message.success("Data exported successfully!");
      dispatch(
        fetchLeads({
          page: 1,
          limit: dataPerPage, // High limit to get all records
          leadType: "NEW_LEAD",
          status: activeTab.label !== "All" ? activeTab.id : null,
          countryIds: selectedCountryIds,
          filter: isFilterApplied
            ? {
                service: getIdFromServices(filters.serviceLine),
                sort: filters.sortBy[0] === "Latest" ? "true" : "false",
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

  // api  here
  useEffect(() => {
    const filters = { searchText: consultantSearch };
    dispatch(getConsultantList(filters));
  }, [consultantSearch, dispatch]);

  const Tabs = [
    { label: "All" },
    { label: "Open", id: "OPEN" },
    { label: "Connected", id: "CONNECTED" },
    { label: "Rejected", id: "REJECTED" },
    { label: "Future Reference", id: "FUTURE_REFERENCE" },
    { label: "Converted", id: "CONVERTED" },
  ];

  useEffect(() => {
    dispatch(fetchServices());
  }, [dispatch]);

  // api calling end here

  const allOptions = {
    serviceLine: ["All", ...serviceData],
    country: countryData,
    users: users,
    teams: teamIds,
    sortBy: ["Latest", "Oldest"],
  };

  const IndiaId = allOptions?.country?.find(
    (country) => country?.name === "India"
  );

  const [filters, setFilters] = useState({
    serviceLine: [],
    sortBy: [],
    country: null,
    state: null,
    assigneIds: [],
    teamIds: [],
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCountryIds]);

  const handleTabChange = (tabLabel) => {
    setActiveTab(tabLabel);
    setCurrentPage(1);
  };

  const handleOpenModal = (status) => {
    setLeadData(status);
    setSelectedStatus(status);
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };
  // Toggle selection for Tags
  const toggleSelection = (category, value) => {
    setFilters((prev) => {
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
      }
      if (category === "sortBy") {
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

  const handlePageChange = ({ page, pageSize }) => {
    setCurrentPage(page);
    setDataPerPage(pageSize);
    handleApplyFilter({ page, pageSize });
  };

  const handleApplyFilter = (overrideParams = {}) => {
    const filterParams = {
      page: overrideParams.page || currentPage,
      limit: overrideParams.pageSize || dataPerPage,
      leadType: "NEW_LEAD",
      countryIds: selectedCountryIds,
      search: search,
      status: activeTab.label !== "All" ? activeTab.id : null,
      filter: {
        service:
          filters.serviceLine.length > 0
            ? getIdFromServices(filters.serviceLine)
            : undefined,
        sort:
          filters.sortBy[0] === "Latest"
            ? "true"
            : filters.sortBy[0] === "Oldest"
            ? "false"
            : true,
        country: filters.country || undefined,
        priority: isPriority,
        state: IndiaId?._id === filters.country ? filters.state : null,
        assigneIds: filters?.assigneIds?.join(","),
        teamId: filters?.teamIds?.join(","),
      },
    };

    // Clean up undefined values
    Object.keys(filterParams?.filter).forEach(
      (key) =>
        filterParams?.filter[key] === undefined &&
        delete filterParams?.filter[key]
    );

    dispatch(fetchLeads(filterParams));
    // if (filters?.serviceLine?.length > 0) {
    dispatch(
      getLeadsCount({
        leadType: "NEW_LEAD",
        countryIds: selectedCountryIds,
        serviceIds: getIdFromServices(filters.serviceLine),
        assigneIds: filters?.assigneIds,
        teamId: filters?.teamIds,
      })
    );
    // }
    setVisible(false);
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
        }));

      setUsers(filteredData2);
    } catch (error) {
      console.error("Error while calling API:", error);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [userSearch]);

  const handleGetPriority = () => {
    setCurrentPage(1);
    setIsPriority((prev) => !prev); // Toggle priority
  };

  // Handle dropdown (Select) changes
  const handleDropdownChange = (category, value) => {
    setFilters({ ...filters, [category]: value });
  };

  // Check if any filter is selected
  const isFilterSelected = Object.values(filters).some((value) =>
    Array.isArray(value) ? value.length > 0 : value
  );

  useEffect(() => {
    dispatch(
      getLeadsCount({
        leadType: "NEW_LEAD",
        countryIds: selectedCountryIds,
      })
    );
  }, [dispatch, selectedCountryIds?.length]);

  useEffect(() => {
    handleApplyFilter();
  }, [activeTab, currentPage, isPriority, selectedCountryIds?.length, search]);

  // Update the reset filters function
  const resetFilters = () => {
    setsearch("");
    setAssignedUser([]);
    setAssignedTeam([]);
    setFilters({
      serviceLine: [],
      sortBy: [],
      assigneIds: [],
      country: null,
      state: null,
    });
    dispatch(
      getLeadsCount({
        leadType: "NEW_LEAD",
        countryIds: selectedCountryIds,
      })
    );
    dispatch(
      fetchLeads({
        page: 1,
        limit: dataPerPage,
        leadType: "NEW_LEAD",
        countryIds: selectedCountryIds,
        status: activeTab.label !== "All" ? activeTab.id : null,
        filter: { sort: true },
      })
    );
   
    setCurrentPage(1);
    setVisible(false);
  };

  // Add search functionality
  // const handleSearch = (value) => {
  //   dispatch(
  //     fetchLeads({
  //       page: 1,
  //       limit: dataPerPage,
  //       leadType: "NEW_LEAD",
  //       search: value,
  //       status: activeTab.label !== "All" ? activeTab.id : null,
  //     })
  //   );
  // };


  const handleAssignConsoltant = (consultantId, percentageShare) => {
    dispatch(
      updateConsultant({
        leadId: leadData?._id,
        consultantId: consultantId,
        percentageShare: percentageShare,
      })
    ).then(() => {
      handleApplyFilter();
    });
  };

  const handleTeamLead = (record) => {
    setVisibleLead(true);
    setLeadDetailObj(record);
  };

  const renderActionMenu = () => (
    <Menu>
      <Menu.Item
        key="1"
        onClick={() => {
          dispatch(getConsultantList(consultantSearch));
          setVisibleAssignConsultantModal(true);
        }}
      >
        Assign Consultant
      </Menu.Item>
    </Menu>
  );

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


  const hexColors = [
    "#dbdbdb",
    "#fff2cd",
    "#f7caab", 
    "#deeaf6",
    "#c5e0b3",
  ]

  return (
    <div>
      <Drawer
        title={`Lead Detail (${leadData?.leadNo})`}
        placement="right"
        onClose={() => setVisibleLead(false)}
        open={visibleLead}
        width={800}
      >
        <LeadDetail userDetails={leadData} leadDetailObj={leadDetailObj} />
      </Drawer>
      <div className="grid grid-cols-6 gap-3">
        <NewLeadsCardData
          key={"index"}
          label={"Total"}
          number={leadCounts?.summary?.totalLeads}
          bgColor="#b3c6e7"
        />
        {leadCounts?.total?.map((item, index) => {
          return (
            <NewLeadsCardData
              key={index}
              label={CONSTANTS[item.status] || item.status}
              number={item.count}
              bgColor={hexColors[index]}
            />
          );
        })}
      </div>
      <div>
        <div style={{ padding: "20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <h2 className="font-semibold leading-[28px] text-lg">
              New Lead List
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
                  className={`rounded-l-lg rounded-r-lg py-2 px-2 text-sm leading-[21px] font-normal cursor-pointer
                ${
                  activeTab.label === tabItem.label
                    ? "bg-[#F1F0FA] text-[#3E3EF7] border-b-2 border-[#3E3EF7]"
                    : "text-[#898384] hover:bg-[#F1F0FA] hover:font-semibold"
                }`}
                  onClick={() => handleTabChange(tabItem)}
                >
                  {tabItem.label}
                </div>
              ))}
            </div>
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
                <Button
                  icon={<FilterOutlined />}
                  onClick={() => setVisible(true)}
                  className={`relative ${
                    checkFilters() && "border-2 border-red-400"
                  }`}
                >
                  <p className="font-semibold">Filter</p>
                  {checkFilters() && (
                    <div className="h-2 w-2 bg-red-600 top-1 left-6 rounded-full absolute"></div>
                  )}
                </Button>
                <Button onClick={handleDownloadData}>
                  <p className="font-semibold">Download</p> <ExportOutlined />
                </Button>
              </div>
            )}
          </div>

          {isLeadsLoading ? (
            <div className="min-h-80 w-full flex justify-center items-center">
              <Spin size="large" />
            </div>
          ) : (
            <Table
              dataSource={newLeads?.leads}
              pagination={false}
              scroll={{ x: true }}
              rowKey="key"
              rowClassName={(record) =>
                record.priority ? "bg-yellow-100" : ""
              }
            >
              <Column
                title="Lead ID"
                dataIndex="serviceId"
                render={(text, record) => (
                  <span
                    onClick={() => {
                      setLeadData(record);
                      handleTeamLead(record);
                    }}
                    style={{ color: "#5757F7", cursor: "pointer" }}
                    className="underline"
                  >
                    {record?.leadNo}
                  </span>
                )}
              />
              <Column
                title="Service Name"
                dataIndex="serviceName"
                render={(text, record) => (
                  <span onClick={() => handleTeamLead(record)}>
                    {CONSTANTS[record?.plan?.name] ||
                      record?.plan?.name ||
                      "not available"}
                  </span>
                )}
              />
              <Column
                title="Assigned To"
                dataIndex="assignedTo"
                key="assignedTo"
                render={(text, record) => (
                  <span className="flex items-center justify-between max-w-[200px]">
                    <div>{record?.assignedTo?.name || "Not Assigned"}</div>
                  </span>
                )}
              />

              {["Converted"].includes(activeTab.label) && (
                <Column
                  title="TAT"
                  dataIndex="TAT"
                  key="TAT"
                  render={(text, record) => (
                    <span className="flex items-center justify-between max-w-[200px]">
                      <div>{record?.convertedTat || "-"}</div>
                    </span>
                  )}
                />
              )}

              <Column
                title="User Name"
                dataIndex="userName"
                key="userName"
                render={(text, record) => (
                  <span>{record?.createdBy?.fullName}</span>
                )}
              />

              {!["Converted"].includes(activeTab.label) && (
                <Column
                  title="Change Status"
                  dataIndex="status"
                  render={(text, record) => (
                    <Space>
                      <StatusTag
                        status={record?.status}
                        onClick={() => handleOpenModal(record)}
                        style={{ cursor: "pointer" }}
                      />
                    </Space>
                  )}
                />
              )}

              <Column
                title="Priority"
                dataIndex="priority"
                render={(text, record) =>
                  ["Admin", "Super Admin"].includes(role) &&
                  hasPermission(user.permissions, "MARK_PRIORITY") ? (
                    <Switch
                      checked={record.priority}
                      onChange={(checked) =>
                        handlePriorityToggle(record, checked)
                      }
                    />
                  ) : (
                    <span>{record.priority ? "High" : "Normal"}</span>
                  )
                }
              />

              <Column
                title="Query Filing Date"
                dataIndex="serviceStartDate"
                render={(text, record) => (
                  <span>
                    {dayjs(record?.createdAt).format(
                      "ddd, DD MMM YYYY, hh:mm a "
                    )}
                  </span>
                )}
              />

              {[
                "Connected",
                "Converted",
                "Rejected",
                "Future Reference",
              ].includes(activeTab) && (
                <Column title="Last Updated" dataIndex="serviceEndDate" />
              )}

              {["All", "Open"].includes(activeTab.label) && (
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

              {[
                "Connected",
                "Converted",
                "Rejected",
                "Future Reference",
              ].includes(activeTab.label) && (
                <Column
                  title="Assigned Consultant"
                  dataIndex="assignedConsultant"
                  key="assignedConsultant"
                  render={(text, record) => (
                    <span className="flex items-center justify-between max-w-[200px]">
                      <div>{record?.assignedTo?.name || "Not Assigned"}</div>
                      {/* <DownOutlined
                        onClick={(event) => handleRowClick(record, event)} // Handle the down icon click
                        style={{ marginLeft: "3px", cursor: "pointer" }}
                      /> */}
                    </span>
                  )}
                />
              )}
              {["Rejected", "Future Reference"].includes(activeTab.label) && (
                <Column
                  title="Reason"
                  dataIndex="reason"
                  key="reason"
                  render={(text, record) => {
                    const truncatedText =
                      text?.length > 25
                        ? record?.timeline?.[0]?.metadata?.comment?.substring(
                            0,
                            25
                          ) + "..."
                        : record?.timeline?.[0]?.metadata?.comment;
                    return (
                      <Popover
                        content={<span>{truncatedText}</span>}
                        trigger="click"
                        placement="bottom"
                        overlayStyle={{
                          width: "300px",
                          maxHeight: "200px",
                          overflowY: "auto",
                        }}
                      >
                        <span style={{ cursor: "pointer" }}>
                          {truncatedText}
                        </span>
                      </Popover>
                    );
                  }}
                />
              )}
            </Table>
          )}
          <div
            style={{
              marginTop: "16px",
              display: "flex",
              justifyContent: "end",
            }}
          >
            <CustomPagination
              totalCount={newLeads?.pagination?.total}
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
            <LeadDetailFilter
              setUserSearch={setUserSearch}
              setTeamSearch={setTeamSearch}
              allOptions={allOptions}
              filters={filters}
              toggleSelection={toggleSelection}
              handleDropdownChange={handleDropdownChange}
              resetFilters={resetFilters}
              users={assignedUser}
              teams={assignedTeam}
              setUsers={setAssignedUser}
              setTeam={setAssignedTeam}
              handleApplyFilter={(data) => {
                setCurrentPage(1);
                handleApplyFilter(data);
              }}
              isFilterSelected={isFilterSelected}
            />
          </Drawer>

          <ConsultantSearchModal
            data={consultantSelector}
            searchText={consultantSearch}
            setSearchText={setConsultantSearch}
            isCenter={true}
            isVisible={isEditConstultant}
            onClose={() => setIsEditConstultant(false)}
            handleClick={(e) => {
              handleAssignConsoltant(e._id);
            }}
          />

          <Drawer
            title="Assign Consultant"
            placement="right"
            onClose={() => {
              setVisibleAssignConsultantModal(false);
            }}
            open={visibleAssignConsultantModal}
            width={500}
          >
            <AssignConsultantModal
              userData={leadData}
              handleClick={async (e) => {
                handleAssignConsoltant(e._id, e.percentageShare);
                setVisibleAssignConsultantModal(false);
              }}
              setVisibleAssignConsultantModal={setVisibleAssignConsultantModal}
            />
          </Drawer>
        </div>
      </div>
      <UpdateStatusCard
        statuses={[
          "OPEN",
          "CONNECTED",
          "CONVERTED",
          "REJECTED",
          "FUTURE_REFERENCE",
        ]}
        leadData={leadData}
        comment={comment}
        onClick={(status) => {
          if (comment === "") {
            alert("Please enter comment");
            return;
          }

          dispatch(
            statusChange({
              leadId: leadData._id,
              toStatus: status,
              comment,
              status: selectedStatus,
              leadType: "NEW_LEAD",
            })
          ).then((res) => {
            if(res.payload?.statusCode === 400){
              message.error(res?.payload?.message);
            }
            handleApplyFilter();
          }).catch((error) => {
            console.log("Error updating status:", error);
          });
          setComment("");
          setsearch("");
          handleCloseModal();
        }}
        fromStatus={leadData?.status}
        isVisible={isModalVisible}
        onClose={handleCloseModal}
        commments={(e) => setComment(e)}
      />
    </div>
  );
}

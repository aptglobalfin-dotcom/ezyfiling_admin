import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Drawer,
  Input,
  Space,
  Popover,
  message,
  Spin,
} from "antd";
import { useNavigate } from "react-router-dom";
import LeadDetailFilter from "../../components/SupportLeads/SupportFilter/SupportFilter";
import * as XLSX from "xlsx";
import ConsultantSearchModal from "../../components/WIPLeads/Components/ConsoltantSearchModal";
import AssignConsultantModal from "../../components/WIPLeads/Components/AssignConsultantModal";
import {
  FilterOutlined,
  SearchOutlined,
  DownOutlined,
  ExportOutlined,
} from "@ant-design/icons";
import UpdateStatusCard from "../../components/NewLeads/Status/UpdateStatusCard";
import SupportLeadsCardData from "../../components/SupportLeads/SupportLeadsCardData/SupportLeadsCardData";
import axiosInstance from "../../utils/axiosInstance";
import debounce from "lodash.debounce";
import {
  fetchServiceLines,
  getConsultantList,
} from "../../redux/LeadsSlice/LeadsSlice";
import { useDispatch, useSelector } from "react-redux";
import { formatString } from "../../utils/formatString";
import { indianState } from "../../utils/indiaStateList";
import CustomPagination from "../../components/CustomPagination/CustomPagination";
import { CONSTANTS } from "../../Constants";
import dayjs from "dayjs";

export default function NewLeads() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [supportList, setSupportList] = useState("");
  const { service } = useSelector((state) => state.auth.user);
  const { serviceLines } = useSelector((state) => state?.lead);
  const { data } = serviceLines;
  const filteredServices = data?.filter((item) => service.includes(item.id));
  const services = filteredServices?.map((item) => item.name);
  const [currentPage, setCurrentPage] = useState(1);
  const [visible, setVisible] = useState(false);
  const [visibleConsoltantModal, setVisibleConsoltantModal] = useState(false);
  const [modalPosition, setModalPosition] = useState({ top: 0, left: 0 }); // Position of the modal
  const [visibleAssignConsultantModal, setVisibleAssignConsultantModal] =
    useState(false);
  const [search, setSearch] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);

  const userServices = useSelector((state) => state.auth.user);

  const Tabs = [
    { label: "All" },
    { label: "Open" },
    { label: "Resolved" },
    { label: "Closed" },
  ];
  const [activeTab, setActiveTab] = useState(Tabs[0].label);
  const [countriesList, setCountriesList] = useState([]);
  const [dataPerPage, setDataPerPage] = useState(10);
  const [filters, setFilters] = useState({
    serviceLine: [],
    sortBy: [],
    country: null,
    state: null,
  });
  const [count, setCount] = useState();
  const [updatedFilter, setUpdatedFilter] = useState({});
  const selectedCountryIds = useSelector(
    (state) => state.country.selectedCountryIds
  );

  const [tickets, setTickets] = useState({
    OPEN: [],
    RESOLVED: [],
    CLOSED: [],
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [leadData, setLeadData] = useState(null);

  const consultantSelector = useSelector(
    (state) => state.lead?.consultants?.data?.users
  );

  const [consultantSearch, setConsultantSearch] = useState("");

  useEffect(() => {
    // Update the table data when activeTab changes
    if (activeTab === "Open") {
      setSupportList(tickets.OPEN);
    } else if (activeTab === "Closed") {
      setSupportList(tickets.CLOSED);
    } else if (activeTab === "Resolved") {
      setSupportList(tickets.RESOLVED);
    } else {
      setSupportList(tickets.All);
    }
  }, [activeTab, tickets]);

  const getIdsByServiceLine = () => {
    const serviceLines = filters.serviceLine?.map((line) =>
      line.toUpperCase().replace(/\s+/g, "_")
    );

    // Filter matching items and return their IDs
    return data
      ?.filter((item) => serviceLines.includes(item.name))
      ?.map((item) => item.id)
      .join(",");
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

  const downloadFileInXlFormat = async () => {
    let status = "";

    const params = {
      page: 1,
      limit: 1000000,
    };

    if (activeTab.toLowerCase() === "open") {
      status = "OPEN";
    } else if (activeTab === "Closed") {
      status = "CLOSED";
    } else if (activeTab === "Resolved") {
      status = "RESOLVED";
    } else {
      status = "";
    }

    if (userServices?.role?.name !== "Super Admin" && userServices?.service) {
      params.serviceIds = `${userServices?.service}`;
      params.assigneeIds = userServices?._id;
    }

    if (status) params.status = activeTab?.toUpperCase();

    // Add `filters` only if they exist
    if (filters && Object.keys(filters).length > 0) {
      Object.assign(params, filters);
    }

    try {
      const response = await axiosInstance.get("/api/v1/tickets", {
        params,
      });

      const tickets = response?.data?.data?.tickets || [];

      const exportHeaders = [
        "Ticket ID",
        "Raised By",
        "Query Type",
        "Raised Date & Time",
        "Description",
      ];

      const exportData = [
        exportHeaders, // Add header row
        ...tickets?.map((record) => [
          record?._id || "N/A",
          record?.createdBy?.fullName || "N/A",
          CONSTANTS[record?.service?.name] || record?.service?.name || "N/A",
          dayjs(record?.createdAt).format("MMM DD YYYY, hh:mm a"),
          record?.description || "N/A",
        ]),
      ];

      // Create a new workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(exportData);

      // Append the worksheet to the workbook
      XLSX.utils.book_append_sheet(wb, ws, "Partner Data");

      // Write the workbook to a file
      XLSX.writeFile(wb, "Support_Lead.xlsx");
    } catch (error) {
      console.error("Error downloading Excel file:", error);
    }
  };

  const getLeadCount = async ({ countryIds, serviceIds }) => {
    let url = "/api/v1/tickets/stats?";
    if (countryIds?.length > 0) {
      url += `&countryIds=${countryIds.join(",")}`;
    }
    if (serviceIds && userServices?.role?.name === "Super Admin") {
      url += `&serviceIds=${serviceIds}`;
    } else {
      if (userServices?.role?.name !== "Super Admin" && userServices?.service) {
        url += `&serviceIds=${userServices?.service}`;
        url += `&assigneeIds=${userServices?._id}`;
      }
    }

    try {
      const res = await axiosInstance.get(url);
      const data = res?.data?.data;
      setCount(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTickets = async (
    page = currentPage,
    search = "",
    filters = {}
  ) => {
    setLoading(true);
    let status = "";
    try {
      // Create query parameters dynamically
      const params = {
        page,
        limit: dataPerPage,
        ...(selectedCountryIds?.length > 0 && {
          countryIds: selectedCountryIds?.join(","),
        }),
      };

      if (activeTab.toLowerCase() === "open") {
        status = "OPEN";
      } else if (activeTab === "Closed") {
        status = "CLOSED";
      } else if (activeTab === "Resolved") {
        status = "RESOLVED";
      } else {
        status = "";
      }

      // Add `search` only if it exists
      if (search) {
        params.search = search;
      }
      if (status) params.status = status;

      // Add `filters` only if they exist
      if (filters && Object.keys(filters).length > 0) {
        Object.assign(params, filters);
      }

      if (userServices?.role?.name !== "Super Admin" && userServices?.service) {
        params.serviceIds = `${userServices?.service}`;
        params.assigneeIds = userServices?._id;
      }
      
      const response = await axiosInstance.get("/api/v1/tickets", { params });


      if (response.data.success) {
        const { tickets: ticketData } = response.data.data;

        // Separate tickets by status
        const openTickets = ticketData?.filter(
          (ticket) => ticket.status === "OPEN"
        );
        const resolvedTickets = ticketData?.filter(
          (ticket) => ticket.status === "RESOLVED"
        );
        const closedTickets = ticketData?.filter(
          (ticket) => ticket.status === "CLOSED"
        );

        setTickets({
          All: ticketData,
          OPEN: openTickets,
          RESOLVED: resolvedTickets,
          CLOSED: closedTickets,
        });
        setPagination({
          page: response.data.data.pagination.page,
          limit: response.data.data.pagination.limit,
          total: response.data.data.pagination.total,
        });
        setVisible(false);
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search function
  const debouncedSearch = debounce((query) => {
    fetchTickets(1, query);
  }, 500);

  // Handle search input change
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    debouncedSearch(query);
  };

  useEffect(() => {
    dispatch(fetchServiceLines());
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
  }, [dispatch]);

  useEffect(() => {
    fetchTickets();
    const serviceIds = getIdsByServiceLine();

    getLeadCount({ countryIds: selectedCountryIds, serviceIds: serviceIds });
  }, [dataPerPage, activeTab, selectedCountryIds?.length]);

  const handleReassignConsultant = async (consultantId) => {
    try {
      const response = await axiosInstance.patch(
        `/api/v1/tickets/${leadData?._id}/reassign`,
        {
          newAssigneeId: consultantId,
        }
      );

      if (response.data.success) {
        message.success("Consultant assigned successfully");
        setVisibleConsoltantModal(false);
        setConsultantSearch("")
        fetchTickets(); // Refresh the tickets list
      }
    } catch (error) {
      message.error(
        error.response?.data?.message || "Failed to assign consultant"
      );
    }
  };


  const CardData = [
    {
      label: "All Leads",
      number: count?.total || 0,
      bgColor : "#b3c6e7"
    },
    {
      label: "Open Leads",
      number: count?.open || 0,
      bgColor : "#c5e0b3"
    },
    {
      label: "Resolved Leads",
      number: count?.resolved || 0,
      bgColor : "#ffe59a"
    },
    {
      label: "Closed Leads",
      number: count?.closed || 0,
      bgColor : "#f7caab"
    },
  ];

  const formattedServices = services?.map((item) => {
    return formatString(item);
  });

  const allOptions = {
    serviceLine: ["All", ...formattedServices],
    country: [...countriesList],
    state: indianState,
    sortBy: ["Latest", "Oldest"],
  };

  const handleTabChange = (tabLabel) => {
    setActiveTab(tabLabel);
    setCurrentPage(1);
  };

  useEffect(() => {
    const filters = { searchText: consultantSearch };
    dispatch(getConsultantList(filters));
  }, [dispatch, consultantSearch]);

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };
  // Toggle selection for Tags
  const toggleSelection = (category, value) => {
    setFilters((prev) => {
      if (category === "sortBy") {
        const isSelected = prev?.[category]?.includes(value);
        return {
          ...prev,
          [category]: isSelected ? [] : [value], // Deselect if selected, otherwise select only the clicked value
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
  const isFilterSelected = Object.values(filters).some((value) =>
    Array.isArray(value) ? value.length > 0 : value
  );

  const resetFilters = () => {
    setFilters({
      serviceLine: [],
      sortBy: [],
      country: null,
      state: null,
    });
    setUpdatedFilter({});
    const filters = {};
    getLeadCount({ countryIds: selectedCountryIds });
    fetchTickets(currentPage, "", filters);
  };

  const handleApplyFilter = () => {
    const serviceIds = getIdsByServiceLine();
    const updatedFilters = {
      sortOrder:
        filters.sortBy.length === 0
          ? "desc"
          : filters.sortBy[0] === "Latest"
          ? "desc"
          : "asc",
      country: filters.country,
      ...(serviceIds !== "" && { serviceIds }),
    };

    setUpdatedFilter(updatedFilters);
    // if (serviceIds) {
    getLeadCount({ countryIds: selectedCountryIds, serviceIds: serviceIds });
    // }

    fetchTickets(1, "", updatedFilters);
    if (filters?.serviceLine?.length > 0) {
    }
  };

  const handleDownload = () => {
    downloadFileInXlFormat();
  };

  const handleAssignConsoltant = (consultantId) => {
    handleReassignConsultant(consultantId).then(() => {
      fetchTickets();
    });
  };

  // Function to handle the down icon click
  const handleRowClick = (record, event) => {
    // Get the position of the clicked row
    const rect = event.target.getBoundingClientRect();
    setModalPosition({
      top: rect.bottom + window.scrollY, // Bottom of the row
      left: rect.left + window.scrollX, // Left of the row
    });
    setLeadData(record);
    setVisibleConsoltantModal(true); // Show the modal
  };

  const handleTeamLead = (record) => {
    navigate(`/ticket-management/${record?._id}`, {
      state: { userData: record },
    });
  };

  const formatDates = (dateValue) => {
    const date = new Date(dateValue);
    const options = {
      year: "numeric",
      month: "short", // Use 'short' for abbreviated month (e.g., Jul, Aug)
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: true, // 12-hour format (AM/PM)
    };

    const formattedDate = date.toLocaleString("en-US", options);
    return formattedDate;
  };

  const handlePageChange = (page) => {
    // console.log("page:", page);
    setCurrentPage(page.page);
    setDataPerPage(page.pageSize);
    fetchTickets(page.page, "", updatedFilter);
  };

  return (
    <div>
      <div className="flex gap-3 text-nowrap">
        {CardData?.map((item, index) => (
          <SupportLeadsCardData
            key={index}
            label={item.label}
            number={item.number}
            bgColor={item.bgColor}
          />
        ))}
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
              Support Leads List
            </h2>
            <div className="flex justify-end">
              <Space>
                <Input
                  value={search}
                  placeholder="Search by Name/ID"
                  suffix={<SearchOutlined />}
                  style={{ width: 200 }}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    handleSearchChange(e);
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
                  activeTab === tabItem.label
                    ? "bg-[#F1F0FA] text-[#3E3EF7] border-b-2 border-[#3E3EF7]"
                    : "text-[#898384] hover:bg-[#F1F0FA] hover:font-semibold"
                }`}
                  onClick={() => handleTabChange(tabItem.label)}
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
                <p className="font-semibold">
                  Filter
                  {checkFilters() && (
                    <div className="h-2 w-2 bg-red-600 top-1 left-6 rounded-full absolute"></div>
                  )}
                </p>
              </Button>
              <Button onClick={handleDownload}>
                <p className="font-semibold">Download</p> <ExportOutlined />
              </Button>
            </div>
          </div>
          {loading ? (
            <div className="min-h-80 w-full flex justify-center items-center">
              <Spin size="large" />
            </div>
          ) : (
            <Table
              dataSource={supportList}
              pagination={false}
              scroll={{ x: true }}
              rowKey="key"
            >
              <Table.Column
                title="Ticket ID"
                dataIndex="ticketNo"
                render={(text, record) => (
                  <span
                    onClick={() => handleTeamLead(record)}
                    style={{ color: "#5757F7", cursor: "pointer" }}
                    className="underline"
                  >
                    {text}
                  </span>
                )}
              />
              <Table.Column
                title="Raised By"
                dataIndex={["createdBy", "fullName"]}
              />
              {activeTab === "Resolved" && (
                <Table.Column
                  title="Resolved By"
                  dataIndex={["assignedTo", "name"]}
                />
              )}
              {activeTab === "Open" && (
                <Table.Column
                  title="Assigned Consultant"
                  dataIndex="assignedConsultant"
                  key="assignedConsultant"
                  render={(text, record) => (
                    <span>
                      <span>
                        {text}
                        {record?.assignedTo?.name
                          ? ` ${record.assignedTo?.name}`
                          : ""}
                      </span>
                      <DownOutlined
                        onClick={(event) => handleRowClick(record, event)} // Handle the down icon click
                        style={{ marginLeft: "3px", cursor: "pointer" }}
                      />
                    </span>
                  )}
                />
              )}

              <Table.Column
                title="Query Type"
                dataIndex={["service", "name"]}
                render={(queryType) => <Space>{formatString(queryType)}</Space>}
              />
              <Table.Column
                title="Raised Date & Time"
                dataIndex="createdAt"
                render={(date) => <Space>{formatDates(date)}</Space>}
              />
              {activeTab === "Resolved" && (
                <Table.Column
                  title="Resolved Date & Time"
                  dataIndex="updatedAt"
                  render={(date) => <Space>{formatDates(date)}</Space>}
                />
              )}
              <Table.Column
                title="Description"
                dataIndex="description"
                key="reason"
                render={(text) => {
                  const truncatedText =
                    text.length > 25 ? text.substring(0, 25) + "..." : text;
                  return (
                    <Popover
                      content={<span>{text}</span>}
                      trigger="click"
                      placement="bottom"
                      overlayStyle={{
                        width: "300px",
                        maxHeight: "200px",
                        overflowY: "auto",
                      }}
                    >
                      <span style={{ cursor: "pointer" }}>{truncatedText}</span>
                    </Popover>
                  );
                }}
              />
            </Table>
          )}

          <ConsultantSearchModal
            modalPosition={modalPosition}
            data={consultantSelector}
            searchText={consultantSearch}
            setSearchText={setConsultantSearch}
            isCenter={true}
            isVisible={visibleConsoltantModal}
            onClose={() => setVisibleConsoltantModal(false)}
            handleClick={(e) => {
              handleAssignConsoltant(e._id);
            }}
          />
          <div
            style={{
              marginTop: "16px",
              display: "flex",
              justifyContent: "end",
            }}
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
            <LeadDetailFilter
              allOptions={allOptions}
              filters={filters}
              toggleSelection={toggleSelection}
              handleDropdownChange={handleDropdownChange}
              resetFilters={resetFilters}
              handleApplyFilter={handleApplyFilter}
              isFilterSelected={isFilterSelected}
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
        </div>
      </div>
      <UpdateStatusCard isVisible={isModalVisible} onClose={handleCloseModal} />
    </div>
  );
}

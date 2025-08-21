import React, { useEffect, useState } from "react";
import {
  ExclamationCircleOutlined,
  FilterOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { Button, Input, List, Modal, Space, Tag } from "antd";
import { Radio } from "antd";
import FilterAssignConsultant from "./FilterAssignConsultant";
import { CONSTANTS } from "../../../Constants";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchDesignations,
  fetchServices,
  getConsultantList,
} from "../../../redux/LeadsSlice/LeadsSlice";
import { fetchCountriesList } from "../../../redux/countryDataSlice/countryDataSlice";
import { filterDataByService } from "../../../utils/filterDataByService";
import { hasPermission } from "../../../utils/hasPermission";

const AssignConsultantModal = ({
  setVisibleAssignConsultantModal,
  handleClick,
  userData,
}) => {
  const [leadData, setLeadData] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [visibleFilterModal, setVisibleFilterModal] = useState(false);
  const dispatch = useDispatch();
  const serviceData = useSelector((state) => state?.lead?.services);
  const [perShare, setPerShare] = useState(null);
  const designationData = useSelector(
    (state) => state?.lead?.designations?.data
  );
  const countryData = useSelector(
    (state) => state?.countryData?.requiredCountry
  );
  const [isModalVisible, setIsModalVisible] = useState(false);
  const selectedServiceId = userData.plan?.service?._id;

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };
  const { user, role } = useSelector((state) => state.auth);
  const { service } = user;
  const data = useSelector((state) => state.lead?.consultants?.data?.users);


  const reportingManagerData = localStorage.getItem("reportingMananger");
  let reportingManager = {};
  try {
    reportingManager = reportingManagerData
      ? JSON.parse(reportingManagerData)
      : {};
  } catch (error) {
    console.error("Invalid reportingManagerData JSON", error);
    reportingManager = {};
  }

  const allOptions = {
    serviceLine: serviceData,
    country: countryData,
    state: ["Karnataka", "Odisha"],
    team: ["Team A", "Team B"],
    designation: designationData,
  };

  const [filters, setFilters] = useState({
    searchText: "",
    serviceLine: [],
    state: "",
    country: "",
    team: "",
    designation: "",
    limit: 1000,
    roleIds: "",
  });

  useEffect(() => {
    dispatch(fetchServices());
    dispatch(fetchDesignations());
    dispatch(fetchCountriesList());
    dispatch(getConsultantList());
  }, [dispatch]);

  // Handle dropdown (Select) changes
  const handleDropdownChange = (category, value) => {
    setFilters((prev) => ({ ...prev, [category]: value }));
  };

  const resetFilters = () => {
    setFilters({
      serviceLine: "",
      state: "",
      country: "",
      team: "",
      designation: "",
    });
  };

  const handleApplyFilter = () => {
    dispatch(getConsultantList(filters));
  };

  useEffect(() => {
    const text = filters.searchText;
    dispatch(getConsultantList({ searchText: text, ...filters }));
  }, [filters.searchText, dispatch]);

  // Check if any filter is selected
  const isFilterSelected = Object.values(filters).some((value) =>
    Array.isArray(value) ? value.length > 0 : value
  );

  // Toggle selection for Tags
  const toggleSelection = (category, value) => {
    setFilters((prev) => {
      if (category === "sortBy") {
        // For "Sort By", only one selection should be allowed
        return {
          ...prev,
          [category]: [value], // Only the selected value will be in the array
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

          // Automatically include/exclude "All"
          const isAllIncluded =
            updated.length === allOptions[category].length - 1; // Check if all non-"All" options are selected
          return {
            ...prev,
            [category]: isAllIncluded ? [...allOptions[category]] : updated, // Add/remove "All"
          };
        }
      }
    });
  };

  const handleClose = () => {
    setVisibleAssignConsultantModal(false);
    resetFilters();
  };

  const handleAssignConsultant = () => {
    handleClick({ ...leadData, percentageShare: perShare });
    setPerShare(null);
    setLeadData(null);
    setSelectedItem(null);
    resetFilters();
  };

  useEffect(() => {
    if (leadData) {
      setPerShare(leadData?.percentageShare);
    }
  }, [leadData]);

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="">
        <div className="cursor-pointer flex flex-wrap justify-between ">
          {/* First Payment Block */}
          <div className="flex justify-between items-center mt-2">
            <div className="flex flex-col items-start">
              <p className="text-[#898384] text-[16px] leading-[24px] font-normal">
                User Name
              </p>
              <p className="font-poppins text-[16px] text-[#151314] leading-[21px] font-normal">
                {userData?.createdBy?.fullName}
              </p>
            </div>
          </div>

          {/* Second Payment Block */}
          <div className="flex justify-between items-center mt-2">
            <div className="flex flex-col items-start">
              <p className="text-[#898384] text-[16px] leading-[24px] font-normal">
                Email
              </p>
              <p className="font-poppins text-[16px] text-[#151314] leading-[21px] font-normal">
                {userData?.createdBy?.email}
              </p>
            </div>
          </div>

          {/* Third Payment Block */}
          {hasPermission(user.permissions, "call") && (
            <div className="flex justify-between items-center mt-2">
              <div className="flex flex-col items-start">
                <p className="text-[#898384] text-[16px] leading-[24px] font-normal">
                  Contact
                </p>
                <p className="font-poppins text-[16px] text-[#151314] leading-[21px] font-normal">
                  {userData?.createdBy?.phone || "N/A"}
                </p>
              </div>
            </div>
          )}
        </div>
        <div class="w-full border-t border-gray-300 my-4"></div>
        {leadData?.role?.name?.toLowerCase() === "partners" && (
          <>
            <h3 className="text-lg font-semibold mt-4">Percentage Share</h3>
            <Input
              value={perShare}
              placeholder="Enter Percentage Share"
              onChange={(value) => setPerShare(value.target.value)}
              className="mt-2"
              required={true}
            />
          </>
        )}
        <h3 className="text-lg font-semibold mt-4">Select Consultant</h3>
        <div className="flex justify-start mt-4 mb-4 ">
          <Space>
            <Input
              placeholder="Search by Name/ID"
              suffix={<SearchOutlined />}
              style={{ width: 200 }}
              value={filters.searchText}
              onChange={(e) =>
                handleDropdownChange("searchText", e.target.value)
              }
              className="h-10"
            />
            <Button
              icon={<FilterOutlined style={{ color: "#5757F7" }} />}
              onClick={() => {
                setVisibleFilterModal(true);
              }}
              className="border-1 border-solid border-[#5757F7] text-[#5757F7] p-2 flex items-center h-10"
            >
              <p className="font-semibold m-0">Filter</p>
            </Button>
          </Space>
        </div>
      </div>
      <div className="h-full">
        <List
          itemLayout="horizontal"
          dataSource={
            role === "Admin" || role === "Super Admin"
              ? filterDataByService(service, data).filter((item) =>
                  item.service.some((s) => s._id === selectedServiceId)
                )
              : [
                  ...data.filter((item) =>
                    item.service.some((s) => s._id === selectedServiceId)
                  ),
                  reportingManager,
                ]
          }
          renderItem={(item) => (
            <List.Item
              style={{
                cursor: "pointer",
                padding: "10px",
                transition: "background-color 0.3s",
                border: "1px solid #e1e1e1",
                borderRadius: "5px",
                marginBottom: "10px",
                backgroundColor: "white",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#e6f7ff")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "transparent")
              }
              onClick={() => {
                const serviceIdsOfUser = item?.service?.map(
                  (data) => data?._id
                );
                if (serviceIdsOfUser?.includes(userData?.plan?.service?._id)) {
                  setLeadData(item);
                  setSelectedItem(item);
                } else {
                  setIsModalVisible(true);
                }
              }}
            >
              <List.Item.Meta
                title={
                  <Space
                    style={{
                      display: "flex",
                      justifyContent: "flex-start",
                      alignItems: "center",
                      fontSize: "14px",
                      lineHeight: "20px",
                    }}
                  >
                    {/* Radio Button before the consultant's name */}
                    <Radio
                      value={item}
                      checked={selectedItem?._id === item?._id} // Check if this radio button is selected
                      // onChange={() => setSelectedItem(item)} // Update the selectedId when clicked
                      className="ml-[12px] mr-[12px]"
                    />
                    <div flex flex-col>
                      <div className="flex items-start gap-4">
                        <span className="truncate max-w-[160px] text-[#0A0A0B] font-normal">
                          {item?.name}
                        </span>
                        <Tag
                          className="cursor-pointer"
                          color="white"
                          style={{
                            borderRadius: "5px",
                            border: "1px solid #3E3EF7",
                            color: "#3E3EF7",
                            backgroundColor: "white",
                            fontSize: "12px",
                            cursor: "pointer",
                          }}
                        >
                          {item?.role?.name}
                        </Tag>
                      </div>
                      <div className="text-[14px] text-[#555]">
                        <span className="font-normal">Service Line: </span>
                        <span className="text-[#0A0A0B] font-normal">
                          {item?.service
                            ?.map((service) => CONSTANTS[service.name])
                            .join(", ")}
                        </span>{" "}
                        | <span className="font-normal">Team:</span>{" "}
                        <span className="text-[#0A0A0B] font-normal">
                          {item.team}
                        </span>
                      </div>
                    </div>
                  </Space>
                }
              />
            </List.Item>
          )}
          style={{
            maxHeight: "500px",
            overflowY: "auto",
          }}
        />
      </div>
      <div className="flex justify-center items-center mt-10 space-x-4">
        <Button
          style={{
            borderColor: "#3E3EF7",
            color: "#3E3EF7",
            backgroundColor: "white",
          }}
          className="border w-1/2 py-5"
          onClick={handleClose}
        >
          No, Go Back
        </Button>

        {leadData ? (
          leadData?.role?.name?.toLowerCase() === "partners" ? (
            perShare ? (
              <Button
                style={{
                  borderColor: "#3E3EF7",
                  color: "white",
                  backgroundColor: "#3E3EF7",
                }}
                className="border w-1/2 py-5"
                onClick={handleAssignConsultant}
              >
                Assign
              </Button>
            ) : (
              <Button
                style={{
                  color: "white",
                  backgroundColor: "gray",
                }}
                className="border w-1/2 py-5 cursor-not-allowed hover:border-none"
              >
                Assign
              </Button>
            )
          ) : (
            <Button
              style={{
                borderColor: "#3E3EF7",
                color: "white",
                backgroundColor: "#3E3EF7",
              }}
              className="border w-1/2 py-5"
              onClick={handleAssignConsultant}
            >
              Assign
            </Button>
          )
        ) : (
          <Button
            style={{
              color: "white",
              backgroundColor: "gray",
            }}
            className="border w-1/2 py-5 cursor-not-allowed hover:border-none"
          >
            Assign
          </Button>
        )}
      </div>
      <FilterAssignConsultant
        allOptions={allOptions}
        filters={filters}
        toggleSelection={toggleSelection}
        handleDropdownChange={handleDropdownChange}
        resetFilters={resetFilters}
        handleApplyFilter={handleApplyFilter}
        isFilterSelected={isFilterSelected}
        setVisibleFilterModal={setVisibleFilterModal}
        visibleFilterModal={visibleFilterModal}
      />
      <Modal
        open={isModalVisible}
        onCancel={handleCloseModal}
        footer={[
          <Button key="close" type="primary" onClick={handleCloseModal}>
            Close
          </Button>,
        ]}
        centered
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <ExclamationCircleOutlined
            style={{ fontSize: 24, color: "#faad14" }}
          />
          <div style={{ fontSize: 16 }}>
            User doesn't have access to this service lead.
          </div>
        </div>
      </Modal>
      {/* Hide scrollbars with custom CSS */}
      <style jsx global>{`
        /* Hide the scrollbar */
        .ant-list.ant-list-horizontal {
          overflow: hidden; /* Hides the horizontal scrollbar */
        }

        /* Hide vertical scrollbar for the list but still allow scrolling */
        .ant-list {
          -ms-overflow-style: none; /* Internet Explorer 10+ */
          scrollbar-width: none; /* Firefox */
        }

        .ant-list::-webkit-scrollbar {
          display: none; /* Hides scrollbar in Webkit browsers (Chrome, Safari) */
        }
      `}</style>
    </div>
  );
};

export default AssignConsultantModal;

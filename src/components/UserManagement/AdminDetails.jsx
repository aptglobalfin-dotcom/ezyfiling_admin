import React, { useEffect } from "react";
import { Tabs } from "antd";

import CheckIcon from "../../assets/icons/check.svg";
import EditIcon from "../../assets/icons/editIIcon.svg";
import dayjs from "dayjs";
import { formatString } from "../../utils/formatString";
import { CONSTANTS } from "../../Constants";

const AdminDetails = ({
  selectedAdmin,
  showEditAdminDrawer,
  permissions,
  adminDetailsVisible,
  tabValue,
  setTabValue,
}) => {
  const onChange = (key) => {
    setTabValue((prev) => (prev === "1" ? "2" : "1"));
    // console.log(key);
  };

  useEffect(() => {
    if (!adminDetailsVisible) {
      setTabValue("1");
    }
  }, [adminDetailsVisible]);

  const items = [
    {
      key: "1",
      label: "General & Role Detail",
      children: (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between w-10/12">
            <h3 className="text-sm font-medium">Basic Information</h3>
            <img
              onClick={() => {
                showEditAdminDrawer();
              }}
              src={EditIcon}
              alt="icon"
              className="w-5 h-5 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 grid-rows-5 gap-y-6 text-sm font-normal">
            <p className="flex flex-col">
              <span className="text-[#898384]">User ID</span>
              <span>{selectedAdmin._id}</span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Name</span>
              <span>{selectedAdmin?.name}</span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Phone No</span>
              <span>+{selectedAdmin?.phone}</span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Email ID</span>
              <span>{selectedAdmin?.email}</span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Country</span>
              <span>
                {selectedAdmin.countries?.map((el) => el?.name).join(", ")}
              </span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">State</span>
              <span>{selectedAdmin?.state ? selectedAdmin?.state : "-"}</span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Location</span>
              <span>
                {selectedAdmin?.location ? selectedAdmin?.location : "-"}
              </span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Onboarding Date</span>
              <span>
                {selectedAdmin.createdAt
                  ? dayjs(selectedAdmin.createdAt).format("MMMM D, YYYY h:mm A")
                  : "-"}
              </span>
            </p>
          </div>

          <div className="flex items-center justify-between w-10/12">
            <h3 className="text-sm font-medium">Role Detail</h3>
            <img
              onClick={() => {
                showEditAdminDrawer();
              }}
              src={EditIcon}
              alt="icon"
              className="w-5 h-5 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 grid-rows-5 gap-y-6 text-sm font-normal">
            <p className="flex flex-col">
              <span className="text-[#898384]">Designation</span>
              <span>{selectedAdmin.designation?.name}</span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Role</span>
              <span>{selectedAdmin.role?.name}</span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Service Line</span>
              <span>
                {selectedAdmin.service?.map((el) => CONSTANTS[el.name] || el.name).join(", ")}
              </span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Reporting Manager</span>
              <span>{selectedAdmin?.reportingManager?.name || "-"}</span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Reporting Team</span>
              <span>
                {selectedAdmin.reportingTeam?.length > 0
                  ? selectedAdmin.reportingTeam?.map((el) => el.name).join(", ")
                  : "-"}
              </span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Percentage Share</span>
              <span>{selectedAdmin.percentageShare || "-"}</span>
            </p>
            <p className="flex flex-col">
              <span className="text-[#898384]">Rate per hr</span>
              <span>{selectedAdmin.hourlyRate || "-"}</span>
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "2",
      label: "Right Details",
      children: (
        <div className="flex flex-col gap-3">
          <h3>Rights</h3>
          {permissions?.map((right) => (
            <p key={right} className="flex border rounded-lg items-center p-4">
              {selectedAdmin.permissions
                ?.map((r) => r.toLowerCase())
                .includes(right.toLowerCase()) ? (
                <span className="mr-2">
                  {" "}
                  <img src={CheckIcon} alt="check" />
                </span>
              ) : (
                <span className="mr-2">❌</span>
              )}
              {formatString(right)}
            </p>
          ))}
        </div>
      ),
    },
  ];

  return (
    <Tabs
      defaultActiveKey="1"
      activeKey={tabValue}
      items={items}
      onChange={onChange}
    />
  );
};

export default AdminDetails;

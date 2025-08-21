import { Steps } from "antd";
import React, { useEffect } from "react";
import { CONSTANTS } from "../../../Constants";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";

import {
  PlusCircleOutlined,
  FileAddOutlined,
  FileDoneOutlined,
  FileExclamationOutlined,
  SyncOutlined,
  UserSwitchOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DollarCircleOutlined,
  FileSyncOutlined,
  SolutionOutlined,
} from "@ant-design/icons";
import { getLeadTimelineById } from "../../../redux/LeadsSlice/LeadsSlice";
import { formatIndianCurrencyZero } from "../../../utils/FixToTwoDecimal";

const { Step } = Steps;

const getColorForStatus = (status) => {
  switch (status?.toUpperCase()) {
    case "OPEN":
      return "#007BFF"; // Blue
    case "CONNECTED":
      return "#43C66F"; // Light Green
    case "REJECTED":
      return "#20C997"; // Teal Green
    case "FUTURE_REFERENCE":
      return "#6F42C1"; // Purple
    default:
      return "#FFE4C4"; // Bisque for unknown statuses
  }
};

export const getLeadTimelineIcon = (key) => {
  let icon;

  switch (key) {
    case "LEAD_CREATED":
      icon = <PlusCircleOutlined style={{ color: "#52c41a" }} />; // Green
      break;
    case "WIP_LEAD_CREATED":
    case "NEW_LEAD_CREATED":
      icon = <FileAddOutlined style={{ color: "#1890ff" }} />; // Blue
      break;
    case "DOCUMENT_UPLOADED":
      icon = <FileSyncOutlined style={{ color: "#faad14" }} />; // Orange
      break;
    case "DOCUMENT_VERIFIED":
      icon = <FileDoneOutlined style={{ color: "#52c41a" }} />; // Green
      break;
    case "DOCUMENT_REJECTED":
      icon = <FileExclamationOutlined style={{ color: "#ff4d4f" }} />; // Red
      break;
    case "STATUS_UPDATED":
      icon = <SyncOutlined style={{ color: "#722ed1" }} />; // Purple
      break;
    case "ASSIGNED_TO_CHANGED":
      icon = <UserSwitchOutlined style={{ color: "#13c2c2" }} />; // Cyan
      break;
    case "PAYMENT_COMPLETED":
      icon = <CheckCircleOutlined style={{ color: "#52c41a" }} />; // Green
      break;
    case "PAYMENT_FAILED":
      icon = <CloseCircleOutlined style={{ color: "#ff4d4f" }} />; // Red
      break;
    case "PAYMENT_REQUESTED":
      icon = <DollarCircleOutlined style={{ color: "#faad14" }} />; // Orange
      break;
    case "QUOTE_PROVIDED":
      icon = <SolutionOutlined style={{ color: "#2f54eb" }} />; // Blue
      break;
    case "PAYMENT_GENERATED":
    case "PAYMENT_ASSIGNED":
      icon = <DollarCircleOutlined style={{ color: "#faad14" }} />; // Orange
      break;
    default:
      icon = null;
  }

  return icon;
};

// const renderStepContent = (step) => {
//   switch (step.action) {
//     case "DOCUMENT_UPLOADED":
//       return (
//         <p className="font-normal leading-[21px] text-[#898384] mt-2">
//           Document Uploaded: {step.metadata?.documentName || "Unknown Document"}
//         </p>
//       );
//     case "DOCUMENT_VERIFIED":
//       return (
//         <p className="font-normal leading-[21px] text-[#898384] mt-2">
//           Document Verified: {step.metadata?.documentName || "Unknown Document"}
//         </p>
//       );
//     case "DOCUMENT_REJECTED":
//       return (
//         <p className="font-normal leading-[21px] text-[#898384] mt-2">
//           Document Rejected: {step.metadata?.remarks || "No remarks provided"}
//         </p>
//       );
//     case "ASSIGNED_TO_CHANGED":
//       return <></>;
//     case "STATUS_UPDATED":
//       return (
//         <p className="font-normal leading-[21px] text-[#898384] mt-2">
//           Status Updated: {CONSTANTS[step.metadata?.newStatus] || step.metadata?.newStatus || "Unknown Status"}
//         </p>
//       );
//     case "LEAD_CREATED":
//       return (
//         <p className="font-normal leading-[21px] text-[#898384] mt-2">
//           Lead Created: {step.metadata?.leadName || "Unknown Lead"}
//         </p>
//       );
//     case "DOCUMENT_DELETED":
//       return (
//         <p className="font-normal leading-[21px] text-[#898384] mt-2">
//           Document Deleted: {step.metadata?.documentName || "Unknown Document"}
//         </p>
//       );
//     default:
//       return <></>;
//   }
// };

const NewLeadTimeline = ({ leadData }) => {
  const timelineData = useSelector((state) => state.lead.timeline?.data?.data);
  const dispatch = useDispatch();

  const serviceId = leadData?._id;

  useEffect(() => {
    dispatch(getLeadTimelineById(serviceId));
  }, [dispatch, serviceId]);

  return (
    <Steps
      style={{ marginBottom: 0, padding: 0, margin: 0 }}
      direction="vertical"
    >
      {timelineData?.map((step, index) => (
        <Step
          style={{ marginBottom: 0, padding: 0, margin: 0 }}
          key={index}
          title={
            <div className="flex items-center justify-between  w-[350px] gap-4">
              <span className="font-medium text-[#151314] text-sm text-nowrap leading-[21px]">
                {CONSTANTS[step?.metadata?.documentType] ||
                  (step?.metadata?.documentTypes &&
                    CONSTANTS[step?.metadata?.documentTypes[0]]) ||
                  CONSTANTS[step?.action]}{" "}
              </span>

              <span className="font-normal text-sm leading-[18px] text-[#2B2829]">
                {dayjs(step.createdAt).format("ddd, MMM DD, YYYY hh:mm A") ||
                  "No  Remarks"}
              </span>
            </div>
          }
          description={
            <>
              {step?.action === "PAYMENT_GENERATED" &&
                `(Rs ${formatIndianCurrencyZero(step?.metadata.amount)})`}
                 {step?.action === "PAYMENT_ASSIGNED" &&
                `(to ${step?.metadata?.assignee?.name})`}
              {step?.action === "PAYMENT_COMPLETED" &&
                `(Rs ${formatIndianCurrencyZero(step?.metadata.amount)})`}
              {step.action === "STATUS_UPDATED" && (
                <>
                  <div className="mb-4 ">
                    <span className="mr-2">From:</span>
                    <select
                      disabled
                      value={step?.metadata?.previousStatus}
                      style={{
                        border: `1px solid ${getColorForStatus(
                          step?.metadata?.previousStatus
                        )}`,
                        backgroundColor:
                          getColorForStatus(step?.metadata?.previousStatus) +
                          "20",
                      }}
                      className={`border rounded-md px-2 py-1 mr-4 focus:outline-none ${getColorForStatus(
                        step?.metadata?.previousStatus
                      )}`}
                    >
                      <option value={step?.metadata?.previousStatus}>
                        {CONSTANTS[step?.metadata?.previousStatus] ||
                          step?.metadata?.previousStatus}
                      </option>
                    </select>
                    ➝
                    <select
                      disabled
                      style={{
                        border: `1px solid ${getColorForStatus(
                          step?.metadata?.newStatus
                        )}`,
                        backgroundColor:
                          getColorForStatus(step?.metadata?.newStatus) + "20",
                      }}
                      value={step?.metadata?.newStatus}
                      className={`border rounded-md px-2 py-1 ml-4 focus:outline-none ${getColorForStatus(
                        step?.metadata?.newStatus
                      )}`}
                    >
                      <option value="">
                        {CONSTANTS[step?.metadata?.newStatus]}
                      </option>
                    </select>
                  </div>

                  <p className="font-normal leading-[21px] text-[#898384] mt-2 mb-6">
                    {step?.metadata.comment}
                  </p>
                </>
              )}
            </>
          }
          icon={getLeadTimelineIcon(
            step.action || step?.metadata?.documentTypes[0]
          )}
        />
      ))}
    </Steps>
  );
};

export default NewLeadTimeline;

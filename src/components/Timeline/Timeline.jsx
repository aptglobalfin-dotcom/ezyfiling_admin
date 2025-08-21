import { Steps, Tooltip } from "antd";
import React from "react";
import {
  FileDoneOutlined,
  CloseCircleOutlined,
  UserSwitchOutlined,
  FileAddOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  AppstoreAddOutlined,
  DeleteOutlined,
  DollarCircleOutlined,
  FileTextOutlined,
  FileSearchOutlined,
  CheckCircleOutlined,
  PlusCircleOutlined,
  CalendarOutlined,
  UserOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { CONSTANTS } from "../../Constants";
import dayjs from "dayjs";

const { Step } = Steps;

const getIcon = (status) => {
  switch (status) {
    case "DOCUMENT_UPLOADED":
      return (
        <Tooltip title="Document Uploaded">
          <FileAddOutlined style={{ color: "green" }} />
        </Tooltip>
      );
    case "DOCUMENT_VERIFIED":
      return (
        <Tooltip title="Document Verified">
          <FileDoneOutlined style={{ color: "#3E3EF7" }} />
        </Tooltip>
      );
    case "DOCUMENT_REJECTED":
      return (
        <Tooltip title="Document Rejected">
          <CloseCircleOutlined style={{ color: "#ff0000" }} />
        </Tooltip>
      );
    case "PAYMENT_ASSIGNED":
      return (
        <Tooltip title="Payment Assigned">
          <UserOutlined style={{ color: "#8A2BE2" }} />
        </Tooltip>
      );
    case "ASSIGNED_TO_CHANGED":
      return (
        <Tooltip title="Assigned To Changed">
          <UserSwitchOutlined style={{ color: "#FF7F50" }} />
        </Tooltip>
      );
    case "STATUS_UPDATED":
      return (
        <Tooltip title="Status Updated">
          <SyncOutlined style={{ color: "#FF7F50" }} />
        </Tooltip>
      );
    case "LEAD_CREATED":
      return (
        <Tooltip title="Lead Created">
          <AppstoreAddOutlined style={{ color: "#FFFF00" }} />
        </Tooltip>
      );
    case "WIP_LEAD_CREATED":
      return (
        <Tooltip title="WIP Lead Created">
          <ClockCircleOutlined style={{ color: "#FFA500" }} />
        </Tooltip>
      );
    case "NEW_LEAD_CREATED":
      return (
        <Tooltip title="New Lead Created">
          <PlusCircleOutlined style={{ color: "#32CD32" }} />
        </Tooltip>
      );
    case "PAYMENT_COMPLETED":
      return (
        <Tooltip title="Payment Completed">
          <CheckCircleOutlined style={{ color: "#00C853" }} />
        </Tooltip>
      );
    case "PAYMENT_FAILED":
      return (
        <Tooltip title="Payment Failed">
          <CloseCircleOutlined style={{ color: "#FF0000" }} />
        </Tooltip>
      );
    case "PAYMENT_REQUESTED":
      return (
        <Tooltip title="Payment Requested">
          <DollarCircleOutlined style={{ color: "#FFD700" }} />
        </Tooltip>
      );
    case "PAYMENT_GENERATED":
      return (
        <Tooltip title="PaymePayment Generatednt Generated">
          <FileTextOutlined style={{ color: "#008080" }} />
        </Tooltip>
      );
    case "QUOTE_PROVIDED":
      return (
        <Tooltip title="Quote Provided">
          <FileSearchOutlined style={{ color: "#1E90FF" }} />
        </Tooltip>
      );
    case "PLAN_DURATION":
      return (
        <Tooltip title="Plan Duration">
          <CalendarOutlined style={{ color: "#FF4500" }} />
        </Tooltip>
      );
    case "DOCUMENT_DELETED":
      return (
        <Tooltip title="Document Deleted">
          <DeleteOutlined style={{ color: "#FF6347" }} />
        </Tooltip>
      );
    default:
      return (
        <Tooltip title="Unknown Status">
          <ExclamationCircleOutlined style={{ color: "#808080" }} />
        </Tooltip>
      );
  }
};

const renderStepContent = (step) => {
  switch (step.action) {
    case "DOCUMENT_UPLOADED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Document Uploaded: {step.metadata?.names?.[0] || "Unknown Document"}
        </p>
      );
    case "DOCUMENT_VERIFIED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Document Verified: {step.metadata?.name || "Unknown Document"}
        </p>
      );
    case "DOCUMENT_REJECTED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Document Rejected: {step.metadata?.name || "No remarks provided"}
        </p>
      );
    case "PAYMENT_ASSIGNED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          to {step.metadata?.assignee?.name || ""}
        </p>
      );
    case "ASSIGNED_TO_CHANGED":
      return <></>;
    case "STATUS_UPDATED":
      return (
        <>
          <p className="font-normal leading-[21px] text-[#898384] mt-2">
            <span className="text-black"> Status Updated:</span>{" "}
            {CONSTANTS[step.metadata?.newStatus] ||
              step.metadata?.newStatus ||
              "Unknown Status"}
          </p>
          <p className="font-normal leading-[21px] text-[#898384] mt-1">
            <span className="text-black"> Comment:</span>{" "}
            {step.metadata?.comment || ""}
          </p>
        </>
      );
    case "LEAD_CREATED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Lead Created: {step.metadata?.leadName || "Unknown Lead"}
        </p>
      );
    case "DOCUMENT_DELETED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Document Deleted: {step.metadata?.documentName || "Unknown Document"}
        </p>
      );
    case "WIP_LEAD_CREATED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          WIP Lead Created
        </p>
      );

    case "NEW_LEAD_CREATED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          New Lead Created
        </p>
      );

    case "PAYMENT_COMPLETED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Payment Completed for {step.metadata?.amount || "Unknown Amount"}
        </p>
      );

    case "PAYMENT_FAILED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Payment Failed: {step.metadata?.reason || "No reason provided"}
        </p>
      );

    case "PAYMENT_REQUESTED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Payment Requested: {step.metadata?.amount || "Unknown Amount"}
        </p>
      );

    case "PAYMENT_GENERATED":
      return (
        <>
          <p className="font-normal leading-[21px] text-[#898384] mt-2">
            Payment Generated: {step.metadata?.amount || "Unknown Amount"}
          </p>
          {step?.metadata?.paymentAssignment?.comment && <p className="font-normal leading-[21px] text-[#898384] mt-2">
            Remarks: {step?.metadata?.paymentAssignment?.comment || ""}
          </p>}
        </>
      );

    case "QUOTE_PROVIDED":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Quote Provided
        </p>
      );
    case "PLAN_DURATION":
      return (
        <p className="font-normal leading-[21px] text-[#898384] mt-2">
          Gst filling for{" "}
          {dayjs(step?.metadata.startDate)
            .subtract(1, "month")
            .format("MMM, YYYY")}
        </p>
      );
    default:
      return <></>;
  }
};

const Timeline = ({ data }) => {
  return (
    <div className="w-full max-h-[500px] overflow-y-auto">
      <Steps
        style={{ marginBottom: 0, padding: 0, margin: 0 }}
        direction="vertical"
      >
        {data?.map((step, index) => (
          <Step
            style={{ marginBottom: 0, padding: 0, margin: 0 }}
            key={index}
            title={
              <p className="font-medium text-[#151314] leading-[21px]">
                {CONSTANTS[step?.metadata?.documentType] ||
                  (step?.metadata?.documentTypes &&
                    CONSTANTS[step?.metadata?.documentTypes[0]]) ||
                  CONSTANTS[step?.action]}
              </p>
            }
            description={
              <>
                <p className="font-normal leading-[18px] text-[#2B2829]">
                  {dayjs(step.createdAt).format("ddd, MMM DD, YYYY hh:mm A") ||
                    "No Remarks"}
                </p>
                {renderStepContent(step)}
                {step?.metadata.remarks && (
                  <p className="font-normal leading-[21px] text-[#898384] mt-2 mb-6">
                    Remarks : {step?.metadata.remarks}
                  </p>
                )}
              </>
            }
            icon={getIcon(step.action)}
          />
        ))}
      </Steps>
    </div>
  );
};

export default Timeline;

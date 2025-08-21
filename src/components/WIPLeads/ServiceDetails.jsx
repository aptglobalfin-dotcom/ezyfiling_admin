import React, { useState, useEffect } from "react";
import SummaryHistory from "./SummaryHistory";
import DocumentReview from "./DocumentReview";
import GeneratePayment from "./Components/GeneratePayment";
import {
  getLeadById,
  getLeadTimelineById,
} from "../../redux/LeadsSlice/LeadsSlice";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CONSTANTS } from "../../Constants";
import dayjs from "dayjs";
import BreadCrumb from "../BreadCrumb/BreadCrumb";
import LeadPayment from "./LeadPayment/LeadPayment";

const ServiceDetails = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [visibleGeneratePayment, setVisibleGeneratePayment] = useState(false);
  const { role } = useSelector((state) => state.auth);

  const LeadData = useSelector((state) => state.lead.selectedLead?.data);
  const timelineData = useSelector((state) => state.lead.timeline?.data?.data);
  const data = useSelector((state) => state.lead?.selectedLead);

  const dispatch = useDispatch();
  const { serviceId } = useParams();

  useEffect(() => {
    dispatch(getLeadById(serviceId));
    dispatch(getLeadTimelineById(serviceId));
  }, [serviceId, dispatch]);

  const renderStatusButton = (status) => {
    switch (status) {
      case "pending":
        return (
          <>
            {" "}
            <span
              style={{
                backgroundColor: "rgba(230, 127, 0, 0.1)",
                color: "#E67F00",
                padding: "0 6px", // Reduced padding to make tag height smaller
                borderRadius: "5px",
                border: "1px solid #E67F00",
              }}
            >
              Ongoing
            </span>
          </>
        );
      case "ON_GOING":
        return (
          <>
            {" "}
            <span
              style={{
                backgroundColor: "rgba(230, 127, 0, 0.1)",
                color: "#E67F00",
                padding: "0 6px", // Reduced padding to make tag height smaller
                borderRadius: "5px",
                border: "1px solid #E67F00",
              }}
            >
              Ongoing
            </span>
          </>
        );
      case "completed":
        return (
          <>
            <span
              style={{
                backgroundColor: "#43C66F1A",
                color: "#2E9E46",
                padding: "0 6px", // Reduced padding to make tag height smaller
                borderRadius: "5px",
                border: "1px solid #2E9E46",
              }}
            >
              Completed
            </span>
          </>
        );

      case "rejected":
        return (
          <>
            <span
              style={{
                backgroundColor: "rgbs(255, 168, 81, 0.1)",
                color: "#E25B53",
                padding: "0 6px", // Reduced padding to make tag height smaller
                borderRadius: "5px",
                border: "1px solid #E25B53",
              }}
            >
              Rejected
            </span>
          </>
        );
      default:
        return null;
    }
  };

  const handleGeneratePayment = () => {
    setVisibleGeneratePayment(true);
  };

  return (
    <>
      <div>
        <div className="border border-gray-300 p-4 rounded-lg">
          <BreadCrumb />
        </div>
        <div className="border border-gray-300 p-4 mt-4 rounded-lg">
          <div className="flex justify-between items-center">
            <div className="flex flex-col space-y-2">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-semibold">
                  {CONSTANTS[LeadData?.plan?.service?.name]} (
                  {data?.data?.leadNo || ""})
                </h3>
                {renderStatusButton(LeadData?.status)}
              </div>
              <p className="text-gray-600 pt-2 text-lg">
                <span className="text-[#898384]">Service type:</span>{" "}
                <span className="font-semibold">
                  {CONSTANTS[LeadData?.plan?.name]}
                </span>{" "}
                <span className="text-[#898384]"> | Start date:</span>{" "}
                <span className="font-semibold">
                  {dayjs(LeadData?.startDate).format("MMM DD, YYYY") ||
                    dayjs(LeadData?.createdAt).format("MMM DD, YYYY")}
                </span>
              </p>
            </div>
            <div>
              {(role === "Super Admin" || role === "Admin") && (
                <button
                  className="px-4 py-2 bg-[#3E3EF7] text-white rounded-md hover:bg-blue-600"
                  onClick={handleGeneratePayment}
                >
                  Generate Payment
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Summary Box with margin-top */}
        <div className="border border-gray-300 p-4 rounded-lg mt-4">
          <h3 className="text-xl font-semibold mb-4 leading-[27px]">Summary</h3>

          {/* Tab-like heading with flexbox */}
          <div className="flex w-full">
            {/* Overview Tab heading */}
            <div
              className={`flex justify-center items-center w-1/2 p-1 cursor-pointer ${
                activeTab === "overview"
                  ? "bg-[#F6F6FF] border-b-2 border-blue-600"
                  : "bg-transparent border-b-2 border-grey-600"
              }`}
              onClick={() => setActiveTab("overview")}
            >
              <h4 className="text-lg text-[#898384] font-normal leading-[20px]">
                Overview
              </h4>
            </div>

            {/* Documents Tab heading */}
            <div
              className={`flex justify-center items-center w-1/2 p-1 cursor-pointer ${
                activeTab === "documents"
                  ? "bg-[#F6F6FF] border-b-2 border-blue-600"
                  : "bg-transparent border-b-2 border-grey-600"
              }`}
              onClick={() => setActiveTab("documents")}
            >
              <h4 className="text-lg text-[#898384] font-normal leading-[20px]">
                Documents
              </h4>
            </div>

            <div
              className={`flex justify-center items-center w-1/2 p-1 cursor-pointer ${
                activeTab === "payments"
                  ? "bg-[#F6F6FF] border-b-2 border-blue-600"
                  : "bg-transparent border-b-2 border-grey-600"
              }`}
              onClick={() => setActiveTab("payments")}
            >
              <h4 className="text-lg text-[#898384] font-normal leading-[20px]">
                Payments
              </h4>
            </div>
          </div>

          {/* Conditional content based on active tab */}
          <div className="p-4 mt-4">
            {activeTab === "overview" ? (
              <SummaryHistory
                timelineData={timelineData}
                overviewDetails={LeadData}
              />
            ) : activeTab === "documents" ? (
              <DocumentReview documents={LeadData} />
            ) : (
              <LeadPayment leadData={LeadData} />
            )}
          </div>
        </div>

        <GeneratePayment
          leadData={LeadData}
          visibleGeneratePayment={visibleGeneratePayment}
          setVisibleGeneratePayment={setVisibleGeneratePayment}
        />
      </div>
    </>
  );
};

export default ServiceDetails;

import { Button } from "antd";
import dayjs from "dayjs";
import React, { useState } from "react";
import { CONSTANTS } from "../../../Constants";
import pdf from "../../../assets/icons/pdf.svg";
import eyeIcon from "../../../assets/icons/eye.svg";
import downloadIcon from "../../../assets/icons/downloadIcon.svg";
import excelIcon from "../../../assets/images/excel.png";
import wordIcon from "../../../assets/images/wordImage.png";

const renderStatusButton = (status) => {
  switch (status.toLowerCase()) {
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
            Pending
          </span>
        </>
      );
    case "verified":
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
            Approved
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
            Reject
          </span>
        </>
      );
    default:
      return null;
  }
};

const DocumentCard = ({
  documentItem,
  handleApproveDocuments,
  handleRejectDocument,
  variant = "default",
  index = 0,
  onPreview,
  ans,
}) => {
  const [expandedDocs, setExpandedDocs] = useState({});

  // console.log(documentItem);

  const toggleReadMore = (index) => {
    setExpandedDocs((prev) => ({
      ...prev,
      [index]: !prev[index], // Toggle the state of the clicked document
    }));
  };

  const handleDownload = (data) => {
    const link = window.document.createElement("a");
    link.target = "_blank";
    link.href = data?.fileUrl;
    link.download = `attachment-${data?.documentType}`; // Use 'data' to match document type
    link.click();
  };

  const handlePreview = (data) => {
    if (data?.mimeType === "application/pdf") {
      handleDownload();
    } else {
      onPreview(data?.fileUrl); // Pass the image URL to the preview handler
    }
  };

  const getFileIcon = (data) => {
    switch (data.mimeType) {
      case "application/pdf":
        return pdf;
      case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
        return excelIcon;
      case "application/msword":
      case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        return wordIcon;
      default:
        return data.fileUrl;
    }
  };

  const renderVariant = () => {
    switch (variant) {
      case "default":
        return (
          <div className="flex gap-2 border border-gray-300 rounded-lg p-2 bg-white min-h-[174px]">
            <div
              className={`grid h-full overflow-y-auto overflow-x-hidden w-52 max-h-40 ${
                documentItem?.attachments?.length > 1 && "grid-cols-2 "
              } gap-2`}
            >
              {documentItem?.attachments?.map((data, idx) => (
                <div
                  key={idx}
                  className={`${
                    documentItem?.attachments?.length > 1 && "h-full w-20"
                  } ${
                    documentItem?.attachments?.length === 1 && "h-full w-40"
                  } ${
                    data?.mimeType?.includes("image") &&
                    "border-gray-300 border"
                  } border rounded-lg bg-white 
                   relative cursor-pointer`}
                >
                  <img
                    src={getFileIcon(data)}
                    alt="Description"
                    className={`object-cover ${
                      data?.mimeType === "application/pdf"
                        ? "h-full"
                        : "h-full w-full"
                    } rounded-lg object-center`}
                  />
                  <div className="absolute z-[999] bottom-1 right-1 flex gap-2">
                    {data.mimeType?.includes("image") && (
                      <img
                        src={eyeIcon}
                        alt="Preview"
                        className="w-4 h-4 cursor-pointer hover:opacity-80"
                        onClick={() => handlePreview(data)}
                      />
                    )}
                    <img
                      src={downloadIcon}
                      alt="Download"
                      className="w-4 h-4 cursor-pointer hover:opacity-80"
                      onClick={() => handleDownload(data)}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="w-3/4 p-1 bg-white">
              <div className="flex justify-between items-center">
                <div className="flex space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <h3 className="text-lg font-semibold">
                      {CONSTANTS[documentItem?.name] || documentItem?.name}
                    </h3>
                    <span
                      style={{
                        backgroundColor: "rgba(230, 127, 0, 0.1)",
                        color: "#E67F00",
                        padding: "0 6px",
                        borderRadius: "5px",
                        border: "1px solid #E67F00",
                      }}
                    >
                      Pending
                    </span>
                  </div>
                </div>
              </div>
              <p className="mb-4">
                <span className="font-normal text-[#898384]">
                  Last Updated:{" "}
                </span>
                <span className="font-semibold text-[#0A0A0B]">
                  {dayjs(documentItem?.updatedAt).format("DD MMM YYYY")}
                </span>
              </p>
              <div className="flex items-center mt-10 space-x-4">
                <Button
                  style={{
                    borderColor: "#E25B53",
                    color: "#E25B53",
                    backgroundColor: "white",
                  }}
                  className="border w-32 py-5"
                  onClick={() => handleRejectDocument(documentItem)}
                >
                  Reject
                </Button>
                <Button
                  style={{
                    borderColor: "#3E3EF7",
                    color: "white",
                    backgroundColor: "#3E3EF7",
                  }}
                  className="border w-32 py-5"
                  onClick={() => handleApproveDocuments(documentItem)}
                >
                  Approve
                </Button>
              </div>
            </div>
          </div>
        );

      case "detailed":
        return (
          <div className="flex gap-2 border border-gray-300 w-full rounded-lg p-2 bg-white max-h-[174px]">
            {documentItem?.inputType?.toUpperCase() !== "TEXT" && (
              <div
                className={`grid h-full overflow-y-auto overflow-x-hidden w-52 max-h-40 ${
                  documentItem?.attachments?.length > 1 && "grid-cols-2"
                } gap-2`}
              >
                {documentItem?.attachments?.map((data, idx) => (
                  <div
                    key={idx}
                    className={`${
                      documentItem?.attachments?.length > 1 && "h-full w-20"
                    } ${
                      documentItem?.attachments?.length === 1 && "h-full w-40"
                    } ${
                      data?.mimeType?.includes("image") &&
                      "border-gray-300 border"
                    } border rounded-lg bg-white 
                   relative cursor-pointer`}
                  >
                    <img
                      src={getFileIcon(data)}
                      alt="Description"
                      className={`object-cover ${
                        data?.mimeType === "application/pdf"
                          ? "h-full"
                          : "h-full w-full"
                      } rounded-lg object-center`}
                    />
                    <div className="absolute z-[999] bottom-1 right-1 flex gap-2">
                      {data.mimeType?.includes("image") && (
                        <img
                          src={eyeIcon}
                          alt="Preview"
                          className="w-4 h-4 cursor-pointer hover:opacity-80"
                          onClick={() => handlePreview(data)}
                        />
                      )}
                      <img
                        src={downloadIcon}
                        alt="Download"
                        className="w-4 h-4 cursor-pointer hover:opacity-80"
                        onClick={() => handleDownload(data)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="w-3/4 p-1 bg-white">
              <div className="flex justify-between items-center">
                <div className="flex space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <h3 className="text-[16px] leading-[21px] font-semibold">
                      {CONSTANTS[documentItem?.name] || documentItem?.name}
                    </h3>
                    {renderStatusButton(documentItem?.status)}
                  </div>
                </div>
              </div>
              {ans && (
                <div className="py-2 ">
                  <span className="font-semibold ">Ans:</span> {ans}
                </div>
              )}
              <p className="mb-2 leading-[21px] text-sm ">
                <span className="font-normal text-[#898384]">
                  Last Updated:
                </span>{" "}
                <span className="font-semibold text-[#0A0A0B]">
                  {dayjs(documentItem?.updatedAt).format("DD MMM YYYY")}
                </span>
              </p>
              <p className="mb-2">
                <span className="font-normal text-[#898384]">
                  {documentItem.status === "REJECTED"
                    ? "Rejected By :"
                    : "Approved by :"}
                </span>{" "}
                <span className="font-semibold text-[#0A0A0B]">
                  {documentItem?.verifiedBy?.name}
                </span>
              </p>
              {documentItem.status === "REJECTED" && documentItem?.remarks && (
                <p>
                  <span className="text-[#0A0A0B]">Reason:</span>
                  <span className="text-gray-600">
                    {expandedDocs[index]
                      ? documentItem?.remarks
                      : documentItem?.remarks?.length > 60
                      ? `${documentItem?.remarks.substring(0, 60)}...`
                      : documentItem?.remarks}
                  </span>

                  {documentItem?.remarks?.length > 60 && (
                    <span
                      onClick={() => toggleReadMore(index)}
                      className="underline text-[#0A0A0B] cursor-pointer"
                    >
                      {expandedDocs[index] ? " Read Less" : " Read More"}
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return <>{renderVariant()}</>;
};

export default DocumentCard;

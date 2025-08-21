import React, { useState } from "react";
import { UserOutlined } from "@ant-design/icons"; // Import icons
import SuccessPopup from "../utils/components/dialogs/Success";
import RejectPopup from "../utils/components/dialogs/Reject";
import DocumentCard from "./Components/DocumentCard";
import { verifyDocument } from "../../redux/LeadsSlice/LeadsSlice";
import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { Button } from "antd";

const Preview = ({ img, onClose }) => {
  return (
    <div className="fixed h-screen z-[999999] w-screen top-0 left-0 flex items-center justify-center">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/10 z-[999999]"
      ></div>
      <img
        className="object-contain fixed translate-x-[-50%] translate-y-[-50%] top-[50%] left-[50%] z-[999999999999]"
        src={img}
        alt=""
      />
    </div>
  );
};

const DocumentReview = ({ documents }) => {
  const [isApprovedDocuments, setIsDocumentApproved] = useState(false);
  const [isRejectDocuments, setIsRejectDocuments] = useState(false);
  const [documentData, setDocumentData] = useState(null);
  const [comment, setComment] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const [img, setImage] = useState("");

  const { serviceId } = useParams();
  const dispatch = useDispatch();

  const handlePreview = (img) => {
    setIsPreview(true);
    setImage(img);
  };

  const handleApproveDocuments = (data) => {
    setDocumentData(data);
    setIsDocumentApproved(true);
  };

  const handleRejectDocuments = (data) => {
    setDocumentData(data);
    setIsRejectDocuments(true);
  };

  const approvedDocuments = (status) => {
    dispatch(
      verifyDocument({
        documentId: documentData._id,
        status: status,
        comment: comment,
        leadId: serviceId,
      })
    );
    setComment("");
    setIsDocumentApproved(false);
  };

  const rejectDocuments = (status) => {
    dispatch(
      verifyDocument({
        documentId: documentData._id,
        status: status,
        comment: comment,
        leadId: serviceId,
      })
    );
    setComment("");
    setIsRejectDocuments(false);
  };

  const closePopup = () => {
    setDocumentData(null);
    setIsRejectDocuments(false);
    setIsDocumentApproved(false);
  };

  return (
    <>
      {isPreview && <Preview img={img} onClose={() => setIsPreview(false)} />}
      <div>
        {/* codes for pending documents */}
        <div className="flex space-x-2 items-center mb-4">
          <UserOutlined className="text-blue-600 text-2xl" />{" "}
          {/* Increased icon size */}
          <h4 className="text-lg font-semibold">Documents For Review</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4">
          {documents?.documents
            ?.filter(
              (documentItem) =>
                documentItem.status === "PENDING" &&
                documentItem.inputType !== "TEXT"
            )
            ?.map((documentItem, index) => (
              <DocumentCard
                handleApproveDocuments={handleApproveDocuments}
                handleRejectDocument={handleRejectDocuments}
                documentItem={documentItem}
                key={index}
                onPreview={(data) => handlePreview(data)}
              />
            ))}
        </div>
      </div>
      {documents?.documents?.filter(
        (documentItem) =>
          documentItem.inputType === "TEXT" && documentItem.status === "PENDING"
      ).length > 0 && (
        <div>
          {/* codes for pending documents */}

          <div className="border-b border-gray-300 mt-8"></div>

          <div className="flex space-x-2 items-center mb-4 mt-10">
            <UserOutlined className="text-blue-600 text-2xl" />{" "}
            {/* Increased icon size */}
            <h4 className="text-lg font-semibold">Form Details</h4>
          </div>

          <div className="grid xl:grid-cols-3 grid-cols-1 gap-4 border rounded-3xl p-8">
            {documents?.documents
              ?.filter(
                (documentItem) =>
                  documentItem.inputType === "TEXT" &&
                  documentItem.status === "PENDING"
              )
              ?.map((documentItem, index) => (
                <div
                  className="flex flex-col gap-2 border rounded-3xl p-8"
                  key={index}
                >
                  <div className="text-md">
                    <span className="font-semibold">Document Name : </span>{" "}
                    {documentItem.name}
                  </div>
                  <div>
                    <span className="font-semibold">Answer : </span>{" "}
                    {documentItem.textValue}
                  </div>
                  <div className="flex items-center mt-10 space-x-4">
                    <Button
                      style={{
                        borderColor: "#E25B53",
                        color: "#E25B53",
                        backgroundColor: "white",
                      }}
                      className="border w-32 py-5"
                      onClick={() => handleRejectDocuments(documentItem)}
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
              ))}
          </div>
        </div>
      )}

      <div className="border-b border-gray-300 mt-8"></div>
      {/* codes for review documents */}
      <div className="mt-8">
        <div className="flex space-x-2 items-center mb-4">
          <UserOutlined className="text-blue-600 text-2xl" />{" "}
          {/* Increased icon size */}
          <h4 className="text-lg font-semibold">Verified Documents</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4">
          {documents?.documents
            ?.filter((documentItem) => documentItem.status !== "PENDING")
            ?.map((documentItem, index) => (
              <DocumentCard
                documentItem={documentItem}
                key={index}
                ans={documentItem.textValue}
                variant="detailed"
                index={index}
                onPreview={(data) => handlePreview(data)}
              />
            ))}
        </div>
      </div>

      {isApprovedDocuments && (
        <SuccessPopup
          onSuccess={(e) => approvedDocuments("VERIFIED")}
          onCancel={closePopup}
          message="Are you sure you want to Verify registration Detail?"
        />
      )}
      {isRejectDocuments && (
        <RejectPopup
          rejectDisable={comment.length === 0}
          onReject={(e) => rejectDocuments("REJECTED")}
          onCancel={closePopup}
          comment={comment}
          setComment={setComment}
          message="Are you sure you want to Reject registration Detail?"
        />
      )}
    </>
  );
};

export default DocumentReview;

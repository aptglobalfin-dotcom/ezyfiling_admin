import React, { useEffect, useState } from "react";
import { Drawer, Button, message } from "antd";
import RejectPopup from "../utils/components/dialogs/Reject";
import SuccessPopup from "../utils/components/dialogs/Success";
import axiosInstance from "../../utils/axiosInstance";
import { ArrowLeftOutlined } from "@ant-design/icons";
import ApproveModal from "./ApproveModal";
import pdf from "../../assets/icons/pdf.svg";
import excelIcon from "../../assets/images/excel.png";
import wordIcon from "../../assets/images/wordImage.png";

const getFileIcon = (data) => {
  switch (data?.mimeType) {
    case "application/pdf":
      return pdf;
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      return excelIcon;
    case "application/msword":
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return wordIcon;
    default:
      return data?.fileUrl;
  }
};

const ProfileDetails = ({
  id,
  setShowProfileDetailsModal,
  showProfileDetailsModal,
  setIsActionTiggered,
}) => {
  const [profileRecord, setProfileCard] = useState();
  const [isModalSuccess, setModalSuccess] = useState(false);
  const [isModalReject, setModalReject] = useState(false);
  const [comment, setComment] = useState("");
  const [error, setError] = useState(false);
  const [isZoomImage, setIsZoomImage] = useState(null);
  const [zoomImage, setZoomImage] = useState(null);

  const [visibleSuccesModalOnRequests, setVisibleSuccesModalOnRequests] =
    useState(false);
  const [visibleRejectModalOnRequests, setVisibleRejectModalOnRequests] =
    useState(false);

  const getProfileDetails = async () => {
    if (id)
      try {
        const response = await axiosInstance.get(
          `/api/v1/partner-onboarding/${id}`
        );
        if (response?.data?.success) {
          setProfileCard(response?.data?.data);
        }
      } catch (error) {
        console.error("Error fetching services:", error);
        message.error(
          error?.response?.data?.message ||
            `Failed to load partner details data !`
        );
      }
  };

  useEffect(() => {
    getProfileDetails();
  }, []);


  useEffect(() => {
    if (comment) setError("");
  }, [comment]);


  /**
   * method to handle approve the records.
   */
  const onSuccessModal = async (e) => {
    try {
      setModalSuccess(false);
      const response = await axiosInstance.patch(
        `/api/v1/partner-onboarding/${profileRecord?._id}/status`,
        {
          percentageShare: +e?.percentage_share,
          reportingManagerId: e?.reportingManagerId,
          status: "verified",
          comments: "",
        }
      );
      if (response?.data?.success) {
        getProfileDetails();
        setIsActionTiggered(true);
        setVisibleSuccesModalOnRequests(true);
      }
    } catch (error) {
      setVisibleRejectModalOnRequests(true);
    }
  };

  const onCancelSuccessModal = () => {
    setModalSuccess(false);
  };

  /**
   * method to handle reject records
   */
  const onRejectRequest = async () => {
    if (!comment) {
      setError("Please write reason...");
    } else {
      try {
        setModalReject(false);
        const response = await axiosInstance.patch(
          `/api/v1/partner-onboarding/${profileRecord?._id}/status`,
          {
            status: "rejected",
            comments: comment,
          }
        );
        if (response?.data?.success) {
          getProfileDetails();
          setComment("");
          setIsActionTiggered(true);
          setVisibleSuccesModalOnRequests(true);
        }
      } catch (error) {
        setVisibleRejectModalOnRequests(true);
      }
    }
  };

  const onCancelRejectModal = () => {
    setModalReject(false);
  };

  function getInitials(name) {
    if (!name || typeof name !== "string") return "";

    const words = name.trim().split(/\s+/);
    const wordCount = words.length;

    if (wordCount === 1) {
      return words[0][0].toUpperCase();
    } else if (wordCount === 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    } else {
      return (words[0][0] + words[wordCount - 1][0]).toUpperCase();
    }
  }

  return (
    <Drawer
      title={
        <h3 className="text-[20px] flex items-center gap-4 font-medium leading-[30px]">
          <ArrowLeftOutlined
            onClick={() => setShowProfileDetailsModal(false)}
            className="cursor-pointer"
          />{" "}
          <div>Partner Detail</div>
        </h3>
      }
      placement="right"
      onClose={() => {
        setShowProfileDetailsModal(false);
      }}
      visible={showProfileDetailsModal}
      width="100%"
      height="100%"
      bodyStyle={{ padding: "20px", overflowY: "auto" }}
    >
      {profileRecord ? (
        <>
          <div
            style={{
              border: "1px solid #d9d9d9",
              padding: "20px",
              borderRadius: "8px",
            }}
          >
            <h3 className="text-[16px] font-semibold leading-[24px] mb-4">
              General Details
            </h3>

            {/* Circular Image */}
            <div className="h-40 w-40 rounded-full flex justify-center items-center text-[50px] font-semibold bg-red-50">
              {getInitials(profileRecord?.fullName?.toUpperCase()) || "NA"}
            </div>

            <div className="flex flex-wrap">
              {/* First row */}
              <div className="text-left w-full sm:w-1/2 md:w-1/2 lg:w-1/4 p-4">
                <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                  Name
                </p>
                {/* <p><strong>Dev Kumar</strong></p> */}
                <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                  {profileRecord?.fullName || "N/A"}
                </p>
              </div>
              <div className="text-left w-full sm:w-1/2 md:w-1/2 lg:w-1/4 p-4">
                <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                  Email
                </p>
                <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                  {profileRecord?.email || "N/A"}
                </p>
              </div>
              <div className="text-left w-full sm:w-1/2 md:w-1/2 lg:w-1/4 p-4">
                <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                  Contact Number
                </p>
                <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                  {profileRecord?.phoneNumber || "N/A"}
                </p>
              </div>

              {/* Second row */}
              <div className="text-left w-full sm:w-1/2 md:w-1/2 lg:w-1/4 p-4">
                <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                  Business Name
                </p>
                <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                  {profileRecord?.businessName || "N/A"}
                </p>
              </div>
              <div className="text-left w-full sm:w-1/2 md:w-1/2 lg:w-1/4 p-4">
                <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                  Country
                </p>
                <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                  {profileRecord?.country || "N/A"}
                </p>
              </div>
              {profileRecord?.state && (
                <div className="text-left w-full sm:w-1/2 md:w-1/2 lg:w-1/4 p-4">
                  <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                    State
                  </p>
                  <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                    {profileRecord?.state || "N/A"}
                  </p>
                </div>
              )}
              {profileRecord?.city && (
                <div className="text-left w-full sm:w-1/2 md:w-1/2 lg:w-1/4 p-4">
                  <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                    City
                  </p>
                  <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                    {profileRecord?.city || "N/A"}
                  </p>
                </div>
              )}
              {profileRecord?.pincode && (
                <div className="text-left w-full sm:w-1/2 md:w-1/2 lg:w-1/4 p-4">
                  <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                    Pincode
                  </p>
                  <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                    {profileRecord?.pincode || "N/A"}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-4">
            {/* Profile Details Box */}
            <div className="w-full sm:w-1/2 md:w-[calc(50%-1rem)] lg:w-[calc(50%-1rem)] p-4 bg-white border border-gray-200 rounded-lg">
              <h3 className="text-[16px] font-semibold leading-[24px] mb-4">
                Certification
              </h3>
              <div className="flex flex-col gap-4">
                {/* Profile Details Content */}
                <div className=" flex w-80 justify-between">
                  <p className="break-words font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                    {"ICAI Number" || "N/A"}
                  </p>
                  <p className="break-words text-[#0A0A0B] text-sm leading-[21px] font-normal">
                    {profileRecord?.certificate?.ICAIMembershipNumber || "N/A"}
                  </p>
                </div>

                <div className=" flex w-80 justify-between">
                  <p className="break-words font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                    {"ICSI Number" || "N/A"}
                  </p>
                  <p className="break-words text-[#0A0A0B] text-sm leading-[21px] font-normal">
                    {profileRecord?.certificate?.ICSIMembershipNumber || "N/A"}
                  </p>
                </div>

                <div className=" flex w-80 justify-between">
                  <p className="break-words font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                    {"Legal Certificate Number " || "N/A"}
                  </p>
                  <p className="break-words text-[#0A0A0B] text-sm leading-[21px] font-normal">
                    {profileRecord?.certificate
                      ?.legalPracticeCertificationNumber || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Experiences Box */}
            <div className="w-full sm:w-1/2 md:w-[calc(50%-1rem)] lg:w-[calc(50%-1rem)] p-4 bg-white border border-gray-200 rounded-lg">
              <h3 className="text-[16px] font-semibold leading-[24px] mb-4">
                Experience
              </h3>
              <div className="flex flex-col gap-4">
                {/* Profile Details Content */}
                <div className=" flex w-80 justify-between">
                  <p className="break-words font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                    {"Qualification" || "N/A"}
                  </p>
                  <p className="break-words text-[#0A0A0B] text-sm leading-[21px] font-normal">
                    {profileRecord?.experience?.qualification || "N/A"}
                  </p>
                </div>

                <div className=" flex w-80 justify-between">
                  <p className="break-words font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                    {"Experience(in years)" || "N/A"}
                  </p>
                  <p className="break-words text-[#0A0A0B] text-sm leading-[21px] font-normal">
                    {profileRecord?.experience?.yearOfExperience || "N/A"}
                  </p>
                </div>

                <div className=" flex w-80 justify-between">
                  <p className="break-words font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                    {"Previous Project/Client" || "N/A"}
                  </p>
                  <p className="break-words text-[#0A0A0B] text-sm leading-[21px] font-normal">
                    {profileRecord?.experience?.previousProjectsOrClients ||
                      "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full p-4 bg-white border border-gray-200 rounded-lg mt-4">
            <h4 className="text-[16px] font-semibold leading-[24px] mb-4">
              Document
            </h4>
            <div className="flex gap-3">
              {/* PDF File 1 */}
              {[
                profileRecord?.panCardAttachmentId,
                profileRecord?.aadharCardAttachmentId,
                profileRecord?.legal?.companyOrPersonalProfileAttachmentId?.[0],
              ]?.map((documentItem, index) => (
                <React.Fragment key={index}>
                  <div className="flex flex-col max-w-40 border rounded-md items-start cursor: pointer ">
                    <img
                      onClick={() => {
                        if (
                          documentItem.mimeType === "image/jpeg" ||
                          documentItem.mimeType === "image/png"
                        ) {
                          setZoomImage(documentItem?.fileUrl);
                          setIsZoomImage(true);
                        }

                        if (documentItem.mimeType === "application/pdf") {
                          const link = window.document.createElement("a");
                          link.target = "_blank";
                          link.href = documentItem?.fileUrl;
                          link.download = `attachment-${documentItem?.fileUrl}`;
                          link.click();
                        }
                      }}
                      src={getFileIcon(documentItem)}
                      alt="Description"
                      className={`object-cover cursor-pointer ${
                        documentItem?.mimeType === "application/pdf"
                          ? "h-full"
                          : "h-full w-full"
                      } rounded-lg object-center`}
                    />
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="w-full p-4 bg-white border border-gray-200 rounded-lg mt-4">
            <h4 className="text-[16px] font-semibold leading-[24px] mb-4">
              Payment
            </h4>
            <div className="flex flex-wrap gap-4 pt-4">
              {/* Profile Details Box */}
              <div className="w-full sm:w-1/2 md:w-[calc(50%-1rem)] lg:w-[calc(50%-1rem)] p-4 bg-white border border-gray-200 rounded-lg">
                <h4 className="text-md font-semibold mb-4">Price </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Profile Details Content */}
                  {/* <div className="text-left mb-3">
                    <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                      Price Per Hr
                    </p>
                    <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal">
                      {profileRecord?.hourlyRate || "N/A"}
                    </p>
                  </div> */}
                  {/* {profileRecord?.hourlyRateInCase && (
                    <div className="text-left mb-3">
                      <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                        Price Per Case (in %)
                      </p>
                      <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal">
                        {profileRecord?.hourlyRateInCase || "N/A"}
                      </p>
                    </div>
                  )} */}
                  <div className="text-left mb-3">
                    <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                      Percentage Share
                    </p>
                    <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal">
                      {profileRecord?.percentageShare || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full sm:w-1/2 md:w-[calc(50%-1rem)] lg:w-[calc(50%-1rem)] p-4 bg-white border border-gray-200 rounded-lg">
                <h4 className="text-md font-semibold mb-4">Bank Detail</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Profile Details Content */}
                  <div className="text-left mb-3">
                    <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                      Bank Name
                    </p>
                    <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                      {profileRecord?.paymentDetails?.bankName || "N/A"}
                    </p>
                  </div>
                  <div className="text-left mb-3">
                    <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                      Account Holder Name
                    </p>
                    <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                      {profileRecord?.paymentDetails?.accountHolderName ||
                        "N/A"}
                    </p>
                  </div>
                  <div className="text-left mb-3">
                    <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                      Account Number
                    </p>
                    <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                      {profileRecord?.paymentDetails?.accountNumber || "N/A"}
                    </p>
                  </div>
                  <div className="text-left mb-3">
                    <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                      IFSC Code
                    </p>
                    <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                      {profileRecord?.paymentDetails?.ifscCode || "N/A"}
                    </p>
                  </div>
                  <div className="text-left mb-3">
                    <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                      Account Type
                    </p>
                    <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                      {profileRecord?.paymentDetails?.accountType || "N/A"}
                    </p>
                  </div>
                  <div className="text-left mb-3">
                    <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                      UPI
                    </p>
                    <p className="text-[#0A0A0B] text-sm leading-[21px] font-normal break-words">
                      {profileRecord?.paymentDetails?.upiId || "N/A"}
                    </p>
                  </div>
                  <div className="text-left mb-3">
                    <p className="font-poppins text-sm text-[#898384] leading-[21px] font-normal">
                      Cancelled Cheque
                    </p>
                    <div className="flex gap-3">
                      {/* PDF File 1 */}
                      {[
                        profileRecord?.paymentDetails?.cancelChequeAttachmentId,
                      ]?.map((documentItem, index) => (
                        <React.Fragment key={index}>
                          <div className="flex flex-col max-w-40 border rounded-md items-start cursor: pointer ">
                            <img
                              onClick={() => {
                                if (
                                  documentItem.mimeType === "image/jpeg" ||
                                  documentItem.mimeType === "image/png"
                                ) {
                                  setZoomImage(documentItem.fileUrl);
                                  setIsZoomImage(true);
                                }

                                if (
                                  documentItem.mimeType === "application/pdf"
                                ) {
                                  const link =
                                    window.document.createElement("a");
                                  link.target = "_blank";
                                  link.href = documentItem?.fileUrl;
                                  link.download = `attachment-${documentItem?.fileUrl}`;
                                  link.click();
                                }
                              }}
                              src={getFileIcon(documentItem)}
                              alt="Description"
                              className={`object-cover cursor-pointer ${
                                documentItem?.mimeType === "application/pdf"
                                  ? "h-full"
                                  : "h-full w-full"
                              } rounded-lg object-center`}
                            />
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <hr class="border-t border-gray-300 mt-4"></hr>
          <div className="flex justify-end mt-4 space-x-4">
            {/* Reject Button */}
            {profileRecord?.status === "unverified" && (
              <Button
                style={{
                  borderColor: "#3E3EF7",
                  color: "#3E3EF7",
                  backgroundColor: "white",
                }}
                className="border w-36 h-10"
                onClick={() => {
                  setModalReject(true);
                }}
              >
                Reject
              </Button>
            )}

            {/* Approve Button */}
            {profileRecord?.status === "unverified" && (
              <Button
                style={{
                  borderColor: "#3E3EF7",
                  color: "white",
                  backgroundColor: "#3E3EF7",
                }}
                className="border w-36 h-10"
                onClick={() => {
                  setModalSuccess(true);
                }}
              >
                Approve
              </Button>
            )}
          </div>
        </>
      ) : (
        <p>No profile details available.</p>
      )}
      {isModalSuccess && (
        <>
          <ApproveModal
            onSuccess={onSuccessModal}
            onCancel={onCancelSuccessModal}
            message={`Are you sure you want to Verify registration Detail ${profileRecord?.fullName} ?`}
          />
        </>
      )}

      {isModalReject && (
        <RejectPopup
          onReject={onRejectRequest}
          onCancel={onCancelRejectModal}
          comment={comment}
          setComment={setComment}
          message={`Are you sure you want to Reject registration Detail ${profileRecord?.fullName} ?`}
          error={error}
        />
      )}

      {visibleSuccesModalOnRequests && (
        <SuccessPopup
          onSuccess={() => {}}
          onCancel={() => {
            setVisibleSuccesModalOnRequests(false);
          }}
          isShowActionButtons={false}
          message="Process completed successfully !"
        />
      )}

      {visibleRejectModalOnRequests && (
        <RejectPopup
          onSuccess={() => {}}
          onCancel={() => {
            setVisibleRejectModalOnRequests(false);
          }}
          isShowActionButtons={false}
          message="Opps , Something went wrong. Please try later !"
          isShowComment={false}
        />
      )}
      {isZoomImage && (
        <div
          onClick={() => {
            setIsZoomImage(false);
            setZoomImage(null);
          }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
        >
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <img src={zoomImage} alt="Sample" className="rounded-lg max-h-[90vh]" />
          </div>
        </div>
      )}
    </Drawer>
  );
};

export default ProfileDetails;

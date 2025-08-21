import { useState, useEffect, useRef } from "react";
import SuccessPopup from "../../utils/components/dialogs/Success";
import RejectPopup from "../../utils/components/dialogs/Reject";
import { useLocation, useParams } from "react-router-dom";
import { message } from "antd";
import axiosInstance from "../../../utils/axiosInstance";
import { formatString } from "../../../utils/formatString";
import ChatCard from "../CustomComponents/ChatData";
import ChatInput from "../CustomComponents/ChatInput";
import { useDispatch, useSelector } from "react-redux";
import { uploadFiles } from "../../../redux/UploadFileSlice/UploadFileSlice";
import { calculateDaysDifference } from "../../utils/commons";
import { hasPermission } from "../../../utils/hasPermission";
import BreadCrumb from "../../BreadCrumb/BreadCrumb";
import { io } from "socket.io-client";

const base_url = process.env.REACT_APP_SOCKET_URL;

export default function Summary() {
  const { user } = useSelector((state) => state.auth);
  const [markSuccess, setMarkSuccess] = useState(false);
  const [denyReject, setDenyReject] = useState(false);
  const [ticketDetails, setTicketDetails] = useState(null);
  const [chatLogs, setChatLogs] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isSendChatButtonDisabled, setSendChatButtonDisabled] = useState(false);
  const [comment, setComment] = useState("");
  const [error, setError] = useState(false);
  const socketRef = useRef(null);
  const senderId = useSelector((state) => state?.auth?.user?.id);

  const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const maxSize = 2 * 1024 * 1024; // 2MB
  const location = useLocation();
  const userData = location.state?.userData;
  const dispatch = useDispatch();
  const { serviceId } = useParams();
  const chatContainerRef = useRef(null);
  // Initialize WebSocket connection

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
          top: chatContainerRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    });
  };


  useEffect(() => {
    if (!serviceId) return;
    // Initialize socket if it doesn't exist
    if (!socketRef.current) {
      socketRef.current = io(base_url, {
        withCredentials: true,
        transports: ["websocket"],
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 10000,
        query: {
          ticketId: serviceId,
        },
      });



      // Handle successful connection
      socketRef.current.on("connect", () => {
        socketRef.current.emit(`ticket-${serviceId}`);
      });

      // Handle connection error
      socketRef.current.on("connect_error", (error) => {
        console.error("Socket connection error:", error);
      });
    } else {
      socketRef.current.emit("joinTicketRoom", { ticketId: serviceId });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.emit("leaveTicketRoom", {
          ticketId: serviceId,
        });
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [serviceId]);

  const handleNewMessage = (newMessage) => {
    setChatLogs((prev) => [...prev, newMessage.res.data?.[0]]);
    scrollToBottom();
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatLogs]);

  useEffect(() => {
    if (socketRef.current) {
      socketRef.current.on("newMessage", handleNewMessage);

      // Cleanup to prevent memory leaks
      return () => {
        if (socketRef.current) {
          socketRef.current.off("newMessage", handleNewMessage);
        }
      };
    }
  }, [socketRef.current]);

  // Fetch initial chat logs and ticket details
  useEffect(() => {
    if (serviceId) {
      getTicketIdDetails();
      getTicketChatLogs(serviceId);
    }
  }, [serviceId]);

  const getTicketChatLogs = async (ticketId) => {
    try {
      const response = await axiosInstance.get(
        `/api/v1/tickets/${ticketId}/chats`
      );
      if (response?.data?.success) {
        setChatLogs(response?.data?.data);
      }
    } catch (error) {
      message.error(
        error.response?.data?.message || "Failed to fetch ticket chat logs!"
      );
    }
  };

  const getTicketIdDetails = async () => {
    try {
      const response = await axiosInstance.get(`/api/v1/tickets/${serviceId}`);
      if (response?.data?.success) {
        setTicketDetails(response?.data?.data);
      }
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Failed to load ticket details!"
      );
    }
  };

  const handleInputChange = (event) => {
    setChatInput(event.target.value);
  };

  const uploadFile = async (event) => {
    try {
      const files = Array.from(event.target.files);
      const filesWithMetadata = files?.map((file) => ({
        file,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
      }));

      const uploadedFileResponse = await dispatch(
        uploadFiles({ files })
      ).unwrap();

      if (uploadedFileResponse) {
        const newFiles = uploadedFileResponse?.map((uploadedFile, index) => ({
          ...filesWithMetadata[index],
          uploadedData: uploadedFile,
        }));
        setSelectedFiles((prev) => [...prev, ...newFiles]);
      }
    } catch (error) {
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to upload files"
      );
    }
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    const validFiles = files?.filter((file) => {
      if (!allowedTypes.includes(file.type)) {
        message.error(`${file.name} is not a supported file type.`);
        return false;
      }
      if (file.size > maxSize) {
        message.error(`${file.name} exceeds the 2MB size limit.`);
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      uploadFile({ target: { files: validFiles } });
    }
    event.target.value = "";
  };

  const handleRemoveFile = (fileItem) => {
    setSelectedFiles((prev) =>
      prev.filter(
        (file) => file?.uploadedData?.id !== fileItem?.uploadedData?.id
      )
    );
  };

  const sendChatData = async () => {
    if (!chatInput && selectedFiles.length === 0) {
      message.warning("Please enter a message or attach a file");
      return;
    }

    if (isSendChatButtonDisabled) return;
    try {
      setSendChatButtonDisabled(true);
      const fileIds = selectedFiles?.map((file) => file?.uploadedData?.id);
        socketRef.current.emit("sendMessage", {
        ticketId: serviceId,
        message: chatInput || (fileIds && "uploaded"),
        senderType: "OrganizationUser",
        attachmentIds: fileIds,
        senderId: senderId,
      });

      setChatInput("");
      setSelectedFiles([]);
    } catch (error) {
      console.log(error)
      message.error(
        error?.response?.data?.message || "Failed to send message!"
      );
    } finally {
      setSendChatButtonDisabled(false);
    }
  };

  const handleMarkApprove = () => setMarkSuccess(true);
  const handleDenyReject = () => setDenyReject(true);
  const handleClosePopup = () => {
    setMarkSuccess(false);
    setDenyReject(false);
  };

  const onSuccessModal = async () => {
    try {
      const response = await axiosInstance.patch(
        `/api/v1/tickets/${ticketDetails?._id}/status`,
        {
          status: "RESOLVED",
          remarks: "",
        }
      );
      if (response?.data?.success) {
        message.success("Resolved Successfully!");
        setMarkSuccess(false);
        getTicketIdDetails();
      }
    } catch (error) {
      message.error(
        error?.response?.data?.message ||
          "Failed to approve ticket. Please try later!"
      );
    }
  };

  const onRejectModal = async () => {
    if (!comment) {
      setError("Please provide a reason...");
      return;
    }

    try {
      const response = await axiosInstance.patch(
        `/api/v1/tickets/${ticketDetails?._id}/status`,
        {
          status: "CLOSED",
          remarks: comment,
        }
      );
      if (response?.data?.success) {
        message.success("Closed Successfully!");
        getTicketIdDetails();
        setDenyReject(false);
        setComment("");
      }
    } catch (error) {
      message.error(
        error?.response?.data?.message ||
          "Failed to close ticket. Please try later!"
      );
    }
  };

  const handleFilePreview = (url) => {
    window.open(url, "_blank");
  };

  const formatDates = (dateValue) => {
    if (!dateValue) return "N/A";
    const date = new Date(dateValue);
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    };
    return date.toLocaleString("en-US", options);
  };

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="border rounded-lg p-3 mb-3 w-full border-[#f2f2f2]">
        <BreadCrumb />
      </div>

      {/* Header Section */}
      <div className="flex border-[#f2f2f2] border justify-between items-center bg-white p-6 rounded-lg mb-6">
        {/* Left Section */}
        <div>
          <div className="flex items-center">
            <h1 className="text-2xl font-semibold text-gray-800">
              {ticketDetails?.ticketNo || "Loading..."}
            </h1>
            <span className="text-base text-gray-500 bg-gray-200 rounded-full px-3 py-1 mx-9">
              {ticketDetails?.createdAt
                ? calculateDaysDifference(ticketDetails.createdAt)
                : "N/A"}
            </span>
          </div>
          <div className="flex items-center mt-5">
            <div className="text-base text-gray-500">
              Query Type:{" "}
              <span className="font-medium text-gray-800">
                {ticketDetails?.service?.name
                  ? formatString(ticketDetails.service.name)
                  : "N/A"}
              </span>{" "}
              | Raised Date & Time:{" "}
              <span className="font-medium text-gray-800">
                {formatDates(ticketDetails?.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center space-x-4">
          {ticketDetails?.status === "OPEN" && (
            <>
              <button
                className="px-4 py-2 bg-transparent text-blue-500 border border-blue-500 rounded-lg hover:bg-blue-100"
                onClick={handleDenyReject}
              >
                Deny
              </button>
              <button
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                onClick={handleMarkApprove}
              >
                Mark As Resolved
              </button>
            </>
          )}

          {ticketDetails?.status === "CLOSED" && (
            <p className="text-gray-500 font-semibold">Ticket Closed</p>
          )}

          {ticketDetails?.status === "RESOLVED" && (
            <p className="text-green-500 font-semibold">Ticket Resolved</p>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="bg-white p-6 rounded-lg border-[#f2f2f2] border">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Summary</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
          <div>
            <h3 className="text-base text-gray-500">Customer Name</h3>
            <p className="text-lg text-gray-800 font-medium">
              {ticketDetails?.createdBy?.fullName || "N/A"}
            </p>
          </div>
          <div>
            <h3 className="text-base text-gray-500">Customer ID</h3>
            <p className="text-lg text-gray-800 font-medium">
              {ticketDetails?.createdBy?._id || "N/A"}
            </p>
          </div>
          {hasPermission(user.permissions, "call") && (
            <div>
              <h3 className="text-base text-gray-500">Mobile Number</h3>
              <p className="text-lg text-gray-800 font-medium">
                {userData?.mobileNumber || "N/A"}
              </p>
            </div>
          )}
          <div className="mb-6">
            <h3 className="text-base text-gray-500">Ticket Assigned to</h3>
            <p className="text-lg text-gray-800 font-medium">
              {ticketDetails?.assignedTo?.name || "N/A"}
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-base text-gray-500">Description</h3>
            <p className="text-lg text-gray-800 leading-relaxed">
              {ticketDetails?.description || "No description provided"}
            </p>
          </div>
        </div>

        <div
          ref={chatContainerRef}
          className="md:h-[600px] h-[500px] overflow-y-auto w-full lg:p-9 p-2 bg-[#f8f9fa] rounded-3xl flex-col justify-start items-start lg:gap-10 gap-6 inline-flex"
        >
          {chatLogs?.map((chat, index) => (
            <ChatCard
              key={index}
              chatData={chat}
              formatDates={formatDates}
              currentUserId={user._id}
            />
          ))}

          {hasPermission(user.permissions, "CHAT") && (
            <>
              <ChatInput
                className="mt-auto"
                onChange={handleInputChange}
                handleFileInputChange={handleFileChange}
                allowedTypes={allowedTypes}
                onSend={sendChatData}
                inputValue={chatInput}
                isActionDisabled={isSendChatButtonDisabled}
              />

              {selectedFiles.length > 0 && (
                <div className="w-full mt-4">
                  <p className="text-sm text-[#64748B] mb-2">Selected Files:</p>
                  <div className="grid grid-cols-3 gap-4">
                    {selectedFiles?.map((fileItem, index) => (
                      <div
                        key={index}
                        className="flex flex-col items-center border p-2 rounded-lg bg-white"
                      >
                        {fileItem.fileType.startsWith("image/") ? (
                          <img
                            src={URL.createObjectURL(fileItem.file)}
                            alt="Preview"
                            className="w-16 h-16 object-cover rounded-lg border cursor-pointer"
                            onClick={() =>
                              handleFilePreview(
                                URL.createObjectURL(fileItem.file)
                              )
                            }
                          />
                        ) : (
                          <div
                            className="w-16 h-16 flex justify-center items-center border rounded-lg bg-gray-200 text-sm font-semibold text-gray-600 cursor-pointer"
                            onClick={() =>
                              handleFilePreview(
                                URL.createObjectURL(fileItem.file)
                              )
                            }
                          >
                            {fileItem.fileType === "application/pdf"
                              ? "PDF"
                              : fileItem.fileType.includes("word")
                              ? "DOC"
                              : fileItem.fileType.includes("excel")
                              ? "XLS"
                              : "FILE"}
                          </div>
                        )}

                        <div className="text-sm text-center mt-2 max-w-full overflow-hidden">
                          <p className="font-semibold truncate">
                            {fileItem.fileName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(fileItem.fileSize / 1024).toFixed(1)} KB
                          </p>
                        </div>
                        <button
                          onClick={() => handleRemoveFile(fileItem)}
                          className="text-red-500 text-xs font-bold mt-2"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      {markSuccess && (
        <SuccessPopup
          onCancel={handleClosePopup}
          message={`Are you sure you want to resolve Ticket ${ticketDetails?.ticketNo}?`}
          onSuccess={onSuccessModal}
        />
      )}

      {denyReject && (
        <RejectPopup
          onCancel={handleClosePopup}
          message={`Are you sure you want to deny Ticket ${ticketDetails?.ticketNo}?`}
          onReject={onRejectModal}
          comment={comment}
          setComment={setComment}
          error={error}
        />
      )}
    </div>
  );
}

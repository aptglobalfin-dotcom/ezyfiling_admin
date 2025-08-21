import React, { useEffect, useRef, useState } from "react";
import { Button, Input, message } from "antd";
import {
  PaperClipOutlined,
  ArrowUpOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { getLeadChat } from "../../../redux/LeadsSlice/LeadsSlice";
import pdfIcon from "../../../assets/icons/pdf.svg";
import { hasPermission } from "../../../utils/hasPermission";
import dayjs from "dayjs";
import io from "socket.io-client";
import { uploadFiles } from "../../../redux/UploadFileSlice/UploadFileSlice";

const { TextArea } = Input;

const base_url = process.env.REACT_APP_SOCKET_URL;

const PreviewImage = ({ imageUrl, onClose }) => {
  return (
    <div className="fixed top-0 left-0 z-[9999999] w-screen h-screen flex justify-center items-center">
      <div
        onClick={onClose}
        className="fixed bg-black/30 inset-0"
        aria-label="Close modal"
      ></div>
      <img
        src={imageUrl}
        alt="Preview"
        className="fixed max-w-[90vw] translate-x-[-50%] translate-y-[-50%] top-[50%] left-[50%]  object-contain"
      />
    </div>
  );
};

export default function FeedbackAndNotes({ leadData }) {
  const [comment, setComment] = useState("");
  const { user } = useSelector((state) => state.auth);
  const [zoomImage, setZoomImage] = useState(null);
  const [isZoomImage, setIsZoomImage] = useState(false);
  const [localMessages, setLocalMessages] = useState([]);
  const dispatch = useDispatch();
  const messages = useSelector((state) => state.lead.getChat?.data);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const maxSize = 2 * 1024 * 1024; // 2MB
  const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (messages) {
      setLocalMessages(messages);
    }
  }, [leadData?._id, messages]);

  useEffect(() => {
    dispatch(getLeadChat(leadData?._id));
  }, [leadData?._id]);

  useEffect(() => {
    if (!leadData?._id) return;

    // Initialize socket if it doesn't exist
    if (!socketRef.current) {
      socketRef.current = io(base_url, {
        withCredentials: true,
        transports: ["websocket"],
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 10000,
        query: {
          leadId: leadData?._id,
        },
      });

      // Handle successful connection
      socketRef.current.on("connect", () => {
        socketRef.current.emit(leadData?._id);
      });

      // Handle connection error
      socketRef.current.on("connect_error", (error) => {
        console.error("Socket connection error:", error);
      });
    } else {
      socketRef.current.emit("joinTicketRoom", { ticketId: leadData?._id });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.emit("leaveTicketRoom", {
          ticketId: leadData?._id,
        });
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [leadData?._id]);

  useEffect(() => {
    if (socketRef.current) {
      socketRef.current.on("getLeadMessage", handleNewMessage);

      return () => {
        if (socketRef.current) {
          socketRef.current.off("getLeadMessage", handleNewMessage);
        }
      };
    }
  }, [socketRef.current]);

  const handleChatSend = () => {
    if (!comment.trim() && selectedFiles.length === 0) return;
    const fileIds = selectedFiles.map((file) => file?.uploadedData?.id);

    socketRef.current.emit("sendLeadMessage", {
      message: comment,
      senderType: "OrganizationUser",
      attachmentIds: fileIds,
      senderId: user?.id,
      leadId: leadData?._id,
    });

    setComment("");
    setSelectedFiles([]);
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

  const handleNewMessage = (newMessage) => {
    setLocalMessages((prev) => [...prev, newMessage.res.data?.[0]]);
    setTimeout(() => {
      scrollToBottom();
    }, 100);
  };

  const handleCommentChange = (e) => {
    setComment(e.target.value);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleChatSend();
    }
  };

  const handleRemoveFile = (fileItem) => {
    setSelectedFiles((prev) =>
      prev.filter(
        (file) => file?.uploadedData?.id !== fileItem?.uploadedData?.id
      )
    );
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
      console.error("Error uploading files:", error);
    }
  };

  return (
    <>
      {isZoomImage && (
        <PreviewImage
          imageUrl={zoomImage}
          onClose={() => setIsZoomImage(false)}
        />
      )}
      <div className="w-full">
        <div className="h-[90%] flex flex-col justify-between ">
          <div
            className={`${
              localMessages?.length && "bg-gray-100 mb-5 shadow-sm"
            } flex mt-4 flex-col rounded-xl p-4 max-h-80 overflow-y-auto w-full`}
          >
            {localMessages?.map((message, index) => (
              <div
                key={index}
                className={`max-w-[70%]  pb-5 relative p-3  min-w-[80px] my-2 rounded-lg text-white text-sm ${
                  message.senderType === "OrganizationUser"
                    ? "bg-blue-600 self-end rounded-tr-none"
                    : "bg-blue-400 self-start rounded-tl-none"
                }`}
              >
                {message?.attachments?.length > 0 && (
                  <div className="flex gap-2 p-2 bg-white rounded-md flex-wrap mb-2">
                    {message?.attachments?.map((data) => (
                      <img
                        key={data.fileUrl}
                        onClick={() => {
                          if (
                            data.mimeType === "image/jpeg" ||
                            data.mimeType === "image/png"
                          ) {
                            setZoomImage(data.fileUrl);
                            setIsZoomImage(true);
                          }

                          if (data.mimeType === "application/pdf") {
                            const link = window.document.createElement("a");
                            link.target = "_blank";
                            link.href = data?.fileUrl;
                            link.download = `attachment-${data?.fileUrl}`;
                            link.click();
                          }
                        }}
                        className="border cursor-pointer h-16 w-16 rounded-md object-cover object-center"
                        src={
                          data.mimeType === "image/jpeg" ||
                          data.mimeType === "image/png"
                            ? data.fileUrl
                            : pdfIcon
                        }
                        alt=""
                      />
                    ))}
                  </div>
                )}
                {message.message}
                <div
                  className={`w-full flex text-[10px] absolute  bottom-0 ${
                    message.senderType === "OrganizationUser"
                      ? "justify-end pr-4"
                      : "justify-start"
                  }`}
                >
                  {dayjs(message?.createdAt).format("hh:mm a")}
                </div>
              </div>
            ))}

            {/* Reference div to scroll to */}
            <div ref={messagesEndRef} />
          </div>
        </div>
        <div className="self-end items-end w-full rounded-lg bottom-0">
          {/* Add Comment, Upload, and Up Arrow Icon in One Row */}
          {hasPermission(user.permissions, "CHAT") && (
            <div className="flex justify-between items-center gap-4">
              {/* Comment Input Area */}
              <Input
                value={comment}
                placeholder="Add a comment..."
                className="w-full border-0 ring-0 before:ring-0 after:ring-0 border-none before:outline-none after:outline-none outline-none self-e text-[#151314] leading-[21px] ml-2 font-normal text-sm"
                onChange={handleCommentChange}
                onKeyPress={handleKeyPress}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleChatSend(e);
                  }
                }}
              />

              <label
                htmlFor="newLeadChatInput"
                onClick={uploadFile}
                className="flex justify-center items-center min-w-8 h-8 border border-gray-300 rounded-md cursor-pointer"
              >
                <PaperClipOutlined
                  className="text-gray-600"
                  style={{ fontSize: "20px" }}
                />
              </label>
              <input
                id="newLeadChatInput"
                type="file"
                accept={allowedTypes.join(",")}
                multiple
                className="hidden" // Hide the file input
                onChange={handleFileChange} // Handle file input change
              />

              {/* Up Arrow Icon (Button) */}
              <Button
                type="primary"
                icon={<ArrowUpOutlined style={{ color: "#1E40AF" }} />}
                size="large"
                className="min-w-10 h-10 flex rounded-full bg-[#D2D2F7] cursor-pointer"
                style={{ borderRadius: "50%" }}
                onClick={handleChatSend}
                disabled={!comment.trim() && selectedFiles.length === 0}
              />
            </div>
          )}
          <div className="mt-1 flex flex-col gap-2 w-full items-center">
            {selectedFiles?.map((fileItem, index) => (
              <div
                key={index}
                className="flex gap-2 items-center border p-2 w-full justify-between rounded-lg bg-white"
              >
                <div className="text-sm text-center mt-2 max-w-full overflow-hidden">
                  <p className="font-semibold truncate">{fileItem.fileName}</p>
                  <p className="text-xs text-gray-500">
                    {(fileItem.fileSize / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  onClick={() => handleRemoveFile(fileItem)}
                  className="text-black text-xl"
                >
                  <CloseCircleOutlined />
                </button>
              </div>
            ))}
          </div>
          <div className="w-full border-t border-gray-300 my-4"></div>
        </div>
      </div>
    </>
  );
}

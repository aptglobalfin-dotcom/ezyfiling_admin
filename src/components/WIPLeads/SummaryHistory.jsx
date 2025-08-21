import React, { useEffect, useRef, useState } from "react";
import { Button, Drawer, Input, message, Typography } from "antd";
import {
  ArrowUpOutlined,
  PaperClipOutlined,
  UserOutlined,
  DownOutlined,
  UpOutlined,
  InfoCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import {
  getConsultantList,
  getLeadById,
  getLeadChat,
  getLeadTimelineById,
  updateConsultant,
} from "../../redux/LeadsSlice/LeadsSlice";
import Timeline from "../Timeline/Timeline";
import { useParams } from "react-router-dom";
import { hasPermission } from "../../utils/hasPermission";
import excelIcon from "../../assets/images/excel.png";
import pdf from "../../assets/icons/pdf.svg";
import dayjs from "dayjs";
import wordIcon from "../../assets/images/wordImage.png";
import io from "socket.io-client";
import { uploadFiles } from "../../redux/UploadFileSlice/UploadFileSlice";
import { formatIndianCurrencyZero } from "../../utils/FixToTwoDecimal";
import AssignConsultantModal from "./Components/AssignConsultantModal";

const { Text } = Typography;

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

const SummaryHistory = ({ overviewDetails, timelineData }) => {
  const { user } = useSelector((state) => state.auth);
  const [isActive, setIsActive] = useState(true);
  const [isActiveDeductionPanel, setActiveDeductionPanel] = useState(true);
  const [visibleConsoltantModal, setVisibleConsoltantModal] = useState(false);

  const [modalPosition, setModalPosition] = useState({ top: 0, left: 0 });
  const [comment, setComment] = useState("");
  const [consultantSearch, setConsultantSearch] = useState("");

  const [localMessages, setLocalMessages] = useState([]);
  const [zoomImage, setZoomImage] = useState(null);
  const [isZoomImage, setIsZoomImage] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const messagesEndRef = useRef(null);
  const messages = useSelector((state) => state.lead.getChat?.data);
  const socketRef = useRef(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  const dispatch = useDispatch();
  const consultantSelector = useSelector(
    (state) => state.lead?.consultants?.data?.users
  );
  const senderId = useSelector((state) => state?.auth?.user?.id);
  const { serviceId } = useParams();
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

  useEffect(() => {
    setLocalMessages(messages);
  }, [messages]);

  const handleNewMessage = (newMessage) => {
    setLocalMessages((prev) => [...(prev || []), newMessage.res.data?.[0]]);
    setTimeout(() => {
      scrollToBottom();
    }, 100);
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
          leadId: serviceId,
        },
      });

      // Handle successful connection
      socketRef.current.on("connect", () => {
        socketRef.current.emit(serviceId);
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
          leadId: serviceId,
        });
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [serviceId]);

  useEffect(() => {
    if (socketRef.current) {
      socketRef.current.on("getLeadMessage", handleNewMessage);

      // Cleanup to prevent memory leaks
      return () => {
        if (socketRef.current) {
          socketRef.current.off("getLeadMessage", handleNewMessage);
        }
      };
    }
  }, [socketRef.current]);

  useEffect(() => {
    const filters = { searchText: consultantSearch, limit: 1000, page: 1 };
    dispatch(getConsultantList(filters));
  }, [consultantSearch, dispatch]);

  useEffect(() => {
    dispatch(getLeadChat(serviceId));
  }, [dispatch, serviceId]);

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
      console.error(error);
    }
  };



  const handleAssignConsoltant = (consultantId, percentageShare) => {
    dispatch(
      updateConsultant({
        leadId: serviceId,
        consultantId: consultantId,
        percentageShare: percentageShare,
      })
    ).then(() => {
      dispatch(getLeadById(serviceId));
      dispatch(getLeadTimelineById(serviceId));
    });
  };

  const handleIconClick = () => {
    setIsActive(!isActive);
  };

  const handleDeductionIconClick = () => {
    setActiveDeductionPanel(!isActiveDeductionPanel);
  };

  const handleChatSend = () => {
    const fileIds = selectedFiles.map((file) => file?.uploadedData?.id);
    socketRef.current.emit("sendLeadMessage", {
      leadId: serviceId,
      message: comment,
      senderType: "OrganizationUser",
      attachmentIds: fileIds,
      senderId: senderId,
    });

    setComment("");
    setSelectedFiles([]);
  };

  const handleDownload = (data) => {
    if (data?.mimeType.includes("image")) {
      setZoomImage(data?.fileUrl);
      setIsZoomImage(true);
    } else {
      const link = window.document.createElement("a");
      link.target = "_blank";
      link.href = data?.fileUrl;

      link.download = `attachment-${data?.documentType}`;
      link.click();
    }
  };

  const handleConsultantAssign = (event) => {
    const rect = event.target.getBoundingClientRect();
    setModalPosition({
      top: rect.bottom + window.scrollY,
      left: rect.left + window.scrollX,
    });
    setVisibleConsoltantModal(true);
  };

  const handleCommentChange = (e) => {
    setComment(e.target.value);
  };

  const handleRemoveFile = (fileItem) => {
    setSelectedFiles((prev) =>
      prev.filter(
        (file) => file?.uploadedData?.id !== fileItem?.uploadedData?.id
      )
    );
  };

  return (
    <>
      {isZoomImage && (
        <PreviewImage
          imageUrl={zoomImage}
          onClose={() => setIsZoomImage(false)}
        />
      )}
      <div className="flex gap-4 h-full">
        <div className="w-1/2 flex flex-col justify-between ">
          <h4 className="text-lg font-medium leading-[24px]">Timeline</h4>
          <div className="h-[90%] flex flex-col justify-between mt-4">
            <Timeline data={timelineData} />
          </div>
          <h4 className="text-lg font-medium leading-[24px] mt-auto pb-2">
            Chat
          </h4>
          <div className="border px-4 rounded-2xl flex flex-col w-full justify-between h-full">
            <div
              className={`${
                localMessages?.length && "bg-gray-100 mb-5 shadow-sm"
              } flex mt-4 flex-col rounded-xl  p-4 max-h-80 overflow-y-auto w-full`}
            >
              {localMessages?.map((message, index) => (
                <div
                  key={index}
                  className={`max-w-[70%] relative p-3 pb-5  min-w-[60px] my-2 rounded-lg text-white text-sm ${
                    message.senderType === "OrganizationUser"
                      ? "bg-blue-600 self-end rounded-tr-none"
                      : "bg-blue-400 self-start rounded-tl-none"
                  }`}
                >
                  {message?.attachments?.length > 0 && (
                    <div className="flex gap-2 p-2 bg-white rounded-md flex-wrap mb-2">
                      {message?.attachments?.map((data, index) => (
                        <div key={index} className="flex flex-col items-center">
                          {(() => {
                            switch (data?.mimeType) {
                              case "image/png":
                              case "image/jpeg":
                              case "image/jpg":
                                return (
                                  <img
                                    onClick={() => handleDownload(data)}
                                    className="border cursor-pointer h-16 w-16 rounded-md object-cover object-center"
                                    src={data.fileUrl}
                                    alt="preview"
                                  />
                                );
                              case "application/pdf":
                                return (
                                  <img
                                    onClick={() => handleDownload(data)}
                                    className="border cursor-pointer h-16 w-16 rounded-md object-cover object-center"
                                    src={pdf}
                                    alt="PDF document"
                                  />
                                );
                              case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                                return (
                                  <img
                                    onClick={() => handleDownload(data)}
                                    className="border cursor-pointer h-16 w-16 rounded-md object-cover object-center"
                                    src={excelIcon}
                                    alt="Excel spreadsheet"
                                  />
                                );
                              case "application/msword":
                              case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                                return (
                                  <img
                                    onClick={() => handleDownload(data)}
                                    className="border cursor-pointer h-16 w-16 rounded-md object-cover object-center"
                                    src={wordIcon}
                                    alt="Word document"
                                  />
                                );
                              default:
                                return (
                                  <div
                                    onClick={() => handleDownload(data)}
                                    className="border cursor-pointer h-16 w-16 rounded-md flex items-center justify-center bg-gray-100"
                                  >
                                    <span className="text-xs font-medium">
                                      {data.mimeType
                                        .split("/")
                                        .pop()
                                        .toUpperCase()}
                                    </span>
                                  </div>
                                );
                            }
                          })()}
                          <span className="text-xs mt-1 truncate w-16 text-center">
                            {data.fileName}
                          </span>
                        </div>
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
              <div ref={messagesEndRef} />
            </div>
            <div className="">
              {hasPermission(user.permissions, "CHAT") && (
                <div className="self-end items-end w-full rounded-lg bottom-0">
                  <div className="flex justify-between items-center gap-4">
                    <Input
                      value={comment}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          if (e.target.value) {
                            handleChatSend(e);
                          }
                        }
                      }}
                      placeholder="Add a comment..."
                      className="w-full border-0 ring-0 before:ring-0 after:ring-0 border-none before:outline-none after:outline-none outline-none self-e text-[#151314] leading-[21px] ml-2 font-normal text-sm"
                      onChange={handleCommentChange}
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

                    <Button
                      type="primary"
                      icon={<ArrowUpOutlined style={{ color: "#1E40AF" }} />}
                      size="large"
                      className="min-w-10 h-10 flex rounded-full bg-[#D2D2F7] cursor-pointer"
                      style={{ borderRadius: "50%" }}
                      onClick={() => {
                        if (comment) {
                          handleChatSend();
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          if (comment) {
                            handleChatSend(e);
                          }
                        }
                      }}
                    />
                  </div>
                  <div className="mt-1 flex overflow-x-auto gap-2 pb-2 w-full items-center">
                    {selectedFiles?.map((fileItem, index) => (
                      <div
                        key={index}
                        className="flex gap-2 items-center border p-2 rounded-lg bg-white"
                      >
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
                          className="text-black text-xl"
                        >
                          <CloseCircleOutlined />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div class="w-full border-t border-gray-300 my-4"></div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* User Details Block */}
        <div className="w-1/2">
          <div className="flex space-x-2 items-center">
            <UserOutlined className="text-blue-600 text-2xl pl-4" />
            <h4 className="text-lg font-medium leading-[24px]">User Details</h4>
          </div>
          <div className="mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-4">
              {/* <div className="text-left p-4">
                <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                  User ID
                </p>
                <p className="text-[#0A0A0B] text-[16px] leading-[21px] font-normal">
                  {overviewDetails?.createdBy?._id}
                </p>
              </div> */}

              <div className="text-left p-4">
                <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                  User Name
                </p>
                <p className="text-[#0A0A0B] text-[16px] leading-[21px] font-normal">
                  {overviewDetails?.createdBy?.fullName}
                </p>
              </div>

              <div className="text-left p-4">
                <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                  Email ID
                </p>
                <div className="flex items-center">
                  {overviewDetails?.createdBy?.email && (
                    <Text
                      className="text-[#0A0A0B] text-[16px] leading-[21px] font-normal"
                      copyable={{
                        text: overviewDetails?.createdBy?.email || "",
                      }}
                    >
                      {overviewDetails?.createdBy?.email || "N/A"}
                    </Text>
                  )}
                </div>
              </div>

              {hasPermission(user.permissions, "call") && (
                <div className="text-left p-4">
                  <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                    Phone No.
                  </p>
                  <div className="flex items-center">
                    +
                    {overviewDetails?.createdBy?.phone && (
                      <Text
                        className="text-[#0A0A0B] text-[16px] leading-[24px] font-normal"
                        copyable={{
                          text: overviewDetails?.createdBy?.phone || "",
                        }}
                      >
                        {overviewDetails?.createdBy?.phone || "N/A"}
                      </Text>
                    )}
                  </div>
                </div>
              )}

              <div className="text-left p-4">
                <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                  Consultant Name
                </p>
                <div className="flex items-center">
                  <p className="text-[#0A0A0B] text-[16px] leading-[21px] font-normal">
                    {overviewDetails?.assignedTo?.name || "Not Assigned"}
                  </p>
                  <DownOutlined
                    className="ml-2 cursor-pointer text-grey-600"
                    onClick={handleConsultantAssign}
                  />
                </div>
              </div>

              <div className="text-left p-4">
                <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                  Consultant share
                </p>
                <p className="text-[#0A0A0B] text-[16px] leading-[21px] font-normal">
                  {overviewDetails?.assignedTo?.percentageShare || 0}
                </p>
              </div>
            </div>

            {/* {overviewDetails?.payment && (
              <>
                <div className="border-b border-gray-300 m-4"></div>
                <div>
                  <h4 className="text-lg font-semibold mt-2 ml-4">Charges</h4>
                  <div className="border border-gray-300 rounded-lg p-4 m-4">
                    <div className="flex flex-wrap justify-between items-center mt-2">
                      <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                        Payment ID
                      </p>
                      <div className="flex items-center">
                        <Text
                          className="text-[#0A0A0B] text-[16px] leading-[24px] font-normal"
                          copyable={{
                            text: overviewDetails?.payment?.paymentId || "",
                          }}
                        >
                          {overviewDetails?.payment?.paymentId || "N/A"}
                        </Text>
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-between items-center mt-2">
                      <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                        Order ID
                      </p>
                      <div className="flex items-center">
                        <Text
                          className="text-[#0A0A0B] text-[16px] leading-[24px] font-normal"
                          copyable={{
                            text: overviewDetails?.payment?.orderId || "",
                          }}
                        >
                          {overviewDetails?.payment?.orderId || "N/A"}
                        </Text>
                      </div>
                    </div>
                  </div>
                  <div className="border border-gray-300 rounded-lg p-4 m-4">
                    <div className="bg-white">
                      <div className="flex flex-wrap justify-between items-center cursor-pointer">
                        <div className="flex items-center">
                          <p className="text-[#0A0A0B] text-[16px] leading-[24px] font-semibold">
                            Gross Settlement
                          </p>
                          <span className="ml-2" onClick={handleIconClick}>
                            {isActive ? (
                              <UpOutlined className="text-gray-600" /> // Icon when expanded
                            ) : (
                              <DownOutlined className="text-gray-600" /> // Icon when collapsed
                            )}
                          </span>
                        </div>
                      </div>

                      {isActive && (
                        <div className="">
                          <div className="flex flex-wrap justify-between items-center mt-2">
                            <div className="flex items-center">
                              <p className="text-[#898384] text-[16px] leading-[24px] font-normal">
                                Payment
                              </p>
                              <InfoCircleOutlined className="ml-2 cursor-pointer text-[#8C8C8C]" />
                            </div>
                            <div className="flex items-center">
                              <p className="font-poppins text-[16px] leading-[21px] font-normal">
                                <span>
                                </span>{" "}
                                {formatIndianCurrencyZero(
                                  overviewDetails?.payment?.amount
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="border-b border-gray-300 border-dotted mt-2 mb-2"></div>
                          <div className="flex flex-wrap justify-between items-center cursor-pointer">
                            <div className="flex items-center">
                              <p className="text-[#0A0A0B] text-[16px] leading-[24px] font-semibold">
                                Deductions
                              </p>
                              <span
                                className="ml-2"
                                onClick={handleDeductionIconClick}
                              >
                                {isActiveDeductionPanel ? (
                                  <UpOutlined className="text-gray-600" /> // Icon when expanded
                                ) : (
                                  <DownOutlined className="text-gray-600" /> // Icon when collapsed
                                )}
                              </span>
                            </div>
                          </div>
                          {isActiveDeductionPanel && (
                            <div>
                              <div className="flex justify-between items-center mt-2">
                                <div className="flex items-center">
                                  <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                                    Discount
                                  </p>
                                  <InfoCircleOutlined className="ml-2 cursor-pointer text-[#8C8C8C]" />
                                </div>
                                <div className="flex items-center">
                                  <p className="font-poppins text-[16px] text-red-500 leading-[21px]">
                                    <span>
                                      - ₹
                                    </span>
                                    {formatIndianCurrencyZero(
                                      overviewDetails?.payment?.discountAmount
                                    )}
                                  </p>
                                </div>
                              </div>
                              <div className="flex justify-between items-center mt-2">
                                <div className="flex items-center">
                                  <p className="font-poppins text-[16px] text-[#898384] leading-[21px] font-normal">
                                    Tax
                                  </p>
                                  <InfoCircleOutlined className="ml-2 cursor-pointer text-[#8C8C8C]" />
                                </div>
                                <div className="flex items-center">
                                  <p className="font-poppins text-[16px] text-green-600">
                                    <span>
                                      + ₹
                                    </span>
                                    {formatIndianCurrencyZero(
                                      overviewDetails?.payment?.totalTaxAmount
                                    )}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="border-b border-gray-300 mt-2 mb-2"></div>
                    <div className="flex flex-wrap justify-between items-center">
                      <p className="font-poppins text-[20px] text-[#0A0A0B] leading-[24px] font-medium">
                        Net Settlements
                      </p>
                      <p className="font-poppins text-[20px] leading-[24px] font-medium">
                        ₹{" "}
                        {formatIndianCurrencyZero(
                          overviewDetails?.payment?.finalPrice
                        ) || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )} */}
          </div>
        </div>
      </div>

      <Drawer
        title="Assign Consultant"
        placement="right"
        onClose={() => {
          setVisibleConsoltantModal(false);
        }}
        open={visibleConsoltantModal}
        width={500}
      >
        <AssignConsultantModal
          userData={overviewDetails}
          handleClick={async (e) => {
            handleAssignConsoltant(e._id, e.percentageShare);
            setVisibleConsoltantModal(false);
          }}
          setVisibleAssignConsultantModal={setVisibleConsoltantModal}
        />
      </Drawer>
    </>
  );
};

export default SummaryHistory;

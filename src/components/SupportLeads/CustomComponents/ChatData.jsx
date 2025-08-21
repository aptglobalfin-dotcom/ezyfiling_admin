import CardContainer from "./CardContainer";

const ChatCard = ({ isSent = true, chatData, formatDates }) => {
  const handleFilePreview = (url) => {
    window.open(url, "_blank");
  };
  return (
    <div
      className={`grid ${
        chatData?.senderType == "OrganizationUser"
          ? "justify-items-end"
          : "justify-items-start"
      } w-full `}
    >
      <CardContainer
        padding="p-4"
        variant="yellow-border"
        className={`lg:max-w-[60%] sm:max-w-[80%] max-w-[90%] flex flex-col gap-6 rounded-lg ${
          isSent ? " text-black rounded-tr-none" : " text-black rounded-tl-none"
        }`}
      >
        <div className="flex items-center gap-2">
          <div className="text-slate-500 text-xs font-normal leading-[18px]">
            {chatData?.senderId?.fullName || chatData?.senderId?.name}{" "}
          </div>
          <div className="border-l border-neutral-300 h-3"></div>
          <div className="text-slate-500 text-xs font-normal  leading-[18px]">
            {chatData?.updatedAt && formatDates(chatData?.updatedAt)}{" "}
          </div>
        </div>
        <div className="text-sm md:text-lg">{chatData?.message}</div>
        {chatData?.attachments.length > 0 && (
          <div>
            <p className="text-sm text-[#64748B] mb-2">Attachments:</p>
            <div className="max-w-xs grid grid-cols-3 gap-4">
              {chatData?.attachments?.map((fileItem, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center border py-2 rounded-lg"
                  onClick={() => {
                    handleFilePreview(fileItem?.fileUrl);
                  }}
                >
                  {[
                    "application/pdf",
                    "application/msword",
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    "application/vnd.ms-excel",
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                  ].includes(fileItem?.mimeType) ? (
                    <div className="w-16 h-16 flex justify-center items-center border rounded-lg bg-gray-200 text-sm font-semibold text-gray-600 cursor-pointer">
                      {fileItem?.mimeType === "application/pdf"
                        ? "PDF"
                        : fileItem?.mimeType.includes("word")
                        ? "DOC"
                        : "XLS"}
                    </div>
                  ) : (
                    <img
                      src={fileItem?.fileUrl}
                      alt="Preview"
                      className="w-16 h-16 object-cover rounded-lg border cursor-pointer"
                    />
                  )}

                  <div className="text-sm text-center mt-2">
                    <p className="font-semibold truncate w-16">
                      {fileItem?.fileName}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContainer>
    </div>
  );
};

export default ChatCard;

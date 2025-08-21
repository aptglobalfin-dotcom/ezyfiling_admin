import React from "react";

const RejectPopup = ({
  onReject,
  onCancel,
  comment,
  setComment,
  message,
  isShowComment = true,
  error = "",
  isShowActionButtons = true,
  rejectDisable=false,
}) => {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50"
      style={{ zIndex: 10000 }}
    >
      <div className="relative bg-white rounded-lg w-80">
        <button
          onClick={onCancel}
          className="absolute top-3 right-2 text-3xl text-gray-600 hover:text-gray-800 pr-6"
          style={{ zIndex: 10 }}
        >
          &times;
        </button>
        <div class="w-full border-t border-gray-300 mt-14"></div>

        <div className="mt-2 text-center p-2">
          <div className="relative w-16 h-16 rounded-full mx-auto mb-4">
            {/* Left and Right Color Split in Circle */}
            <div className="absolute top-0 left-0 w-8 h-16 bg-[#FF7855] rounded-l-full"></div>
            <div className="absolute top-0 right-0 w-8 h-16 bg-[#FF562B] rounded-r-full"></div>

            {/* Check Cross Mark in Center */}
            <div className="flex items-center justify-center w-full h-full  text-7xl text-white relative z-10">
              &times;
            </div>
          </div>

          <h3 className="text-[16px] break-words font-normal text-[#0A0A0B] leading-[24px] text-center font-poppins">
            {message}
          </h3>
        </div>
        {isShowComment && (
          <div className="p-4">
            {/* Comment Label */}
            <label className="block text-[14px] font-normal text-[#898384] leading-[21px] mb-2 font-poppins">
              Comment <span className="text-red-300">*</span>
            </label>

            {/* Comment Input Box */}
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows="3"
              required
              className={`w-full border p-2 ${
                error ? "border-red-600" : "border-[#CECECE]"
              } rounded-md`}
            />
            {error && <p className="text-red-600">{error}</p>}
          </div>
        )}

        {isShowActionButtons && (
          <div className="flex justify-center space-x-4 mt-2 mb-4">
            <button
              onClick={onCancel}
              className="px-6 py-2 text-[#3E3EF7] border border-[#3E3EF7] bg-white rounded-md hover:bg-gray-100"
            >
              No, Go Back
            </button>

            {rejectDisable === false ? (
              <button
                onClick={onReject}
                className="px-6 py-2 text-white bg-[#E25B53] border border-[#E25B53] rounded-md hover:bg-[#D44E46]"
              >
                Reject
              </button>
            ) : (
              <button
                className="px-6 py-2 text-black bg-[#e0e0e0] border border-[#888888] rounded-md hover:bg-[#a5a5a5]"
              >
                Reject
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RejectPopup;

import React from "react";

const DynamicModal = ({
  isOpen,
  onClose,
  title,
  message,
  user,
  icon,
  heading,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white w-96  rounded-lg shadow-lg relative">
        {/* Close Button */}
        <div className="py-3 flex items-center justify-between px-4 border-b border-[#F1F0FA]">
          <p className="text-lg font-bold">{title} </p>
          <button onClick={onClose} className="text-xl">
            ✕
          </button>
        </div>
        <div className="py-6 px-4 flex flex-col gap-4">
          {/* Icon/Image */}
          <div className="flex justify-center ">
            <div>
              {icon ? (
                <img
                  src={icon}
                  alt="Modal Icon"
                  className="w-[72px] h-[72px]"
                />
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="2"
                  stroke="currentColor"
                  className="w-8 h-8 text-green-500"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M9 12l2 2 4-4m-6 4l2-2m0 2l4-4m-4 4v7m2-7h"
                  />
                </svg>
              )}
            </div>
          </div>
          <div>
            {/* Message */}
            <p className="font-semibold text-center">
              <strong>{user}</strong>
              {heading} <br />
              {message}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicModal;

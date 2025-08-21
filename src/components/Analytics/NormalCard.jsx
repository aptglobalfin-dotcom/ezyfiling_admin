import React from "react";

const NormalCard = ({ title, value, trend, isIncrease }) => {
  return (
    <div className="flex flex-col items-start gap-3 py-4 px-6 border border-[#F3F2F2] rounded-lg">
      <div>
        <h3 className="text-xs text-[#2B2829]">{title}</h3>
        <p className="text-[20px] text-[#2B2829] font-medium">{value}</p>
      </div>
      <div className="flex items-center gap-1  text-[#898384]">
        <span
          className={`flex items-center justify-center w-6 h-6 rounded-full ${
            isIncrease
              ? "bg-green-100 text-green-600"
              : "bg-red-100 text-red-600"
          }`}
        >
          {isIncrease ? "↑" : "↓"}
        </span>
        <span className="text-xs">{trend}</span>
      </div>
    </div>
  );
};

export default NormalCard;

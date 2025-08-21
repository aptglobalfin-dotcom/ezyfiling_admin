import React from "react";

const ComparisonCard = ({ title, left, right }) => {
  const renderSide = ({ value, trend, isIncrease }) => (
    <div className="flex flex-col items-start gap-3 p-4">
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

  return (
    <div className="flex items-center border w-fit rounded-lg">
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between">
          {/* Left Side */}
          {renderSide(left)}

          {/* Divider */}
          <div className="h-full w-px border-dashed border"></div>

          {/* Right Side */}
          <div className="h-full" style={{ backgroundColor: "#F6F6FF" }}>
            {renderSide(right)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonCard;

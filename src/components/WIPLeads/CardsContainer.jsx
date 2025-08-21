import React, { useRef } from "react";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons"; // Import the icon from Ant Design
import { CONSTANTS } from "../../Constants";
import { Tooltip } from "antd";

const CardContainer = ({ data }) => {
  const colors = ["#FEC03133", "#5757F733", "#F27B3033", "#77DE8233"];
  const containerRef = useRef(null);

  // Function to scroll right
  const scrollRight = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  // Function to scroll left
  const scrollLeft = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: -300, behavior: "smooth" });
    }
  };


  return (
    <div className="relative">
      {/* Scrollable container with horizontal scrolling */}
      <div
        ref={containerRef}
        className="flex gap-4 p-4 overflow-x-auto scroll-smooth"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }} // For Firefox and IE
      >
        {data?.map((card, index) => (
          <React.Fragment key={index}>
            <div
              key={card.id}
              className="flex-none w-fit shadow-lg bg-white rounded-lg min-w-[280px]"
            >
              {/* Dynamically apply the background color */}
              <div
                className="h-3/5 flex justify-between p-4 rounded-t-lg"
                style={{ backgroundColor: colors[index % colors.length] }}
              >
                <div>
                  <p className="text-[#0A0A0B] text-sm leading-[21px] font-semibold pb-2">
                    {CONSTANTS[card.serviceName] || card.serviceName}
                  </p>
                  <p className="text-[#0A0A0B] text-3xl leading-[1.2] font-semibold">
                    {card.totalCount}
                  </p>
                </div>
                <div className="ml-2">
                  <Tooltip
                  className="cursor-pointer"
                    title={
                      "This card provides a quick summary of the current status of tasks for the selected service. It displays the total number of tasks, categorized as Unassigned, Ongoing, Under Review, and Completed. Use this information to track progress and manage workload efficiently"
                    } // Format each right using formatString
                    placement="top"
                    overlayStyle={{ maxWidth: "300px", whiteSpace: "normal" }}
                  >
                    <InfoCircleOutlined className="text-[#0A0A0B] text-lg" />
                  </Tooltip>
                </div>
              </div>
              <div className="h-2/5 bg-white-1000 flex justify-between p-4 space-x-2 rounded-b-lg">
                <div className="flex flex-col items-center">
                  <p className="font-poppins text-xs text-[#898384] leading-[18px] font-normal">
                    Unassign
                  </p>
                  <p className="text-[#0A0A0B]  text-center text-xs leading-[18px] font-bold">
                    {card?.statuses[0]?.count}
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <p className="font-poppins text-xs text-[#898384] leading-[18px] font-normal">
                    Ongoing
                  </p>
                  <p className="text-[#0A0A0B] text-center  text-xs leading-[18px] font-bold">
                  {card?.statuses[1]?.count}
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <p className="font-poppins text-xs text-[#898384] leading-[18px] font-normal">
                    Review
                  </p>
                  <p className="text-[#0A0A0B] text-center  text-xs leading-[18px] font-bold">
                  {card?.statuses[2]?.count}
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <p className="font-poppins text-xs text-[#898384] leading-[18px] font-normal">
                    Completed
                  </p>
                  <p className="text-[#0A0A0B] text-center text-xs leading-[18px] font-bold">
                  {card?.statuses[3]?.count}
                  </p>
                </div>
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Left and Right Arrow Buttons with conditional visibility */}
      {data?.length > 4 && (
        <>
          <div className="absolute top-1/2 left-0 transform -translate-y-1/2 z-10">
            <button
              onClick={scrollLeft}
              className="w-9 h-9 bg-white border border-gray-200 rounded-full flex justify-center items-center text-blue-500"
            >
              <ArrowLeftOutlined style={{ fontSize: "14px" }} />
            </button>
          </div>

          <div className="absolute top-1/2 right-0 transform -translate-y-1/2 z-10">
            <button
              onClick={scrollRight}
              className="w-9 h-9 bg-white border border-gray-200 rounded-full flex justify-center items-center text-blue-500"
            >
              <ArrowRightOutlined style={{ fontSize: "14px" }} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CardContainer;

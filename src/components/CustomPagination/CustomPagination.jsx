import React from "react";
import { Pagination } from "antd";
import ArrowRight from "../../assets/icons/arrow-right.svg";

const CustomPagination = ({
  totalCount,
  handlePageChange,
  dataPerPage = 10,
  currentPage = 1,
}) => {
  return (
    <div className="w-full flex justify-between items-center mt-4 mb-4 text-neutral-500">
      <p className="text-b3-desktop text-neutral-500 leading-b3-desktop">
        Showing{" "}
        <span className="text-base-black font-h1">
          {totalCount > 0 ? (currentPage - 1) * dataPerPage + 1 : 0}
        </span>{" "}
        to{" "}
        <span className="text-base-black font-h1">
          {totalCount > 0 ? Math.min(currentPage * dataPerPage, totalCount) : 0}{" "}
        </span>
        of <span className="text-base-black font-h1">{totalCount}</span> results
      </p>
      <Pagination
        itemRender={(page, type, originalElement) => {
          if (type === "prev") {
            return (
              <span className="w-full h-full flex justify-center items-center">
                <img className="rotate-180" src={ArrowRight} alt="Previous" />
              </span>
            );
          }
          if (type === "next") {
            return (
              <span className="w-full h-full flex justify-center items-center">
                <img src={ArrowRight} alt="Next" />
              </span>
            );
          }
          if (type === "page") {
            return (
              <span
                style={{
                  color: currentPage === page ? "#3E3EF7" : "#898384",
                }}
              >
                {page}
              </span>
            );
          }
          return originalElement;
        }}

        align="end"
        current={currentPage}
        pageSize={dataPerPage}
        onChange={(page, pageSize) => handlePageChange({ page, pageSize })}
        total={totalCount}
      />
    </div>
  );
};

export default CustomPagination;

import React from "react";
import { Tag } from "antd";
import { DownOutlined } from "@ant-design/icons";
import { CONSTANTS } from "../../../Constants";

const StatusTag = ({ status, onClick }) => {
  // const statusConfig = {
  //   "First Review": {
  //     color: "black",
  //     backgroundColor: "rgba(255, 165, 0, 0.1)", // Light blue
  //     border: "rgba(255, 165, 0)"
  //   },
  //   "On Going": {
  //     color: "black",
  //     backgroundColor: "rgba(46, 158, 70, 0.1)",
  //     border: "rgba(46, 158, 70)"
  //   },
  //   "Closed": {
  //     color: "white",
  //     backgroundColor: "rgba(0, 0, 128, 0.1)",
  //     border: "rgba(0, 0, 128)"
  //   },
  //   "In Review": {
  //     color: "black",
  //     backgroundColor: "rgba(255, 0, 0, 0.1)",
  //     border: "rgba(255, 0, 0)"
  //   },
  // };

  const getColorForStatus = (status) => {
    switch (status?.toUpperCase()) {
      case "OPEN" || "First Review":
        return "#007BFF"; // Blue
      case "CONNECTED" || "On Going":
        return "#43C66F"; // Light Green
      case "REJECTED" || "Closed":
        return "#ee0000"; // Teal Green
      case "FUTURE_REFERENCE" || "In Review":
        return "#6F42C1"; // Purple

      case "FIRST_REVIEW":
        return "#007BFF"; // Blue
      case "ON_GOING":
        return "#43C66F"; // Light Green
      case "CLOSED":
        return "#ee0000"; // Teal Green
      case "IN_REVIEW":
        return "#6F42C1"; // Purple
      default:
        return "#FFE4C4"; // Bisque for unknown statuses
    }
  };

  // const config = statusConfig[status] || {};

  return (
    <Tag
      onClick={onClick}
      color="transparent"
      style={{
        backgroundColor: getColorForStatus(status) + "20",
        borderColor: getColorForStatus(status),
        // color: config.color,
        borderRadius: "5px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 8px",
        cursor: "pointer", // Ensures the tag looks clickable
      }}
    >
      {CONSTANTS[status] || status}
      <DownOutlined style={{ marginLeft: "8px" }} />
    </Tag>
  );
};

export default StatusTag;

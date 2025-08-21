import React from "react";
import { Modal, Input, List, Tag, Space } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { CONSTANTS } from "../../../Constants";

// const consultantsData = [
//   {
//     key: "1",
//     assignedConsultant: "Avhishek Yadav",
//     role: "Consultant",
//     serviceLine: "GST",
//     team: "ABC",
//   }
// ];

const ConsultantSearchModal = ({
  isVisible,
  onClose,
  modalPosition,
  isCenter = false,
  data,
  searchText,
  setSearchText,
  handleClick,
}) => {
  const onClick = (record) => {
    if (handleClick) {
      handleClick(record);
    }
    onClose();
  };

  return (
    <Modal
      visible={isVisible}
      onCancel={onClose}
      footer={null}
      closable={false}
      style={
        isCenter
          ? {
              top: "30%",
            }
          : {
              position: "absolute",
              top: `${modalPosition.top}px`,
              left: `${modalPosition.left}px`,
              maxWidth: "300px", // Small modal width
            }
      }
    >
      {/* Search input */}
      <Input
        placeholder="Search by Name/ID"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        suffix={<SearchOutlined />}
        style={{
          marginBottom: "10px",
          padding: "8px",
          fontSize: "14px",
        }}
      />

      {/* List of filtered consultants */}
      <List
        itemLayout="horizontal"
        dataSource={data}
        renderItem={(item) => (
          <List.Item
            style={{
              cursor: "pointer",
              padding: "5px",
              transition: "background-color 0.3s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#e6f7ff")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <List.Item.Meta
              title={
                <Space
                  onClick={() => onClick(item)}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "14px",
                    lineHeight: "20px",
                  }}
                >
                  <span
                    style={{
                      textOverflow: "ellipsis",
                      whiteSpace: "normal", // Allow name to wrap if too long
                      overflow: "hidden",
                      maxWidth: "160px", // Limit the name's maximum width
                    }}
                  >
                    {item?.name}
                  </span>

                  {/* Assign Consultant Button */}
                  <Tag
                    color="white"
                    style={{
                      borderRadius: "5px",
                      border: "1px solid #3E3EF7",
                      color: "#3E3EF7",
                      backgroundColor: "white",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    {item?.role?.name}
                  </Tag>
                </Space>
              }
              description={
                <div style={{ fontSize: "12px", color: "#555" }}>
                  Service:{" "}
                  {item?.service?.map((el) => CONSTANTS[el.name] || el.name)} |
                  Team:
                  {item.reportingTeam?.length > 0
                    ? item.reportingTeam?.map((el) => el.name)
                    : "N/A"}
                  {item.team}
                </div>
              }
            />
          </List.Item>
        )}
        style={{
          maxHeight: "200px", // Set height for the list to make it scrollable
          overflowY: "auto", // Allow scrolling within the list
        }}
      />

      {/* Hide scrollbars with custom CSS */}
      <style jsx global>{`
        /* Hide the scrollbar */
        .ant-list.ant-list-horizontal {
          overflow: hidden; /* Hides the horizontal scrollbar */
        }

        /* Hide vertical scrollbar for the list but still allow scrolling */
        .ant-list {
          -ms-overflow-style: none; /* Internet Explorer 10+ */
          scrollbar-width: none; /* Firefox */
        }

        .ant-list::-webkit-scrollbar {
          display: none; /* Hides scrollbar in Webkit browsers (Chrome, Safari) */
        }
      `}</style>
    </Modal>
  );
};

export default ConsultantSearchModal;

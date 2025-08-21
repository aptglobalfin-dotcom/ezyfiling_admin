import React from 'react';
import { Space, Tag, Dropdown, Menu } from 'antd';
import { EyeOutlined, EditOutlined, MoreOutlined } from '@ant-design/icons';

const ActionColumn = ({ status, record, handleAssignConsultant, handleRegistrationLink }) => {
  const renderAction = () => {
    if (status === "open") {
      return (
        <Space>
          <Tag
            color="white"
            style={{
              borderRadius: "5px",
              border: "1px solid #3E3EF7",
              color: "#3E3EF7",
              backgroundColor: "white",
              cursor: "pointer",
            }}
            onClick={() => handleAssignConsultant(record)}
          >
            Assign Consultant
          </Tag>
        </Space>
      );
    }

    return (
      <Dropdown
        overlay={
          <Menu>
            {status === "completed" && (
              <Menu.Item key="1" onClick={() => handleRegistrationLink(record)}>
                <EyeOutlined /> View
              </Menu.Item>
            )}

            {status === "ongoing" && (
              <>
                <Menu.Item key="1" onClick={() => handleRegistrationLink(record)}>
                  <EyeOutlined /> View Details
                </Menu.Item>
                <Menu.Item key="2" onClick={() => handleAssignConsultant(record)}>
                  <EditOutlined /> Change Consultant
                </Menu.Item>
              </>
            )}
          </Menu>
        }
        trigger={["click"]}
      >
        <MoreOutlined style={{ cursor: "pointer" }} />
      </Dropdown>
    );
  };

  return renderAction();
};

export default ActionColumn;

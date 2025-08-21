import React, { useState } from "react";
import OrgChart from "react-orgchart";
import "./OrgChart.css";
import "react-orgchart/index.css";
import {
  Button,
  Collapse,
  Drawer,
  Dropdown,
  Menu,
  Spin,
  Tag,
  Timeline,
} from "antd";
import { DownOutlined, MoreOutlined, UpOutlined } from "@ant-design/icons";
import CheckIcon from "../../assets/icons/check.svg";
import axiosInstance from "../../utils/axiosInstance";
import dayjs from "dayjs";
import { CONSTANTS } from "../../Constants";
import { useSelector } from "react-redux";

function transformHierarchy(data) {
  return {
    name: data?.designation?.name || "Unknown Role",
    actor: data?.name || "unknown",
    id: data?._id,
    children: (data?.children || [])?.map((child) =>
      transformHierarchy(child, data._id)
    ),
  };
}

const OrgTree = ({ data, isLoading }) => {
  const [collapsedNodes, setCollapsedNodes] = useState(new Set());
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [activeKey, setActiveKey] = useState(null);
  const [userDetails, setUserDetails] = useState({});
  const [designationLogs, setDesignationLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const role = useSelector((state) => state.auth?.role);
  const isAdminSuperAdmin =
    role === "Super Admin" || role?.toLowerCase() === "admin";

  const fetchUserData = async (id) => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(
        `/api/v1/organization/user/${id}`
      );
      if (response?.data?.success) {
        setLoading(false);
        setUserDetails(response.data.data);
      }
    } catch (error) {
      setLoading(false);
      console.error(
        "Error fetching user data:",
        error.response?.data || error.message
      );
    }
  };

  const fetchDesignationLogs = async (id) => {
    try {
      const response = await axiosInstance.get(
        `/api/v1/organization/user/${id}/designation-logs`
      );
      if (response?.data?.success) {
        setDesignationLogs(response.data.data);
      }
    } catch (error) {
      console.error(
        "Error fetching designation logs:",
        error.response?.data || error.message
      );
    }
  };

  const handleCollapseChange = (key) => {
    setActiveKey(key === activeKey ? null : key);
  };

  const toggleNode = (nodeName) => {
    const newCollapsedNodes = new Set(collapsedNodes);
    if (newCollapsedNodes.has(nodeName)) {
      newCollapsedNodes.delete(nodeName);
    } else {
      newCollapsedNodes.add(nodeName);
    }
    setCollapsedNodes(newCollapsedNodes);
  };

  const openDrawer = async (node) => {
    setSelectedNode(node);
    setDrawerVisible(true);
    await fetchUserData(node?.id);
    await fetchDesignationLogs(node?.id);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    setSelectedNode(null);
  };

  const renderActionMenu = (node) => (
    <Menu>
      <Menu.Item key="1" onClick={() => openDrawer(node)}>
        View Details
      </Menu.Item>
    </Menu>
  );

  const renderNode = (node) => {
    const isCollapsed = collapsedNodes.has(node.name);
    const hasChildren = node.children && node.children.length > 0;
    const childrenCount = node.children?.length || 0;

    return {
      ...node,
      children: isCollapsed ? [] : node.children?.map(renderNode) || [],
      _collapsed: isCollapsed,
      hasChildren,
      _childrenCount: childrenCount,
    };
  };

  const MyNodeComponent = ({ node }) => {
    const hasChildren =
      (node.children && node.children.length > 0) || node.hasChildren;

    return (
      <div className="relative m-5 mt-8 w-[167px] pb-8 px-3 bg-white rounded-lg shadow-[0px_2px_20px_0px_rgba(0,0,0,0.05)] border border-[#f3f2f2] flex-col justify-start items-center gap-4 inline-flex cursor-pointer">
        <img
          src="https://www.w3schools.com/howto/img_avatar.png"
          className="avatar absolute left-[50%] translate-x-[-50%] translate-y-[-50%]"
          alt="Avatar"
        />
        <div>
          <div className="text-[#151314] mt-8 text-sm font-medium ">
            {node.actor}
          </div>
          <div className="text-[#7b7c7f] text-xs font-normal ">{node.name}</div>
          {hasChildren && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (hasChildren) {
                  toggleNode(node.name);
                }
              }}
              className={`${
                !collapsedNodes.has(node.name)
                  ? "bg-blue-500 text-white"
                  : "border border-gray-200 bg-white"
              } absolute text-xs left-[50%] translate-x-[-50%] translate-y-[-50%] rounded-xl bottom-[-24%] px-2 py-1`}
            >
              {/* Show children count, even if collapsed */}
              {node._childrenCount}{" "}
              {!collapsedNodes.has(node.name) ? (
                <UpOutlined />
              ) : (
                <DownOutlined />
              )}
            </div>
          )}

          <Dropdown
            overlay={renderActionMenu(node)}
            className="absolute right-0 top-0 z-50 hover:bg-gray-100 rounded-full p-1"
            trigger={["click"]}
          >
            <MoreOutlined
              className="rotate-[90deg]"
              style={{ cursor: "pointer" }}
            />
          </Dropdown>
        </div>
      </div>
    );
  };

  const handleMenuClick = async (status, id) => {
    const isActive = !status;
    try {
      await axiosInstance.patch(`/api/v1/organization/user/${id}/status`, {
        isActive: isActive,
      });
      await fetchUserData(id);
    } catch (error) {
      console.log("error:", error);
    }
  };

  const formattedEvents = designationLogs?.map((event) => {
    let status, color;
    if (event.toDesignation.grade > event.fromDesignation.grade) {
      status = "Demoted";
      color = "red";
    } else {
      status = "Promoted";
      color = "green";
    }

    return {
      status,
      title: event.toDesignation.name,
      date: dayjs(event.effectiveDate).format("DD MMM YYYY"),
      color,
    };
  });

  return (
    <div
      id="initechOrgChart"
      className="max-w-screen overflow-x-auto border-r border-gray-200"
    >
      <div className="w-full flex gap-10 min-h-screen">
        {!loading || !isLoading ? (
          <>
            {!data?.length > 0 && (
              <div className=" text-nowrap mx-auto text-xl mt-10">
                No data available
              </div>
            )}
            {data?.map((tree) => (
              <OrgChart
                tree={renderNode(transformHierarchy(tree))}
                NodeComponent={MyNodeComponent}
              />
            ))}
          </>
        ) : (
          <div className="min-h-80 w-full flex justify-center items-center">
            <Spin size="large" />
          </div>
        )}
      </div>

      <Drawer
        title="Employee Details"
        placement="right"
        onClose={closeDrawer}
        open={drawerVisible}
        width={500}
      >
        {selectedNode && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col justify-center items-center gap-4 px-6 pt-6 pb-2">
              <img
                src={
                  userDetails?.profileImage
                    ? userDetails?.profileImage
                    : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtuphMb4mq-EcVWhMVT8FCkv5dqZGgvn_QiA&s"
                }
                alt="img"
                className="w-20 h-20 rounded-full"
              />
              <p className="text-sm">{userDetails?.role?.name}</p>
              <p className="text-xs text-[#7B7C7F]">{userDetails?.name}</p>
              {isAdminSuperAdmin && (
                <Button
                  onClick={() =>
                    handleMenuClick(userDetails?.isActive, userDetails?._id)
                  }
                >
                  {userDetails?.isActive ? "Activate" : "Deactivate"}
                </Button>
              )}
            </div>
            <div>
              <Collapse
                activeKey={activeKey}
                onChange={() => handleCollapseChange("1")}
                expandIconPosition="end"
                expandIcon={({ isActive }) =>
                  isActive ? (
                    <DownOutlined className="text-blue-600" />
                  ) : (
                    <UpOutlined className="text-blue-600" />
                  )
                }
                bordered={false}
                className="bg-white"
              >
                <Collapse.Panel
                  header={
                    <div className="text-[14px] font-semibold text-gray-800">
                      General Details
                    </div>
                  }
                  key="1"
                >
                  <div className="grid grid-cols-2 gap-x-2 gap-y-4">
                    <div className="text-sm text-[#898384]">Reports to</div>
                    <div>
                      {userDetails?.reportingManager?.name
                        ? userDetails?.reportingManager?.name
                        : "-"}
                    </div>
                    <div className="text-sm text-[#898384]">Country</div>
                    <div>{userDetails?.countries?.map((el) => el?.name)}</div>
                    <div className="text-sm text-[#898384]">Service Line</div>
                    <div>
                      {userDetails?.service?.map((el, ind) => (
                        <>
                          <Tag
                            style={{
                              backgroundColor: "#F6F6FF",
                              border: "1px solid #C6C6F7",
                              borderRadius: "20px",
                            }}
                          >
                            {CONSTANTS[el?.name] || el?.name}
                          </Tag>
                        </>
                      ))}
                    </div>
                    <div className="text-sm text-[#898384]">Grade</div>
                    <div>{userDetails?.designation?.grade}</div>
                    <div className="text-sm text-[#898384]">Role</div>
                    <div>{userDetails?.role?.name}</div>
                    <div className="text-sm text-[#898384]">
                      Last Promotion Date
                    </div>
                    <div>
                      {designationLogs?.[0]?.updatedAt
                        ? dayjs(designationLogs?.[0]?.updatedAt).format(
                            "DD MMM YYYY"
                          )
                        : "N/A"}
                    </div>
                    <div className="text-sm text-[#898384]">
                      Date of Joining
                    </div>
                    <div>
                      {userDetails?.createdAt
                        ? dayjs(userDetails?.createdAt).format("DD MMM YYYY")
                        : "N/A"}
                    </div>
                  </div>
                </Collapse.Panel>
              </Collapse>
            </div>
            <div>
              <Collapse
                activeKey={activeKey}
                onChange={() => handleCollapseChange("2")}
                expandIconPosition="end"
                expandIcon={({ isActive }) =>
                  isActive ? (
                    <DownOutlined className="text-blue-600" />
                  ) : (
                    <UpOutlined className="text-blue-600" />
                  )
                }
                bordered={false}
                className="bg-white"
              >
                <Collapse.Panel
                  header={
                    <div className="text-[14px] font-semibold text-gray-800">
                      Rights
                    </div>
                  }
                  key="2"
                >
                  <div className="grid grid-cols-2 gap-4">
                    {["CHAT", "CALL", "NEW_LEADS", "MARK_PRIORITY"]?.map(
                      (right) => (
                        <p
                          key={right}
                          className="flex border rounded-lg items-center p-4"
                        >
                          {userDetails?.permissions
                            ?.map((r) => r.toLowerCase())
                            .includes(right.toLowerCase()) ? (
                            <span className="mr-2">
                              <img src={CheckIcon} alt="check" />
                            </span>
                          ) : (
                            <span className="mr-2">❌</span>
                          )}
                          {right.replace(/_/g, " ")}
                        </p>
                      )
                    )}
                  </div>
                </Collapse.Panel>
              </Collapse>
            </div>
            <div>
              <Collapse
                activeKey={activeKey}
                onChange={() => handleCollapseChange("3")}
                expandIconPosition="end"
                expandIcon={({ isActive }) =>
                  isActive ? (
                    <DownOutlined className="text-blue-600" />
                  ) : (
                    <UpOutlined className="text-blue-600" />
                  )
                }
                bordered={false}
                className="bg-white"
              >
                <Collapse.Panel
                  header={
                    <div className="text-[14px] font-semibold text-gray-800">
                      Job History
                    </div>
                  }
                  key="3"
                >
                  {designationLogs?.length > 0 ? (
                    <Timeline mode="left">
                      {formattedEvents?.map((event, index) => (
                        <Timeline.Item
                          key={index}
                          dot={
                            <div
                              style={{
                                background: "#d9d9d9",
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                              }}
                            />
                          }
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 4,
                            }}
                          >
                            <Tag
                              style={{ width: "fit-content" }}
                              color={event.color}
                            >
                              {event.status}
                            </Tag>
                            <div>
                              <strong>{event.title}</strong> • {event.date}
                            </div>
                          </div>
                        </Timeline.Item>
                      ))}
                    </Timeline>
                  ) : (
                    <p className="text-sm">Data not available</p>
                  )}
                </Collapse.Panel>
              </Collapse>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default OrgTree;

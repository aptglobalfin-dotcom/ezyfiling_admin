import React, { useState, useEffect } from "react";
import {
  Table,
  Tag,
  Button,
  DatePicker,
  Select,
  Row,
  Col,
  Space,
  Tooltip,
  Spin,
  Radio,
  Input,
} from "antd";
import * as XLSX from "xlsx";

import {
  DownloadOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import axiosInstance from "../../utils/axiosInstance"; // Your encrypted axios instance
import { CONSTANTS } from "../../Constants";
import { fetchServices } from "../AnalyticsPage/AnalyticsServices";
import CustomPagination from "../../components/CustomPagination/CustomPagination";
import { formatIndianCurrencyZero } from "../../utils/FixToTwoDecimal";

const { RangePicker } = DatePicker;
const { Option } = Select;

const ClientManagement = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [services, setServices] = useState([]);
  const [filters, setFilters] = useState({
    dateRange: [],
    services: [],
    paymentStatus: ["all"],
    limit: 10,
  });

  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const [userData, setUserData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setsearch] = useState("");

  useEffect(() => {
    setClients([]);
    fetchClients();
  }, [filters, currentPage]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (search) {
        setClients([]);
        fetchClients();
      }
    }, 300); // 300ms debounce time
  
    return () => clearTimeout(delayDebounce);
  }, [search]);
  

  useEffect(() => {
    getServices();
  }, []);

  const getServices = async () => {
    const res = await fetchServices();
    setServices(res);
  };

  const fetchClients = async () => {
    setIsLoading(true);
    const { dateRange, services, paymentStatus, limit } = filters;

    // Prepare the query parameters for the API request
    const serviceIds = services.join(",");
    const startDate = dateRange?.[0] ? dateRange?.[0]?.toISOString() : "";
    const endDate = dateRange?.[1] ? dateRange?.[1]?.toISOString() : "";

    try {
      const response = await axiosInstance.get(
        `/api/v1/payments/client-information`,
        {
          params: {
            search: search || "",
            ...(serviceIds && { serviceIds }),
            page: currentPage,
            limit,
            startDate,
            endDate,
            ...(paymentStatus.length &&
              paymentStatus?.[0] !== "all" && {
                paymentStatus: paymentStatus.join(","),
              }),
          },
        }
      );
      setClients(response.data?.data); // Adjust based on actual response structure
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching client data:", error);
      setIsLoading(false);
    }
    setIsLoading(false);
  };

  const handleFilterChange = (changedValues) => {
    setFilters({ ...filters, ...changedValues });
  };

  const handleDownload = async () => {
    let data = [];
    setIsLoading(true);

    const { dateRange, services, paymentStatus } = filters;
    const serviceIds = services.join(",");
    const startDate = dateRange[0] ? dateRange[0].toISOString() : "";
    const endDate = dateRange[1] ? dateRange[1].toISOString() : "";
    try {
      const response = await axiosInstance.get(
        `/api/v1/payments/client-information`,
        {
          params: {
            ...(serviceIds && { serviceIds }),
            page: 1,
            limit: clients?.totalCount,
            startDate,
            search: search || "",
            endDate,
            ...(paymentStatus.length &&
              paymentStatus?.[0] !== "all" && {
                paymentStatus: paymentStatus.join(","),
              }),
          },
        }
      );
      data = response.data?.data?.clients;
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching client data:", error);
      setIsLoading(false);
    }

    const excelData = data?.map((record) => {
      const { clientInfo } = record;

      return {
        Name: clientInfo?.name || "",
        Email: clientInfo?.email || "",
        "Phone Number":
          clientInfo?.phoneNumber !== "N/A" ? clientInfo?.phoneNumber : "—",
        "Full Address": [
          clientInfo?.address,
          clientInfo?.state,
          clientInfo?.country,
        ]
          .filter((part) => part && part !== "N/A")
          .join(", "),
        "Service Names": (clientInfo?.serviceNames || [])
          .map((s) => CONSTANTS[s] || s)
          .join(", "),
        "Total Payment": `₹${clientInfo?.totalPayment.toFixed(2)}`,
        "Payment Status": clientInfo?.paymentStatus || "",
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Clients");

    XLSX.writeFile(workbook, "Client_Report.xlsx");
  };

  const handlePageChange = (page) => {
    setCurrentPage(page.page);
  };

  const handleExpand = (id) => {
    setExpandedRowKeys(
      (prev) => (prev.includes(id) ? [] : [id]) // Only keep one key at a time
    );
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      render: (_, record) => record?.clientInfo.name,
    },
    {
      title: "Email",
      dataIndex: "email",
      render: (_, record) => record?.clientInfo.email,
    },
    {
      title: "Phone Number",
      dataIndex: "phone",
      render: (_, record) =>
        record?.clientInfo.phoneNumber !== "N/A"
          ? record?.clientInfo.phoneNumber
          : "—",
    },
    {
      title: "Full Address",
      render: (_, record) => {
        const fullAddress = [
          record?.clientInfo.address,
          record?.clientInfo.state,
          record?.clientInfo.country,
        ]
          .filter((part) => part && part !== "N/A")
          .join(", ");
        return fullAddress || "—";
      },
    },
    {
      title: "Service Names",
      render: (_, record) => {
        const serviceNames = record?.clientInfo?.serviceNames || [];
        const visible = serviceNames.slice(0, 2);
        const hidden = serviceNames.slice(2);

        return (
          <span>
            {visible.map((s) => (
              <Tag
                key={s}
                bordered={false}
                style={{
                  backgroundColor: "#F6F6FF",
                  border: "1px solid #C6C6F7",
                  borderRadius: "20px",
                }}
              >
                {CONSTANTS[s] || s}
              </Tag>
            ))}
            {hidden.length > 0 && (
              <Tooltip
                title={hidden.map((s) => CONSTANTS[s] || s).join(", ")}
                placement="top"
              >
                <span
                  style={{ color: "#1677ff", cursor: "pointer", marginLeft: 8 }}
                >
                  +{hidden.length} More
                </span>
              </Tooltip>
            )}
          </span>
        );
      },
    },
    {
      title: "Total Payment",
      dataIndex: "totalPayment",
      align: "right",
      render: (_, record) =>
        `₹${formatIndianCurrencyZero(record?.clientInfo.totalPayment)}`,
    },
    {
      title: "Payment Status",
      render: (_, record) => (
        <Tag
          color={
            record?.clientInfo.paymentStatus?.toLowerCase() === "paid"
              ? "green"
              : "red"
          }
        >
          {record?.clientInfo.paymentStatus}
        </Tag>
      ),
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          <Button
            icon={<PlusOutlined />}
            onClick={() => {
              setUserData(record?.paymentInfo?.payments);
              handleExpand(record?.clientInfo.id);
            }}
            type="link"
          >
            {expandedRowKeys.includes(record?.clientInfo.id)
              ? "Collapse"
              : "Expand"}
          </Button>
        </Space>
      ),
    },
  ];

  const expandedRowRender = (record) => {
    const serviceColumns = [
      {
        title: "Ticket Id",
        dataIndex: "leadNo",
        render: (data, record) => (
          <a
            className="text-blue-500"
            href={`/ticket-detail/${record?.leadId}`}
          >
            {data}
          </a>
        ),
      },
      {
        title: "Plan Name",
        render: (_, record) => CONSTANTS[record.planName] || record.planName,
      },
      {
        title: "Service Name",
        render: (_, record) =>
          CONSTANTS[record.serviceName] || record.serviceName,
      },
      {
        title: "Pricing",
        align: "right",
        dataIndex: "amount",
        render: (amount) => `₹${formatIndianCurrencyZero(amount)}`,
      },
      {
        title: "Date",
        dataIndex: "date",
        render: (date) => new Date(date).toLocaleDateString(),
      },
      {
        title: "GST Number",
        dataIndex: "gstNumber",
      },
    ];

    return (
      <Table
        columns={serviceColumns}
        dataSource={userData}
        pagination={false}
        rowKey="ticketId"
      />
    );
  };

  return (
    <div className="p-4">
      <Row gutter={16} className="mb-4">
        <Col span={6}>
          <label>Date Range</label>
          <RangePicker
            onChange={(dates) => handleFilterChange({ dateRange: dates })}
            className="w-full"
          />
        </Col>
        <Col span={6}>
          <label>Services</label>
          <Select
            mode="multiple"
            placehvalolder="Select Services"
            onChange={(val) => {
              handleFilterChange({ services: val });
            }}
            className="w-full"
          >
            {services?.map((s) => (
              <Option key={s.id} value={s.id}>
                {CONSTANTS[s.name] || s.name}
              </Option>
            ))}
          </Select>
        </Col>
        <Col span={6}>
          <div className="h-full flex flex-col justify-between">
            <label>Payment Status</label>
            <Radio.Group
              options={[
                { label: "All", value: "all" },
                { label: "Paid", value: "paid" },
                { label: "Unpaid", value: "unpaid" },
              ]}
              value={filters.paymentStatus?.[0] ?? null}
              onChange={(e) => {
                const value = e.target.value;
                handleFilterChange({ paymentStatus: value ? [value] : [] });
              }}
              buttonStyle="solid"
            />
          </div>
        </Col>

        <Col span={6} className="flex items-end w-full justify-end">
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleDownload}
          >
            Download
          </Button>
        </Col>
      </Row>

      <div className="flex justify-end mb-4">
        <Input
          value={search}
          placeholder="Search by Name"
          suffix={<SearchOutlined />}
          style={{ width: 200 }}
          onChange={(e) => {
            setsearch(e.target.value);
          }}
        />
      </div>

      {isLoading ? (
        <div className="min-h-80 w-full flex justify-center items-center">
          <Spin size="large" />
        </div>
      ) : (
        <Table
          columns={columns}
          pagination={false}
          dataSource={clients?.clients}
          expandable={{
            expandedRowRender,
            expandedRowKeys,
            onExpand: (_, record) => handleExpand(record.clientInfo.id),
            expandIconColumnIndex: -1,
          }}
          rowKey={(record) => record.clientInfo.id}
          scroll={{ x: "max-content" }}
        />
      )}
      <div
        style={{ marginTop: "16px", display: "flex", justifyContent: "end" }}
      >
        <CustomPagination
          totalCount={clients?.totalCount}
          currentPage={currentPage}
          dataPerPage={10}
          handlePageChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default ClientManagement;

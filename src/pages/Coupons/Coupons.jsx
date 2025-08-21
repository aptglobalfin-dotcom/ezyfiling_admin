import {
  Button,
  DatePicker,
  Input,
  InputNumber,
  Modal,
  Select,
  Form,
  Table,
  message,
} from "antd";
import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { formatString } from "../../utils/formatString";
import { formatIndianCurrencyZero } from "../../utils/FixToTwoDecimal";

const { Option } = Select;

const Coupons = () => {
  const [isCouponModalVisible, setIsCouponModalVisible] = useState(false);
  const [services, setServices] = useState([]);
  const [form] = Form.useForm();

  const [coupons, setCoupons] = useState([]);

  const fetchCoupons = async () => {
    try {
      const { data } = await axiosInstance.get("/api/v1/coupons");
      setCoupons(data?.data);
    } catch (error) {
      console.error("Error fetching coupons:", error);
    }
  };

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axiosInstance.get("/api/v1/services");
        const serviceData = response.data.data?.map((service) => ({
          name: service.name,
          id: service.id,
        }));

        setServices(serviceData);
      } catch (error) {
        console.error("Error fetching services:", error);
      }
    };

    fetchServices();
    fetchCoupons();
  }, []);

  const showCouponModal = () => {
    setIsCouponModalVisible(true);
  };

  const handleCouponCancel = () => {
    setIsCouponModalVisible(false);
  };

  // Find Service Name by ID
  const getServiceName = (serviceId) => {
    const service = services.find((s) => s.id === serviceId);
    return service ? formatString(service.name) : "Unknown";
  };

  const onFinish = async (values) => {
    const newCoupon = {
      code: values.couponCode,
      expiryDate: values.expiryDate.toISOString(),
      type: values.type.toUpperCase(),
      value: values.value,
      serviceId: values?.serviceIds,
    };

    try {
      const { data } = await axiosInstance.post("/api/v1/coupons", newCoupon);

      if (data?.success) {
        form.resetFields();
        setIsCouponModalVisible(false);
        fetchCoupons();
        message.success("Coupons Created!");
      }
    } catch (error) {
      console.error("Error adding coupon:", error);
    }
  };

  const columns = [
    { title: "Coupon Code", dataIndex: "code", key: "code" },
    {
      title: "Expiry Date",
      dataIndex: "expiryDate",
      key: "expiryDate",
      render: (date) => new Date(date).toLocaleDateString(),
    },
    { title: "Type", dataIndex: "type", key: "type" },
    { title: "Value", align:"right", dataIndex: "value", key: "value", render: (data) => formatIndianCurrencyZero(data) },
    {
      title: "Service",
      dataIndex: "service",
      key: "service",
      render: (serviceId) => getServiceName(serviceId),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="text-[#151314] text-xl font-normal leading-7 py-6">
        Coupons
      </div>
      <div className="text-end">
        <Button type="primary" onClick={showCouponModal}>
          Add Coupon
        </Button>
      </div>
      <Table dataSource={coupons} columns={columns} rowKey="_id" />
      <Modal
        title="Coupon Form"
        open={isCouponModalVisible}
        onCancel={handleCouponCancel}
        footer={null}
      >
        <Form layout="vertical" form={form} onFinish={onFinish}>
          <Form.Item
            label="Coupon Code"
            name="couponCode"
            rules={[
              { required: true, message: "Please enter the coupon code!" },
            ]}
          >
            <Input placeholder="Enter coupon code" />
          </Form.Item>

          <Form.Item
            label="Expiry Date"
            name="expiryDate"
            rules={[
              { required: true, message: "Please select an expiry date!" },
            ]}
          >
            <DatePicker showTime style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            label="Type"
            name="type"
            rules={[{ required: true, message: "Please select a type!" }]}
          >
            <Select placeholder="Select type">
              <Option value="Flat">Flat</Option>
              <Option value="Percentage">Percentage</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Value"
            name="value"
            rules={[{ required: true, message: "Please enter the value!" }]}
          >
            <InputNumber style={{ width: "100%" }} placeholder="Enter value" />
          </Form.Item>

          <Form.Item
            label="Service Line"
            name="serviceIds"
            rules={[{ required: true, message: "Please select service line!" }]}
          >
            <Select placeholder="Select Service Line">
              {services?.map((service) => (
                <Option key={service?.id} value={service.id}>
                  {formatString(service?.name)}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item>
            <Button style={{ width: "100%" }} type="primary" htmlType="submit">
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Coupons;

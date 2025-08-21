import React, { useEffect, useState } from "react";
import {
  Steps,
  Form,
  Input,
  Button,
  Select,
  Checkbox,
  Upload,
  message,
  Modal,
} from "antd";
import axiosInstance from "../../utils/axiosInstance";
import { indianState } from "../../utils/indiaStateList";
import UploadIcon from "../../assets/icons/ProfilePictureUploadContainer.svg";
import DynamicModal from "../DynamicModal/DynamicModal";
import SuccessIcon from "../../assets/icons/successIcon.svg";
import { formatString } from "../../utils/formatString";
import { CONSTANTS } from "../../Constants";
import PhoneInput from "react-phone-input-2";
import 'react-phone-input-2/lib/style.css';

const { Step } = Steps;
const { Option } = Select;

export const BASE_URL = process.env.REACT_APP_BACKEND_URL;

const AddAdmin = ({
  closeAddAdminDrawer,
  roles,
  permissions,
  designations,
  setDesignations,
  countriesList,
  data,
  isEdit = false,
  setRender,
  closeAdminDetailsDrawer,
  editAdminVisible,
}) => {
  const [current, setCurrent] = useState(0);
  const [stepData, setStepData] = useState({});
  const [rights, setRights] = useState([]);
  const [selectedCountries, setSelectedCountries] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [reportingManager, setReportingManager] = useState([]);
  const [reportingTeam, setReportingTeam] = useState([]);
  const [fileUrl, setFileUrl] = useState("");
  const [role, setRole] = useState("");
  const [reportingManagerId, setReportingManagerId] = useState("");
  const [reportingTeamId, setReportingTeamId] = useState([]);
  const [isDynamicModalVisible, setIsDynamicModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [serviceByCountry, setServiceByCountry] = useState([]);

  useEffect(() => {
    if (!editAdminVisible) {
      setCurrent(0);
    }
  }, [editAdminVisible]);



  useEffect(() => {
    form1.setFieldsValue({
      ...form1.getFieldValue,
      countryIds: undefined,
      state: undefined,
      location: undefined,
    });
  }, [role]);

  const handleCloseModal = () => {
    setIsDynamicModalVisible(false);
    setIsEditModalVisible(false);
    closeAddAdminDrawer();
    setStepData({});
  };

  useEffect(() => {
    setRights(permissions?.filter((perm) => data?.permissions?.includes(perm)));
  }, [permissions, data]);

  const showModal = () => {
    setIsDynamicModalVisible(true);
  };
  const showEditModal = () => {
    setIsEditModalVisible(true);
  };

  const [form1] = Form.useForm();
  const [form2] = Form.useForm();
  const [form3] = Form.useForm();

  const next = () => {
    if (current === 0) {
      form1
        .validateFields()
        .then((values) => {
          if (
            DesignationId !== form1.getFieldValue()?.designationId &&
            !reportingManagerId
          ) {
            message.error("Please select Reporting manager !");
            return;
          }

          if (DesignationId === form1.getFieldValue()?.designationId) {
            setStepData((prev) => ({ ...prev, ...values }));
          } else {
            setStepData((prev) => ({ ...prev, ...values, reportingManagerId }));
          }

          if (typeof form1.getFieldValue()?.countryIds === "string") {
            setStepData((prev) => ({
              ...prev,
              ...values,
              countryIds: [form1.getFieldValue().countryIds],
            }));
          }

          setCurrent(current + 1);
        })
        .catch((err) => console.log("Validation Failed:", err));
    } else {
      setCurrent(current + 1);
    }
  };

  const prev = () => setCurrent(current - 1);

  const onSelectAll = (e) => {
    const allRights = permissions?.map((role) => role);
    if (e.target.checked) {
      setRights(allRights);
    } else {
      setRights([]);
    }
  };

  const onSubmit = () => {
    form2
      .validateFields()
      .then(async () => {
        const finalData = {
          ...stepData,
          permissions: rights,
          reportingTeamIds: reportingTeamId,
        };

        if (DesignationId !== form1.getFieldValue()?.designationId) {
          finalData.reportingManagerId = reportingManagerId.value;
        }

        if (role === RoleId) {
          finalData.percentageShare = Number(stepData.percentageShare);
          finalData.hourlyRate = Number(stepData.hourlyRate);
        }

        // Conditionally add profileImageId if fileUrl exists
        if (fileUrl) {
          finalData.profileImageId = fileUrl;
        }

        try {
          const response = await axiosInstance.post(
            "/api/v1/organization/user",
            finalData
          );
          if (response.data.success) {
            showModal();
            form1.resetFields();
            form2.resetFields();
            setRole("");
            setCurrent(0);
            setReportingManagerId("");
            setRights([]);
            setRender((prev) => !prev);
          }
        } catch (error) {
          console.log("error:", error);
          message.error(error?.response?.data?.message);
        }
      })
      .catch((err) => console.log("Validation Failed:", err));
  };

  const onEdit = () => {
    form2
      .validateFields()
      .then(async () => {
        const finalData = {
          ...stepData,
          percentageShare: Number(stepData.percentageShare),
          hourlyRate: Number(stepData.hourlyRate),
          permissions: rights,
        };

        if (DesignationId !== form1.getFieldValue()?.designationId) {
          finalData.reportingManagerId =
            reportingManagerId.value ||
            form1.getFieldValue().reportingManagerId;
        }

        if (role === RoleId) {
          finalData.percentageShare = Number(stepData.percentageShare);
          finalData.hourlyRate = Number(stepData.hourlyRate);
        }

        // Conditionally add profileImageId if fileUrl exists
        if (fileUrl) {
          finalData.profileImageId = fileUrl;
        }

        try {
          const response = await axiosInstance.patch(
            `/api/v1/organization/user/${data._id}`,
            finalData
          );
          if (response.data.success) {
            showEditModal();
            form1.resetFields();
            form2.resetFields();
            setRole("");
            setCurrent(0);
            closeAdminDetailsDrawer();
            setRender((prev) => !prev);
          }
        } catch (error) {
          console.log("error:", error);
          message.error(error?.response?.data?.message);
        }
      })
      .catch((err) => console.log("Validation Failed:", err));
  };

  const handleCountryChange = (value) => {
    setSelectedCountries(value);
    form1.setFieldsValue({ serviceIds: [] });

    // Find the ID for "India" in countriesList
    const indiaId = countriesList.find(
      (country) => country.name === "India"
    )?._id;

    // Reset state and location fields if India is not selected
    if (!value.includes(indiaId)) {
      form1.setFieldsValue({ state: undefined, location: undefined });
    }
  };

  const openModal = () => setIsModalVisible(true);

  const closeModal = () => {
    setIsModalVisible(false);
    form3.resetFields();
  };

  const addDesignation = () => {
    form3
      .validateFields()
      .then(async (values) => {
        try {
          // Make the API call to add the designation
          const response = await axiosInstance.post(
            "/api/v1/organization/designations",
            {
              grade: Number(values.grade),
              name: values.designationName,
            }
          );
          setDesignations((prev) => [...prev, response.data.data]);

          message.success("Designation added successfully!");

          // Close the modal
          closeModal();
        } catch (error) {
          console.error(
            "Error adding designation:",
            error.response?.data || error.message
          );
          message.error("Failed to add designation. Please try again.");
        }
      })
      .catch((err) => {
        console.log("Validation Failed:", err);
      });
  };

  useEffect(() => {
    if ((selectedCountries !== "" || selectedCountries.length > 0) && !isEdit) {
      getServiceByCountry();
    }
  }, [selectedCountries, isEdit]);

  useEffect(() => {
    if (isEdit) {
      getServiceByCountry();
    }
  }, [isEdit, selectedCountries]);

  const getServiceByCountry = async () => {
    let service = "";
    if (typeof selectedCountries === "string") {
      service = selectedCountries;
    } else {
      service = selectedCountries.join(",");
    }

    try {
      const res = await axiosInstance.get(
        `/api/v1/services/by-country-ids?countryIds=${service}`
      );
      setServiceByCountry(res.data.data);
    } catch (error) {
      console.error("Error fetching services:", error);
      // message.error("Failed to fetch services. Please try again.");
    }
  };

  useEffect(() => {
    if (isEdit) {
      handleDesignationChangeEdit(data?.designation?.grade);
    }
  }, [data?.designation?.grade, isEdit]);

  const handleDesignationChange = async (value) => {
    const selectedDesignation = designations.find(
      (designation) => designation._id === value
    );

    if (selectedDesignation) {
      const { grade } = selectedDesignation;

      const exceptPartner = roles
        ?.filter((data) => data.name?.toLowerCase() !== "partners")
        ?.map((role) => role._id)
        .join(",");
      try {
        const response1 = await axiosInstance.get(
          `/api/v1/organization/user?grades=${grade}&gradeFilter=gt&roleIds=${exceptPartner}`
        );
        const filteredData1 =
          response1.data.data.users?.map((user) => ({
            designation: user.designation.name,
            name: user.name,
            countries: user.countries,
            service: user.service,
            id: user._id,
          })) || [];

        setReportingTeam(filteredData1);

        const response2 = await axiosInstance.get(
          `/api/v1/organization/user?grades=${grade}&gradeFilter=lt&page=1&limit=1000&roleIds=${exceptPartner}`
        );
        const filteredData2 =
          response2.data.data.users?.map((user) => ({
            designation: user.designation.name,
            name: user.name,
            countries: user.countries,
            service: user.service,
            id: user._id,
          })) || [];
        setReportingManager(filteredData2);
      } catch (error) {
        console.error("Error while calling API:", error);
      }
    }
  };

  const handleDesignationChangeEdit = async (grade) => {
    try {
      const response1 = await axiosInstance.get(
        `/api/v1/organization/user?grades=${grade}&gradeFilter=gt&page=1&limit=1000`
      );
      const filteredData1 =
        response1.data.data.users?.map((user) => ({
          designation: user.designation.name,
          name: user.name,
          countries: user.countries,
          service: user.service,
          id: user._id,
        })) || [];

      setReportingTeam(filteredData1);

      const response2 = await axiosInstance.get(
        `/api/v1/organization/user?grades=${grade}&gradeFilter=lt`
      );
      const filteredData2 =
        response2.data.data.users?.map((user) => ({
          designation: user.designation.name,
          name: user.name,
          countries: user.countries,
          service: user.service,
          id: user._id,
        })) || [];
      setReportingManager(filteredData2);
    } catch (error) {
      console.error("Error while calling API:", error);
    }
  };

  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const handleManagerSelect = (ids) => {
    setReportingManagerId(ids);
  };

  const handleRoleSelect = (ids) => {
    setRole(ids);
  };

  useEffect(() => {
    if (isEdit) {
      setReportingManagerId(data?.reportingManager);
    }
  }, [data, isEdit]);

  useEffect(() => {
    if (isEdit) {
      setReportingTeamId(data?.reportingTeam?.map((data) => data._id));
    }
  }, [data, isEdit]);

  const indiaId = countriesList.find(
    (country) => country.name === "India"
  )?._id;

  const DesignationId = designations?.find(
    (des) => des.name === "Country Head"
  )?._id;

  const RoleId = roles?.find((role) => role.name === "Partners")?._id;
  const SuperAdminRoleId = roles?.find(
    (role) => role.name === "Super Admin"
  )?._id;

  useEffect(() => {
    if (isEdit && data?.role?._id) {
      setRole(data?.role?._id);
    }
  }, [data, isEdit]);

  useEffect(() => {
    if (isEdit && data) {
      setTimeout(() => {
        form1.setFieldsValue({
          name: data?.name,
          email: data?.email,
          phone: data?.phone,
          reportingManagerId: data?.reportingManager?._id,
          countryIds:
            SuperAdminRoleId === form1.getFieldValue()?.roleId
              ? data?.countries?.map((el) => el._id) || []
              : data?.countries?.[0]?._id || undefined, // Ensure correct format
          designationId: data?.designation?._id,
          serviceIds: data?.service?.map((el) => el._id),
          roleId: data?.role?._id,
          hourlyRate: data?.hourlyRate,
          percentageShare: data?.percentageShare,
          profilePicture: data?.profileImage?.fileUrl && [
            { thumbUrl: data?.profileImage?.fileUrl },
          ],
          state: data?.state,
          reportingTeamids: data?.reportingTeam?.map((data) => data._id),
          location: data?.location,
          profitShare: data?.percentageShare ? "percentageShare" : "hourlyRate",
        });

        setSelectedCountries(data?.countries?.map((data) => data._id) || []);
      }, 300); // Small delay ensures values are set properly
    }
  }, [data, isEdit, form1, SuperAdminRoleId]);

  const profitShareValue = Form.useWatch("profitShare", form1);

  // Handle change in profitShare dropdown
  const handleProfitShareChange = (value) => {
    // Reset the other field when switching options
    if (value === "hourlyRate") {
      form1.setFieldsValue({ percentageShare: undefined }); // Reset percentageShare
    } else if (value === "percentageShare") {
      form1.setFieldsValue({ hourlyRate: undefined }); // Reset hourlyRate
    }
  };

  const steps = [
    {
      title: "General & Role Detail",
      content: (
        <Form form={form1} layout="vertical">
          <div className="flex items-center gap-4 mb-8">
            <p className="text-base font-medium text-[#161616]">
              General Detail
            </p>
            <p className="border-b basis-4/6"></p>
          </div>
          <Form.Item
            label="Profile Picture"
            valuePropName="fileList"
            getValueFromEvent={normFile}
            name="profilePicture"
          >
            <Upload
              maxCount={1}
              action={`${BASE_URL}/api/v1/attachments/upload`}
              listType="picture-card"
              showUploadList={{
                showPreviewIcon: false, // This hides the eye icon
                // You can also customize other icons if needed
                // showRemoveIcon: true, // Set to false if you want to hide the remove icon
              }}
              beforeUpload={(file) => {
                const isImage = file.type.startsWith("image/");
                if (!isImage) {
                  message.error("You can only upload image file!");
                }
                return isImage || Upload.LIST_IGNORE; // Prevents non-image files from uploading
              }}
              customRequest={({ file, onSuccess, onError }) => {
                const formData = new FormData();
                formData.append("files", file);

                const token = localStorage.getItem("accessToken");

                const headers = {
                  Authorization: `Bearer ${token}`,
                };

                fetch(`${BASE_URL}/api/v1/attachments/upload`, {
                  method: "POST",
                  headers: headers,
                  body: formData,
                })
                  .then((response) => response.json())
                  .then((data) => {
                    const fileUrl = data[0]?.id;
                    setFileUrl(fileUrl);
                    onSuccess();
                  })
                  .catch((error) => {
                    console.error("Upload failed", error);
                    onError(error);
                  });
              }}
            >
              <img src={UploadIcon} alt="" className="border-none" />
            </Upload>
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="User Name"
              name="name"
              rules={[
                { required: true, message: "Please enter the user name!" },
              ]}
            >
              <Input placeholder="Enter Name" />
            </Form.Item>
            <Form.Item
              label="Email ID"
              name="email"
              rules={[
                { required: true, message: "Please enter the email ID!" },
                { type: "email", message: "Please enter a valid email!" },
              ]}
            >
              <Input placeholder="Enter email" />
            </Form.Item>

            {/* <Form.Item
              label="Phone Number"
              name="phone"
              rules={[
                { required: true, message: "Please enter the phone number!" },
              ]}
            >
              <Input
                className="appearance-none"
                type="number"
                placeholder="Enter Phone Number"
              />
            </Form.Item> */}

            <Form.Item
              label="Phone Number"
              name="phone"
              rules={[
                { required: true, message: "Please enter the phone number!" },
              ]}
            >
              <PhoneInput
                country={"in"} // Default to India or change as needed
                inputClass="w-full"
                containerClass="w-full"
                inputStyle={{ width: "100%" }}
                enableSearch={true}
              />
            </Form.Item>

            <Form.Item
              label="Select Role"
              name="roleId"
              rules={[{ required: true, message: "Please select role!" }]}
            >
              <Select placeholder="Select Role" onChange={handleRoleSelect}>
                {roles?.map((role) => (
                  <Option key={role?._id} value={role?._id}>
                    {role?.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="Country"
              name="countryIds"
              rules={[
                {
                  required: true,
                  message: "Please select at least one country!",
                },
              ]}
            >
              <Select
                mode={
                  SuperAdminRoleId === form1?.getFieldValue().roleId
                    ? "multiple"
                    : "single"
                }
                onChange={handleCountryChange}
                placeholder="Select Countries"
              >
                {countriesList?.map((country) => (
                  <Option key={country._id} value={country._id}>
                    {country.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            {/* Show State and Location only if India is selected */}
            {selectedCountries.includes(indiaId) && (
              <>
                <Form.Item
                  label="State"
                  name="state"
                  rules={[
                    { required: true, message: "Please select the state!" },
                  ]}
                >
                  <Select
                    showSearch
                    filterOption={(input, option) =>
                      option.children
                        .toLowerCase()
                        .includes(input.toLowerCase())
                    }
                    placeholder="Select State"
                  >
                    {indianState?.map((state) => (
                      <Option key={state} value={state}>
                        {state}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
                <Form.Item
                  label="Location"
                  name="location"
                  rules={[
                    { required: true, message: "Please enter the location!" },
                  ]}
                >
                  <Input placeholder="Enter Location" />
                </Form.Item>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 my-6">
            <p className="text-base font-medium text-[#161616]">Role Detail</p>
            <p className="border-b basis-4/6"></p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              label="Designation"
              name="designationId"
              rules={[
                { required: true, message: "Please select designation!" },
              ]}
            >
              <Select
                placeholder="Select Designation"
                onChange={handleDesignationChange}
                dropdownRender={(menu) => (
                  <>
                    {menu}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      <Button
                        type="link"
                        style={{
                          color: "#3E3EF7",
                          borderTop: "1px solid #F2F2F2",
                        }}
                        onClick={openModal}
                      >
                        + Add Designation
                      </Button>
                    </div>
                  </>
                )}
              >
                {designations?.map((designation) => (
                  <Option key={designation?._id} value={designation?._id}>
                    {designation?.name} (Grade: {designation?.grade})
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              label="Service Line"
              name="serviceIds"
              rules={[
                { required: true, message: "Please select service line!" },
              ]}
            >
              <Select placeholder="Select Service Line" mode="multiple">
                {serviceByCountry?.map((service) => (
                  <Option key={service?.id} value={service.id}>
                    {formatString(service?.name)}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            {DesignationId !== form1.getFieldValue()?.designationId && (
              <Form.Item
                rules={[
                  {
                    required: true,
                    message: "Please select Reporting Manager!",
                  },
                ]}
                label="Reporting Manager"
                name="reportingManagerId"
              >
                <Select
                  // mode="multiple"
                  onChange={(e) => {
                    handleManagerSelect(e);
                  }}
                  placeholder="Select Reporting Manager"
                  labelInValue // Enable labelInValue to control displayed value
                  optionLabelProp="label" // Use the `label` prop to display only the name
                >
                  {reportingManager?.map((data) => (
                    <Option key={data.id} value={data.id} label={data.name}>
                      <div className="flex-grow p-2">
                        <p className="font-medium py-[6px] px-2 text-[#6F6FF7] text-xs w-fit bg-[#F6F6FF] border-[#C6C6F7] border rounded">
                          {data.designation}
                        </p>
                        <p className="font-normal">{data.name}</p>
                        <p className="text-xs text-[#898384]">
                          Country:{" "}
                          {data.countries
                            ? data.countries
                                ?.map(
                                  (data) => CONSTANTS[data.name] || data.name
                                )
                                .join(", ")
                            : "N/A"}{" "}
                          | Service Line:{" "}
                          {data.service
                            ? data.service
                                ?.map(
                                  (data) => CONSTANTS[data.name] || data.name
                                )
                                .join(", ")
                            : "N/A"}
                        </p>
                      </div>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            )}

            <Form.Item label="Reporting Team" name="reportingTeam">
              <Select
                mode="multiple"
                onChange={(e) =>
                  setReportingTeamId(e?.map((data) => data.value))
                }
                placeholder="Select Team"
                labelInValue // Enable labelInValue to control displayed value
                optionLabelProp="label" // Use the `label` prop to display only the name
                defaultValue={
                  isEdit && data?.reportingTeam
                    ? data.reportingTeam?.map((team) => ({
                        label: team.name, // Display the name
                        value: team._id, // Use the ID as the value
                      }))
                    : []
                }
              >
                {reportingTeam?.map((data) => (
                  <Option key={data.id} value={data.id} label={data.name}>
                    <div className="flex-grow p-2">
                      <p className="font-medium py-[6px] px-2 text-[#6F6FF7] text-xs w-fit bg-[#F6F6FF] border-[#C6C6F7] border rounded">
                        {data.designation}
                      </p>
                      <p className="font-normal">{data.name}</p>
                      <p className="text-xs text-[#898384]">
                        Country:{" "}
                        {data.countries
                          ? data.countries
                              ?.map((data) => CONSTANTS[data.name] || data.name)
                              .join(", ")
                          : "N/A"}{" "}
                        | Service Line:{" "}
                        {data.service
                          ? data.service
                              ?.map((data) => CONSTANTS[data.name] || data.name)
                              .join(", ")
                          : "N/A"}
                      </p>
                    </div>
                  </Option>
                ))}
              </Select>
            </Form.Item>

            {role === RoleId && (
              <Form.Item
                label="Profit Share"
                name="profitShare"
                rules={[
                  {
                    required: true,
                    message: "Please select profit share!",
                  },
                ]}
              >
                <Select
                  placeholder="Select Percentage Share"
                  onChange={handleProfitShareChange}
                >
                  {/* <Option value="hourlyRate">Rate/hrs</Option> */}
                  <Option value="percentageShare">Percentage Share</Option>
                </Select>
              </Form.Item>
            )}

            {/* {role === RoleId && profitShareValue === "hourlyRate" && (
              <Form.Item
                label="Rate/hrs"
                name="hourlyRate"
                rules={[{ required: true, message: "Please enter the value!" }]}
              >
                <Input placeholder="Enter Value" type="number" />
              </Form.Item>
            )} */}

            {role === RoleId && profitShareValue === "percentageShare" && (
              <Form.Item
                label="Percentage Share"
                name="percentageShare"
                rules={[
                  {
                    required: true,
                    message: "Please select percentage share!",
                  },
                ]}
              >
                <Select placeholder="Select Percentage Share">
                  <Option value="25">25%</Option>
                  <Option value="50">50%</Option>
                  <Option value="75">75%</Option>
                </Select>
              </Form.Item>
            )}

            {/* {role === RoleId && (
              <Form.Item
                label="Rate/hrs"
                name="hourlyRate"
                rules={[{ required: true, message: "Please enter the value!" }]}
              >
                <Input placeholder="Enter Value" type="number" />
              </Form.Item>
            )}
            {form1?.getFieldValue()?.roleId === RoleId && (
              <Form.Item
                label="Percentage Share"
                name="percentageShare"
                rules={[
                  {
                    required: true,
                    message: "Please select percentage share!",
                  },
                ]}
              >
                <Select placeholder="Select Percentage Share">
                  <Option value="25">25%</Option>
                  <Option value="50">50%</Option>
                  <Option value="75">75%</Option>
                </Select>
              </Form.Item>
            )} */}
          </div>
        </Form>
      ),
    },
    {
      title: "Right Detail",
      content: (
        <Form form={form2} className="flex flex-col" layout="vertical">
          <Form.Item>
            <div className="space-y-3">
              <div className="border  p-4 rounded-lg">
                <Checkbox
                  value="all"
                  checked={rights?.length === permissions?.length}
                  onChange={onSelectAll}
                >
                  Select All
                </Checkbox>
              </div>
              {permissions?.map((option, index) => (
                <div
                  key={index}
                  className="border p-4 rounded-lg flex items-center"
                >
                  <Checkbox
                    value={option?.toUpperCase()}
                    checked={rights.includes(option)}
                    onChange={(e) => {
                      const newRights = e.target.checked
                        ? [...rights, option]
                        : rights?.filter((right) => right !== option);
                      setRights(newRights);
                    }}
                  >
                    {option?.replace(/_/g, " ")}
                  </Checkbox>
                </div>
              ))}
            </div>
          </Form.Item>
        </Form>
      ),
    },
  ];

  return (
    <div>
      <DynamicModal
        isOpen={isDynamicModalVisible}
        onClose={handleCloseModal}
        title="User Onboarded Successfully"
        message="Login credentials have been emailed, and the user can now log in."
        user={stepData?.name ? stepData?.name : "N/A"}
        heading={" account created successfully!"}
        icon={SuccessIcon}
      />
      <DynamicModal
        isOpen={isEditModalVisible}
        onClose={handleCloseModal}
        title="User Edited Successfully"
        message=""
        user={stepData?.name ? stepData?.name : "N/A"}
        heading={"'s profile has been updated successfully."}
        icon={SuccessIcon}
      />

      <Steps current={current}>
        {steps?.map((item, index) => (
          <Step key={index} title={item.title} />
        ))}
      </Steps>
      <div style={{ marginTop: 20 }}>{steps[current].content}</div>
      <div
        style={{ marginTop: 20 }}
        className="grid grid-cols-2 gap-x-3 items-center justify-center"
      >
        {current > 0 && (
          <Button
            onClick={prev}
            style={{
              border: "1px solid #3E3EF7",
              color: "#3E3EF7",
              padding: "12px 16px",
            }}
          >
            No, Go Back
          </Button>
        )}
        {current === 0 && (
          <Button
            onClick={() => {
              closeAddAdminDrawer();
              form1.resetFields();
              form2.resetFields();
            }}
            style={{
              border: "1px solid #3E3EF7",
              color: "#3E3EF7",
              padding: "12px 16px",
            }}
          >
            No, Go Back
          </Button>
        )}
        {current < steps.length - 1 && (
          <Button
            type="primary"
            onClick={next}
            style={{
              background: "#3E3EF7",
              padding: "12px 16px",
            }}
          >
            Yes, Confirm
          </Button>
        )}
        {current === steps.length - 1 && (
          <Button
            type="primary"
            onClick={(e) => {
              if (isEdit) {
                onEdit(e);
              } else {
                onSubmit(e);
              }
            }}
            style={{
              background: "#3E3EF7",
              padding: "12px 16px",
            }}
          >
            Yes, Confirm
          </Button>
        )}
      </div>

      {/* Modal for Adding Designation */}
      <Modal
        title="Add New Designation"
        open={isModalVisible}
        onCancel={closeModal}
        footer={
          <div className="grid grid-cols-2 gap-4">
            <Button
              key="cancel"
              onClick={closeModal}
              style={{
                textAlign: "center",
                border: "1px solid #3E3EF7",
                color: "#3E3EF7",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              No, Go Back
            </Button>
            <Button
              key="submit"
              type="primary"
              onClick={addDesignation}
              style={{
                textAlign: "center",
                color: "white",
                backgroundColor: "#3E3EF7",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              Add Designation
            </Button>
          </div>
        }
      >
        <Form form={form3} layout="vertical">
          <Form.Item
            label="Designation Name"
            name="designationName"
            rules={[
              { required: true, message: "Please enter a designation name!" },
            ]}
          >
            <Input placeholder="Enter designation name" />
          </Form.Item>
          <Form.Item
            label="Grade"
            name="grade"
            rules={[{ required: true, message: "Please enter the grade!" }]}
          >
            <Input placeholder="Enter grade" type="number" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AddAdmin;

import { Button, Collapse, Avatar } from "antd";
import { DownOutlined, UpOutlined, UserOutlined } from "@ant-design/icons";
import FeedbackAndNotes from "./FeedbackAndNotes";
import AboutThisContact from "./AboutThisContact";
import LeadSummary from "./LeadSummary";
import { useState } from "react";
import GeneratePayment from "../GeneratePayment/GeneratePayment";
import { useSelector } from "react-redux";
import { hasPermission } from "../../../utils/hasPermission";
import NewLeadTimeline from "./NewLeadTimeline";
import LeadPayment from "../../WIPLeads/LeadPayment/LeadPayment";

export default function LeadDetail({ leadDetailObj, userDetails }) {
  const [visibleGeneratePayment, setVisibleGeneratePayment] = useState(false);
  const { user, role } = useSelector((state) => state.auth);


  const handleGeneratePayment = () => {
    setVisibleGeneratePayment(true);
  };

  const { transition } = leadDetailObj ?? {};
  const { contact } = leadDetailObj ?? {};

  const items = [
    {
      key: "4",
      label: "Timeline",
      children: (
        <NewLeadTimeline leadData={userDetails} transition={transition} />
      ),
    },
    {
      key: "1",
      label: "Chat",
      children: (
        <FeedbackAndNotes leadData={userDetails} transition={transition} />
      ),
    },
    ...(hasPermission(user.permissions, "call")
      ? [
          {
            key: "2",
            label: "About this Contact",
            children: (
              <AboutThisContact userDetails={userDetails} contact={contact} />
            ),
          },
        ]
      : []),
    {
      key: "3",
      label: "Lead Summary",
      children: <LeadSummary leadSummary={userDetails} />,
    },
    {
      key: "5",
      label: "Payments",
      children: (
        <LeadPayment leadData={userDetails} />
      ),
    },
  ];
  return (
    <div>
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center justify-between">
          <Avatar
            style={{
              backgroundColor: "#87d068",
            }}
            icon={<UserOutlined />}
          />
          <div className="ml-4 text-lg font-semibold">
            {userDetails?.createdBy?.fullName}
          </div>
        </div>
        {(role === "Super Admin" || role === "Admin") && (
          <Button type="primary" onClick={handleGeneratePayment}>
            Generate
          </Button>
        )}
      </div>

      <Collapse
        items={items}
        bordered={false}
        defaultActiveKey={["4"]}
        expandIcon={({ isActive }) =>
          isActive ? (
            <DownOutlined className="text-blue-600" />
          ) : (
            <UpOutlined className="text-blue-600" />
          )
        }
        expandIconPosition="end"
      />
      <GeneratePayment
        leadData={leadDetailObj}
        visibleGeneratePayment={visibleGeneratePayment}
        setVisibleGeneratePayment={setVisibleGeneratePayment}
      />
    </div>
  );
}

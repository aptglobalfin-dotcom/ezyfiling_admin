import React, { useEffect } from "react";
import { Button, Typography, message } from "antd";

const { Title, Paragraph } = Typography;

const OfflinePage = () => {
  useEffect(() => {
    if (navigator.onLine) {
      window.location.reload();
    } else {
      message.error("Still offline. Please check your internet connection.");
    }
  }, [navigator.onLine]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        textAlign: "center",
        backgroundColor: "#f0f2f5",
      }}
    >
      <Title level={2}>You are Offline</Title>
      <Paragraph>
        It looks like you've lost your internet connection. Please check your
        network and try again.
      </Paragraph>
      <Button type="primary">Retry Connection</Button>
    </div>
  );
};

export default OfflinePage;

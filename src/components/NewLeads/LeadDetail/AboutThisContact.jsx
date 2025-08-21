import React from 'react';
import { MailOutlined, PhoneOutlined, EnvironmentOutlined, UserOutlined } from '@ant-design/icons';
import { Typography } from 'antd';

const { Text } = Typography;

export default function AboutThisContact({ userDetails }) {

    return (
        <div className="border border-gray-200 rounded-lg p-6 max-w-lg bg-white">
            <h3 className="text-lg font-semibold mb-6">About this Contact</h3>
            
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                    <MailOutlined className="text-gray-500 mr-4 text-lg" />
                    <span className="text-gray-600 flex-1">Email Id</span>
                </div>
                <div className="flex items-center">
                    <Text copyable={{ text: userDetails?.createdBy?.email || "" }}>{userDetails?.createdBy?.email || "N/A"}</Text>
                </div>
            </div>
            
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                    <PhoneOutlined className="text-gray-500 mr-4 text-lg" />
                    <span className="text-gray-600 flex-1">Mobile Number</span>
                </div>
                <div className="flex items-center">
                    <Text copyable={{ text: userDetails?.createdBy?.phone || "" }}>{userDetails?.createdBy?.phone || "N/A"}</Text>
                </div>
            </div>
            
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                    <EnvironmentOutlined className="text-gray-500 mr-4 text-lg" />
                    <span className="text-gray-600 flex-1">City</span>
                </div>
                <span className="font-medium">{userDetails?.createdBy?.city  || "N/A"}</span>
            </div>
            
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <UserOutlined className="text-gray-500 mr-4 text-lg" />
                    <span className="text-gray-600 flex-1">Enquiry Id</span>
                </div>
                <span className="font-medium">{userDetails?._id || "N/A"}</span>
            </div>
        </div>
    );
}

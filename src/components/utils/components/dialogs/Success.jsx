import React from 'react';
import { CheckOutlined } from '@ant-design/icons';
const SuccessPopup = ({ onSuccess, onCancel, message, isShowActionButtons = true }) => {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50"
         style={{zIndex:1000}}
        >
            <div className="relative bg-white rounded-lg w-80">
                <button
                    onClick={onCancel}
                    className="absolute top-3 right-6 text-xl text-gray-600 hover:text-gray-800 " // Added pr-4 for more padding
                    style={{ zIndex: 10 }}
                >
                    &times; {/* Cross symbol to close popup */}
                </button>

                <div class="w-full border-t border-gray-300 mt-12"></div>

                <div className="mt-2 text-center p-6 pr-8">
                    <div className="relative w-16 h-16 rounded-full mx-auto mb-4">
                        <div className="absolute top-0 left-0 w-8 h-16 bg-[#57D9AD] rounded-l-full"></div>

                        <div className="absolute top-0 right-0 w-8 h-16 bg-[#26BFA6] rounded-r-full"></div>

                        <div className="flex items-center justify-center w-full h-full text-white relative z-10">
                            <CheckOutlined style={{ fontSize: '50px' }} />
                        </div>
                    </div>
                    <h3 className="text-[16px] break-words font-normal text-[#0A0A0B] leading-[24px] text-center mb-4 font-poppins">
                        {message}
                    </h3>
                </div>
                {isShowActionButtons && (<div className="flex justify-center space-x-4 mt-2 mb-4">
                    <button
                        onClick={onCancel}
                        className="px-6 py-2 text-[#3E3EF7] border border-[#3E3EF7] bg-white rounded-md hover:bg-gray-100"
                    >
                        No, Go Back
                    </button>

                    <button
                        onClick={onSuccess}
                        className="px-6 py-2 text-white bg-[#357F2F] border border-[#357F2F] rounded-md hover:opacity-75"
                    >
                        Approve
                    </button>
                </div>)}
            </div>
        </div>
    );
};

export default SuccessPopup;

import React from "react";
import { Breadcrumb } from "antd";
import { Link, useLocation } from "react-router-dom";

const BreadCrumb = () => {
  const location = useLocation();

  const pathSnippets = location.pathname.split("/")?.filter((i) => i);

  const breadcrumbItems = pathSnippets?.map((_, index) => {
    const url = `/${pathSnippets.slice(0, index + 1).join("/")}`;
    const isLast = index === pathSnippets.length - 1;

    return (
      <Breadcrumb.Item key={url}>
        {isLast ? (
          <span className="text-[#3E3EF7] text-lg font-poppins leading-[24px]">{_}</span>
        ) : (
          <Link className="text-[#898384] text-lg font-poppins leading-[24px]" to={url}>
            {_}
          </Link>
        )}
      </Breadcrumb.Item>
    );
  });

  const homeBreadcrumb = (
    <Breadcrumb.Item key="home">
      <Link className="text-[#898384] text-lg font-poppins leading-[24px]" to="/ticket-management">
        Home
      </Link>
    </Breadcrumb.Item>
  );

  return (
    <Breadcrumb separator=" / ">
      {homeBreadcrumb}
      {breadcrumbItems}
    </Breadcrumb>
  );
};

export default BreadCrumb;

"use client";

import { Splitter } from "@/components/common/Splitter";
import { RequestBuilder } from "@/components/request/RequestBuilder";
import { RequestTabs } from "@/components/request/RequestTabs";
import { ResponseViewer } from "@/components/response/ResponseViewer";

export default function DashboardPage() {
  return (
    <div className="flex h-full flex-col">
      <RequestTabs />
      <Splitter direction="vertical" defaultSplit={58}>
        <Splitter.Panel minPercent={25}>
          <RequestBuilder />
        </Splitter.Panel>
        <Splitter.Panel minPercent={15}>
          <ResponseViewer />
        </Splitter.Panel>
      </Splitter>
    </div>
  );
}

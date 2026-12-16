(function (global) {
  const FORM_URL =
    "https://docs.google.com/forms/d/e/1FAIpQLSdiHOAf1NL4bAukZwM1fRtJAvFNm1gGu_mZpqRmgmWUSPx1Rw/formResponse";

  const ENTRY = {
    Month:        "entry.904607426",
    ToolID:       "entry.1182641711",
    ToolName:     "entry.1723927875",
    OwnerTag:     "entry.1227566478",
    EventType:    "entry.369205312",
    RecordCount:  "entry.601458910",
    Unit:         "entry.1918886358",
    SavedMinutes: "entry.267670420",
    UserId:       "entry.1541976496"
  };

  const TOOLS = {
    T01: { name: "SAP ↔️ Supplier Packing List Integrator", owner: "Rachel",        unit: "rows",       minsPerUnit: 0.5 },
    T02: { name: "SAP Remark Generator",                    owner: "Rachel, Karly", unit: "remarks",    minsPerUnit: 1.0 },
    T03: { name: "Container Manifest Sanitizer",            owner: "Irene",         unit: "rows",       minsPerUnit: 0.3 },
    T04: { name: "Shipping & Shipmark Generator",           owner: "Irene",         unit: "vendors",    minsPerUnit: 3.0 },
    T05: { name: "Container Volume -> Docs",                owner: "Irene",         unit: "containers", minsPerUnit: 2.0 },
    T06: { name: "PDF Editor",                              owner: "General",       unit: "pages",      minsPerUnit: 0.5 },
    T07: { name: "PDF OCR",                                 owner: "General",       unit: "pages",      minsPerUnit: 2.0 },
    T08: { name: "LOT Customs Packing list tool",           owner: "Jackie",        unit: "rows",       minsPerUnit: 0.5 },
    T09: { name: "Warehouse Loading & Scan Check Generator", owner: "Warehouse", unit: "items", minsPerUnit: 0.5 }
  };

  function getAnonUserId() {
    let id = localStorage.getItem("ss_tool_uid");
    if (!id) {
      id = "u_" + (crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10));
      localStorage.setItem("ss_tool_uid", id);
    }
    return id;
  }

  function getCurrentMonth() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }

  function send(toolId, eventType, recordCount = 0) {
    const tool = TOOLS[toolId];
    if (!tool) return;

    const count = Number(recordCount) || 0;
    const savedMinutes =
      eventType === "complete" ? Math.round(count * tool.minsPerUnit * 10) / 10 : 0;

    const params = new URLSearchParams();
    params.append(ENTRY.Month, getCurrentMonth());
    params.append(ENTRY.ToolID, toolId);
    params.append(ENTRY.ToolName, tool.name);
    params.append(ENTRY.OwnerTag, tool.owner);
    params.append(ENTRY.EventType, eventType);
    params.append(ENTRY.RecordCount, String(count));
    params.append(ENTRY.Unit, tool.unit);
    params.append(ENTRY.SavedMinutes, String(savedMinutes));
    params.append(ENTRY.UserId, getAnonUserId());

    try {
      fetch(FORM_URL, {
        method: "POST",
        mode: "no-cors",
        keepalive: true, // 就算同事即刻關分頁或跳轉都唔會中斷傳送
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: params.toString()
      });
    } catch (_) {}
  }

  global.SSTracker = {
    open: (toolId) => send(toolId, "open", 0),
    complete: (toolId, recordCount = 1) => send(toolId, "complete", recordCount)
  };
})(window);

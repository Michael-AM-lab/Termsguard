import { detectDocuments } from "./detector";
import type { ScanRequest, ScanResponse } from "../types";

chrome.runtime.onMessage.addListener(
  (message: ScanRequest, _sender, sendResponse) => {
    if (message?.type === "SCAN_PAGE") {
      const response: ScanResponse = {
        documents: detectDocuments(),
        pageUrl: window.location.href,
      };
      sendResponse(response);
    }
  }
);
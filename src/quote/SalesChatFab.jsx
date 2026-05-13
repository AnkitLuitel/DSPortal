import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
// import Fab from "@mui/material/Fab";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
// import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import chatAgentImage from "../_images/chat-agent-image.jpg";

import { applyFive9WidgetClass, buildFive9SalesChatConfig } from "../help/chat";

const CHAT_OPENING_CLASS = "sales-chat-opening";

function openFive9Chat(config, attempt = 0) {
  const five9 = window.Five9SocialWidget;

  if (!five9) {
    return;
  }

  const maximizeButton = document.getElementById("five9-maximize-button");
  applyFive9WidgetClass();
  if (maximizeButton) {
    maximizeButton.click();
    return;
  }

  if (attempt === 0) {
    try {
      five9.removeWidget();
    } catch (error) {
      console.log("Error removing existing Five9 widget:", error);
    }
    five9.addWidget(config);
    applyFive9WidgetClass();
  }

  if (attempt < 10) {
    window.setTimeout(() => openFive9Chat(config, attempt + 1), 150);
  }
}

function isElementVisible(element) {
  if (!element) {
    return false;
  }

  const style = window.getComputedStyle(element);
  if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) {
    return false;
  }

  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function isFive9ChatExpanded() {
  const minimizeButton = document.getElementById("five9-minimize-button") ||
    document.querySelector(".five9-minimize-button");
  const maximizeButton = document.getElementById("five9-maximize-button") ||
    document.querySelector(".five9-maximize-button");
  const widgetFrame = document.querySelector('iframe[src*="five9.com"]');

  if (!widgetFrame || !isElementVisible(widgetFrame)) {
    return false;
  }

  const hasVisibleMinimize = isElementVisible(minimizeButton);
  const hasVisibleMaximize = isElementVisible(maximizeButton);

  if (hasVisibleMinimize) {
    return true;
  }

  if (hasVisibleMaximize) {
    return false;
  }

  return true;
}

function triggerFive9OpenAnimation() {
  document.body.classList.add(CHAT_OPENING_CLASS);
  window.setTimeout(() => {
    document.body.classList.remove(CHAT_OPENING_CLASS);
  }, 420);
}

const SalesChatFab = ({ clientName, clientId }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { i18n, t } = useTranslation();
  const [chatOpen, setChatOpen] = useState(false);
  const isOpeningRef = useRef(false);
  const openingTimeoutRef = useRef(null);

  const startOpeningLock = () => {
    isOpeningRef.current = true;
    if (openingTimeoutRef.current) {
      window.clearTimeout(openingTimeoutRef.current);
    }
    openingTimeoutRef.current = window.setTimeout(() => {
      isOpeningRef.current = false;
      setChatOpen(isFive9ChatExpanded());
    }, 4000);
  };

  const clearOpeningLock = () => {
    isOpeningRef.current = false;
    if (openingTimeoutRef.current) {
      window.clearTimeout(openingTimeoutRef.current);
      openingTimeoutRef.current = null;
    }
  };

  const handleOpenChat = () => {
    const chatConfig = buildFive9SalesChatConfig({
      name: clientName,
      email: "",
      clientId: clientId ? String(clientId) : "",
      page: "Client Enrollment",
      userLocale: i18n.language?.startsWith("es") ? "es" : "en-US",
    });

    startOpeningLock();
    setChatOpen(true);
    triggerFive9OpenAnimation();
    openFive9Chat(chatConfig);
  };

  useEffect(() => {
    const syncChatState = () => {
      const isExpanded = isFive9ChatExpanded();
      if (isExpanded) {
        clearOpeningLock();
        setChatOpen(true);
        return;
      }

      if (!isOpeningRef.current) {
        setChatOpen(false);
      }
    };

    const handleDocumentClick = (event) => {
      const targetElement = event.target;
      if (!(targetElement instanceof Element)) {
        return;
      }

      const minimizeClicked = targetElement.closest(
        "#five9-minimize-button, .five9-minimize-button"
      );
      const closeClicked = targetElement.closest(
        "#five9-close-button, .five9-close-button"
      );

      if (minimizeClicked || closeClicked) {
        window.setTimeout(() => {
          clearOpeningLock();
          setChatOpen(false);
        }, 0);
        return;
      }

      const maximizeClicked = targetElement.closest(
        "#five9-maximize-button, .five9-maximize-button"
      );
      if (maximizeClicked) {
        window.setTimeout(() => {
          startOpeningLock();
          setChatOpen(true);
          triggerFive9OpenAnimation();
        }, 0);
      }
    };

    syncChatState();
    const mutationObserver = new MutationObserver(syncChatState);
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"],
    });
    const statePoller = window.setInterval(syncChatState, 500);
    document.addEventListener("click", handleDocumentClick, true);

    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      mutationObserver.disconnect();
      window.clearInterval(statePoller);
      clearOpeningLock();
    };
  }, []);

  return (
    // <Fab
    //   variant="extended"
    //   onClick={handleOpenChat}
    //   sx={{
    //     position: "fixed",
    //     right: isMobile ? 16 : 24,
    //     bottom: isMobile ? 16 : 24,
    //     zIndex: (muiTheme) => muiTheme.zIndex.tooltip + 1,
    //     background: "#1c355e",
    //     color: "white",
    //     textTransform: "capitalize",
    //     minHeight: isMobile ? 52 : 56,
    //     paddingX: isMobile ? 2 : 2.5,
    //     "&:hover": {
    //       background: "#15305a",
    //     },
    //   }}
    // >
    //   <QuestionAnswerIcon sx={{ mr: 1 }} />
    //   {t("profile.chat")}
    // </Fab>

    <div
      style={{
        position: "fixed",
        right: "20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 9999,
        cursor: "pointer",
        bottom: isMobile ? "40px" : "20px",
        opacity: chatOpen ? 0 : 1,
        transform: chatOpen ? "translateY(16px) scale(0.92)" : "translateY(0) scale(1)",
        visibility: chatOpen ? "hidden" : "visible",
        pointerEvents: chatOpen ? "none" : "auto",
        transition: chatOpen
          ? "opacity 220ms ease, transform 260ms ease, visibility 0ms linear 220ms"
          : "opacity 220ms ease, transform 260ms ease, visibility 0ms linear 0ms",
      }}
      onClick={handleOpenChat}
    >
      {/* Circle Image Button */}
      <div
        style={{
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          overflow: "hidden",
          boxShadow: "0 6px 16px rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#1A365E",
        }}
      >
        <img
          src={chatAgentImage}
          alt="chat"
          style={{
            width: "85%",
            height: "85%",
            objectFit: "cover",
            display: "block",
            borderRadius: "50%",
          }}
        />
      </div>

      <div
        style={{
          marginTop: "-5px",
          fontSize: "12px",
          fontWeight: "500",
          color: "#fff",
          background: "#1A365E",
          padding: "3px 8px",
          borderRadius: "12px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          whiteSpace: "nowrap",
        }}
      >
        {t("profile.getExpertHelp")}
      </div>
    </div>
  );
};

SalesChatFab.propTypes = {
  clientId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  clientName: PropTypes.string,
};

export default SalesChatFab;

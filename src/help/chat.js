export const FIVE9_CHAT_WIDGET_CLASS = "five9-chat-widget-data";

function addWidgetClass(node) {
  if (node?.classList) {
    node.classList.add(FIVE9_CHAT_WIDGET_CLASS);
  }
}

export function applyFive9WidgetClass() {
  const maximizeButton = document.getElementById("five9-maximize-button");
  const widgetFrame = document.querySelector('iframe[src*="five9.com"]');
  const candidates = [maximizeButton, maximizeButton?.parentElement, widgetFrame, widgetFrame?.parentElement];

  candidates.forEach((node) => {
    let currentNode = node;
    let levels = 0;

    while (currentNode && levels < 4) {
      addWidgetClass(currentNode);
      currentNode = currentNode.parentElement;
      levels += 1;
    }
  });

  return Boolean(maximizeButton || widgetFrame);
}

const five9chatConfig = {
  type: "chat",
  rootUrl: "https://app.five9.com/consoles/",
  tenant: "LMG Holdings",
  title: "LifeSafer Service Chat",
  profiles: "Service Chat",
  profileLabel: "",
  showProfiles: false,
  autostart: true,
  surveyOptions: { showComment: true, requireComment: false },
  playSoundOnMessage: true,
  allowCustomerToControlSoundPlay: false,
  showEmailButton: false,
  useBusinessHours: true,
  hideDuringAfterHours: false,
  showPrintButton: false,
  allowUsabililtyMenu: false,
  enableCallback: false,
  customClass: FIVE9_CHAT_WIDGET_CLASS,
  customCssClass: FIVE9_CHAT_WIDGET_CLASS,
  theme: "https://www.lifesafer.com/wp-content/themes/lifesafer/css/five9.css",
  logo: "https://www.lifesafer.com/wp-content/uploads/2020/03/lifesafer-logo@2x.png",
  fields: {
    name: {
      value: "",
      show: true,
      label: "Name",
    },
    email: {
      value: "",
      show: true,
      label: "Email",
    },
    phoneNumber: {
      value: "",
      show: true,
      label: "Phone Number",
    },
    existingCustomer: {
      value: "",
      show: true,
      label: "Are you an existing customer?",
    },
  },
};

export function buildFive9SalesChatConfig({
  name = "",
  clientId = "",
  page = "Client Enrollment",
  userLocale = "en-US",
} = {}) {
  return {
    rootUrl: "https://app.five9.com/consoles/",
    type: "chat",
    title: "LifeSafer Sales Chat",
    tenant: "LMG Holdings",
    profiles: "Price Shopping Sales Chat",
    showProfiles: true,
    autostart: true,
    theme:
      "https://www.lifesafer.com/wp-content/cache/perfmatters/www.lifesafer.com/css/front.used.css?ver=1774300975",
    logo:
      "https://www.lifesafer.com/wp-content/themes/lifesafer-2022/assets/img/lifesafer-logo-new.png.webp",
    surveyOptions: {
      showComment: true,
      requireComment: false,
    },
    customClass: FIVE9_CHAT_WIDGET_CLASS,
    customCssClass: FIVE9_CHAT_WIDGET_CLASS,
    fields: {
      name: {
        value: name,
        show: false,
        label: "Name",
      },
      email: {
        value: "",
        show: false,
        label: "",
      },
      ClientID: {
        value: clientId,
        show: false,
        label: "Client ID",
        required: false,
      },
      Page: {
        value: page,
        show: false,
        label: "Page",
        required: false,
      },
      UserLocale: {
        value: userLocale,
        show: false,
      },
    },
    playSoundOnMessage: true,
    allowCustomerToControlSoundPlay: false,
    showEmailButton: true,
    hideDuringAfterHours: false,
    useBusinessHours: false,
    showPrintButton: false,
    allowUsabilityMenu: false,
    enableCallback: false,
    callbackList: "",
    allowRequestLiveAgent: false,
  };
}

export default five9chatConfig;

import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import {
  getIsClickAndGoClient,
  getClickAndGoClientVehicles,
} from "../_api/profileApi";
import {
  loadAccountHistory,
  unloadAccountHistory,
  createPayment,
  loadInvoice,
  resetInvoice,
  loadPaymentMethod,
  deletePaymentMethod,
  savePaymentMethod,
} from "../_redux/actions/paymentActions";
import { loadNotifications } from "../_redux/actions/notificationActions";
import { loadNextPayment } from "../_redux/actions/dashboardActions";
import { loadProfile } from "../_redux/actions/profileActions";
import { loadDevices } from "../_redux/actions/deviceActions";
import { loadVehicle } from "../_redux/actions/vehicleActions";

import { PageLoader } from "@/_components";
import PaymentMethods from "./paymentMethods/PaymentMethods";
import AccountInformation from "./accountInfo/AccountInformation";
import MakeAPayment from "./accountInfo/MakeAPayment";
import UpsertPaymentMethod from "./paymentMethods/UpsertPaymentMethod";
import MakeClickandGoPayment from "./makePayment/MakeClickandGoPayment";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import {
  TabPanel,
  a11yProps,
} from "../_helpers/customMUI";
import withStyles from "@mui/styles/withStyles";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";

import AssessmentIcon from "@mui/icons-material/Assessment";
import PriceCheckIcon from "@mui/icons-material/PriceCheck";
import CreditCard from "@mui/icons-material/CreditCard";

const useStyles = makeStyles((theme) => ({
  root: { flexGrow: 1 },
  toolbar: theme.mixins.toolbar,
  tabBar: { backgroundColor: theme.palette.background.paper },
  tabHeader: {
    [theme.breakpoints.up("sm")]: { width: 240 },
    [theme.breakpoints.only("sm")]: { width: 200 },
    [theme.breakpoints.down("sm")]: { width: 105 },
  },
}));


const StyledTabs = withStyles({
  root: { borderBottom: "1px solid #e8e8e8" },
  indicator: { backgroundColor: "#76bc21" },
})(Tabs);

const StyledTab = withStyles((theme) => ({
  root: {
    textTransform: "none", //This removes the all caps default state
    [theme.breakpoints.up("lg")]: { width: 240 },
    [theme.breakpoints.down("lg")]: { width: "default" },
    fontWeight: theme.typography.fontWeightRegular,
    "&$selected": {
      color: "#76bc21",
      fontWeight: theme.typography.fontWeightMedium,
    },
  },
  selected: {},
}))((props) => <Tab {...props} />);


function PaymentPage({
  history,
  notifications,
  onNotificationsUpdate,
  loadNotifications,
  accountHistory,
  createPayment,
  invoice,
  paymentMethod,
  paymentTab,
  paymentTabChange,
  loadAccountHistory,
  unloadAccountHistory,
  loadInvoice,
  resetInvoice,
  loadPaymentMethod,
  deletePaymentMethod,
  savePaymentMethod,
  nextPayment,
  loadNextPayment,
  profile,
  devices,
  vehicle,
  loadProfile,
  loadDevices,
  loadVehicle,
  ...props
}) {
  const classes = useStyles();
  const [value, setValue] = useState(paymentTab);
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const isMountedRef = useRef(null);
  const [editPage, setEditPage] = useState("");
  const [editItems, setEditItems] = useState();
  const [balance, setBalance] = useState();
  const [balanceReady, setBalanceReady] = useState(false);
  const [alertNotice, setAlertNotice] = useState(false);
  const [hasCard, setHasCard] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const { t } = useTranslation();
  const [clickNewCard, setClickNewCard] = useState(false);
  const [isClickAndGoClient, setIsClickAndGoClient] = useState(false);
   const countryCode = sessionStorage.getItem("LSCountryCode");

  document.title = "LifeSafer - Payments";

  useEffect(() => {
    isMountedRef.current = true;

    if (isMountedRef.current) {
      loadAccountHistory(user.clientID).catch((error) => {
        console.log("Loading account history failed! " + error);
      });

      getIsClickAndGoClient(user.clientID)
        .then((result) => {
          setIsClickAndGoClient(result.isClickAndGo);
        })
        .catch((error) => {
          console.log("Loading account history failed! " + error);
        });

      getClickAndGoClientVehicles(user.clientID)
        .then((vehicles) => {
          setVehicles(vehicles);
        })
        .catch((error) => {
          console.log("Loading account history failed! " + error);
        });
    }
    if (paymentMethod[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadPaymentMethod(user.clientID).catch((error) => {
          console.log("Loading payment method failed! " + error);
        });
      }
    }
    if (props.location.paymentProps !== undefined) {
      setValue(props.location.paymentProps.tabId);
      paymentTabChange(props.location.paymentProps.tabId);
    }
    if (notifications[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadNotifications().catch((error) => {
          console.log("Loading notifications failed! " + error);
        });
      }
    }
    if (nextPayment[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadNextPayment(user.clientID).catch((error) => {
          console.log("Loading next payment failed! " + error);
        });
      }
    }
    if (profile[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadProfile(user.clientID).catch((error) => {
          console.log("Loading profile failed! " + error);
        });
      }
    }
    if (devices[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadDevices(user.clientID).catch((error) => {
          console.log("Loading devices failed! " + error);
        });
      }
    }
    if (vehicle[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadVehicle(user.clientID, user.userId).catch((error) => {
          console.log("Loading vehicle failed! " + error);
        });
      }
    }
    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    if (notifications[0].CurrentState !== "Undefined") {
      const unread = notifications.filter(
        (x) => x.NotificationStatus === "Unread"
      ).length;
      onNotificationsUpdate(unread);
    }
  }, [notifications]);

  useEffect(() => {
    const paymentInfo = cookies.get("lifesaferPayment");
    if (accountHistory[0].CurrentState === "Reset") {
      loadAccountHistory(user.clientID)
        .then(cookies.remove("lifesaferPayment", { path: "/" }))
        .catch((error) => {
          console.log("Loading account history failed! " + error);
        });
    }
    if (
      accountHistory[0].CurrentState !== "Undefined" &&
      accountHistory[0].CurrentState !== "Reset"
    ) {
      setBalance(accountHistory[0].balance);
      if (isNaN(paymentInfo) === true) {
        setBalanceReady(true);
      } else {
        setBalanceReady(false);
      }
    }
  }, [accountHistory]);

  useEffect(() => {
    if (paymentMethod[0].CurrentState !== "Undefined") {
      let filteredCards = paymentMethod.filter(
        (x) => x.CreditCardStatus === "Active"
      ); //Find the active card (if one)

      if (filteredCards.length === 0) {
        setAlertNotice(true);
      } else {
        setAlertNotice(false);
      }

      let clientCards = paymentMethod.filter(
        (x) => x.CreditCardStatus !== "Deleted"
      );

      if (clientCards.length > 0 && clientCards[0].CurrentState !== "None") {
        setHasCard(true);
      } else {
        setHasCard(false);
      }

      loadNextPayment(user.clientID);
    }
  }, [paymentMethod]);

  useEffect(() => {
    if (invoice[0].CurrentState !== "Undefined") {
      toast.success(t("payments.invoiceDownloaded"));
      let linkSource = `data:application/pdf;base64,${invoice[0].pdfDocument}`;
      let downloadLink = document.createElement("a");
      let fileName = "Invoice_" + invoice[0].invoiceID + ".pdf";

      downloadLink.href = linkSource;
      downloadLink.download = fileName;
      downloadLink.click();

      resetInvoice();
    }
  }, [invoice]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
    paymentTabChange(newValue);
  };

  const onEditChange = (editType, editData) => {
    let editPage = "";
    if (editType === "Add" || editType === "Edit") {
      editPage = "PaymentMethod";
    } else if (hasCard === false) {
      if (user.allowCC === false) {
        toast.error(t("payments.noCCPaymentOption"));
      } else {
        toast.error(t("payments.noCCOnFile"));
      }
    } else {
      editPage = "AccountInformation";
    }

    setEditPage(editPage);
    setEditItems(editData);
  };

  const onEditCancel = () => {
    setEditPage("");
    setClickNewCard(false);
    setEditItems(null);
  };

  //Optimistic delete payment method
  const handleDeletePaymentMethod = async (deleteMethod) => {
    toast.success(t("payments.ccDeleted"));

    let currentData = { CreditCardStatus: "Deleted" };
    let newData = {
      ...deleteMethod[0],
      ...currentData,
    };

    try {
      await deletePaymentMethod(
        newData.recurringPaymentCardID,
        newData,
        paymentMethod.length
      );
    } catch (error) {
      toast.error(t("notifications.updateFailed") + " " + error);
      loadPaymentMethod(user.clientID);
    }
  };

  //Optimistic default payment method update
  const handleDefaultPaymentMethod = async (deselectedCard, selectedCard) => {
    // 3. Update the active statuses
    let inactiveData = { CreditCardStatus: "OnFile" };
    let inactiveCard = {
      ...deselectedCard[0],
      ...inactiveData,
    };
    let activeData = { CreditCardStatus: "Active" };
    let activeCard = {
      ...selectedCard[0],
      ...activeData,
    };
    setAlertNotice(false);

    try {
      await savePaymentMethod(activeCard.recurringPaymentCardID, activeCard);
      if (deselectedCard.length > 0) {
        await savePaymentMethod(
          inactiveCard.recurringPaymentCardID,
          inactiveCard
        );
      }
    } catch (error) {
      toast.error(t("notifications.updateFailed") + " " + error);
      loadPaymentMethod(user.clientID);
    }
  };

  //Optimistic billing days update
  const handleCardUpdate = async (selectedCard, newBillingDays) => {
    let currentData = { billingDays: newBillingDays };
    let newData = {
      ...selectedCard[0],
      ...currentData,
    };

    try {
      await savePaymentMethod(newData.recurringPaymentCardID, newData);
    } catch (error) {
      toast.error(t("notifications.updateFailed") + " " + error);
      loadPaymentMethod(user.clientID);
    }
  };

  const handlePayment = (paymentData) => {
    setBalanceReady(false);

    createPayment(paymentData)
      .then(() => {
        toast.success(t("payments.thankyouPayment"));
        unloadAccountHistory();
      })
      .catch((error) => {
        let errMess = error.message;
        errMess = errMess.split(":").pop().replace('"', "").slice(0, -2);
        toast.error(t("payments.paymentFailed") + " " + errMess, {
          autoClose: false,
        });
      });
  };

  const handleViewReport = (jurId, invoiceId) => {
    toast.success(t("payments.invoiceDownloading"));
    loadInvoice(invoiceId, user.clientID, jurId).catch((error) => {
      toast.error(t("payments.invoiceDownloadFailed") + ": " + error);
    });
  };

  const handleMakePaymentClick = () => {
    let editPage = "AccountInformation";
    setEditPage(editPage);
    setValue(0);
    paymentTabChange(0);
  };

  const handleSendToHelpClick = () => {
    history.push("/help");
  };

  return (
    <div className={classes.root}>
      <div className={classes.toolbar} />
      {accountHistory[0].CurrentState === "Undefined" ||
      accountHistory[0].CurrentState === "Reset" ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          style={{ marginTop: 50 }}
        >
          <PageLoader />
        </Grid>
      ) : (
        <div className={classes.tabBar}>
          <StyledTabs value={value} onChange={handleChange}>
            {countryCode !== "AU" && (
              <StyledTab
                className={classes.tabHeader}
                disabled={
                  editPage === "AccountInformation" || editPage === ""
                    ? false
                    : true
                }
                label={t("payments.accountInfo")}
                icon={<AssessmentIcon />}
                {...a11yProps(0)}
              />
            )}

            {user.isFranchise === true || countryCode==="AU" ? null : (
              <StyledTab
                className={classes.tabHeader}
                disabled={editPage === "" ? false : true}
                label={t("payments.makePayment")}
                icon={<PriceCheckIcon />}
                {...a11yProps(1)}
              />
            )}
            {countryCode === "AU" || user.isFranchise === true ? null : (
              <StyledTab
                className={classes.tabHeader}
                disabled={
                  editPage === "PaymentMethods" || editPage === ""
                    ? false
                    : true
                }
                label={t("payments.paymentMethods")}
                icon={<CreditCard />}
                {...a11yProps(2)}
              />
            )}
          </StyledTabs>
        </div>
      )}
      {accountHistory[0].CurrentState === "Undefined" ||
      accountHistory[0].CurrentState === "Reset" || countryCode=="AU" ? null : editPage ===
        "AccountInformation" ? (
        <TabPanel value={value} index={0}>
          <MakeAPayment
            user={user}
            balance={balance}
            paymentMethods={paymentMethod}
            createPayment={handlePayment}
            editCancel={onEditCancel}
          />
        </TabPanel>
      ) : (
        <TabPanel value={value} index={0}>
          <AccountInformation
            user={user}
            balance={balance}
            acctHistoryRows={accountHistory}
            viewInvoice={handleViewReport}
            editClick={onEditChange}
            balanceReady={balanceReady}
            franchise={user.isFranchise}
            isClickAndGoClient={isClickAndGoClient}
          />
        </TabPanel>
      )}
      <TabPanel value={value} index={1}>
        <MakeClickandGoPayment
          user={user}
          paymentMethod={paymentMethod}
          setTab={setValue}
          devices={devices}
          profile={profile}
          vehicles={vehicles}
          isClickAndGoClient={isClickAndGoClient}
        />
      </TabPanel>
      {value === 2 && paymentMethod[0].CurrentState === "Undefined" ? (
        <div></div>
      ) : editPage === "PaymentMethod" ? (
        <UpsertPaymentMethod
          user={user}
          items={editItems}
          paymentMethod={paymentMethod}
          editCancel={onEditCancel}
          profile={profile}
        />
      ) : (
        <TabPanel value={value} index={2}>
          <PaymentMethods
            paymentMethod={paymentMethod}
            user={user}
            alertNotice={alertNotice}
            deletePaymentMethod={handleDeletePaymentMethod}
            defaultPaymentMethod={handleDefaultPaymentMethod}
            saveBillingDaysUpdate={handleCardUpdate}
            editClick={onEditChange}
            makePaymentClick={handleMakePaymentClick}
            sendToHelpClick={handleSendToHelpClick}
            setClickNewCard={setClickNewCard}
            clickNewCard={clickNewCard}
            balance={balance}
            profile={profile}
          />
        </TabPanel>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

PaymentPage.propTypes = {
  history: PropTypes.object.isRequired,
  notifications: PropTypes.array.isRequired,
  onNotificationsUpdate: PropTypes.func.isRequired,
  loadNotifications: PropTypes.func.isRequired,
  accountHistory: PropTypes.array.isRequired,
  invoice: PropTypes.array.isRequired,
  paymentMethod: PropTypes.array.isRequired,
  paymentTab: PropTypes.number.isRequired,
  paymentTabChange: PropTypes.func.isRequired,
  location: PropTypes.object,
  paymentProps: PropTypes.array,
  tabId: PropTypes.number,
  loadAccountHistory: PropTypes.func.isRequired,
  unloadAccountHistory: PropTypes.func.isRequired,
  loadInvoice: PropTypes.func.isRequired,
  resetInvoice: PropTypes.func.isRequired,
  loadPaymentMethod: PropTypes.func.isRequired,
  deletePaymentMethod: PropTypes.func.isRequired,
  savePaymentMethod: PropTypes.func.isRequired,
  createPayment: PropTypes.func.isRequired,
  nextPayment: PropTypes.array.isRequired,
  loadNextPayment: PropTypes.func.isRequired,
  profile: PropTypes.array,
  devices: PropTypes.array,
  vehicle: PropTypes.array,
  loadProfile: PropTypes.func.isRequired,
  loadDevices: PropTypes.func.isRequired,
  loadVehicle: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    accountHistory: state.accountHistory,
    invoice: state.invoice,
    paymentMethod: state.paymentMethod,
    notifications: state.notifications,
    nextPayment: state.nextPayment,
    profile: state.profile,
    devices: state.devices,
    vehicle: state.vehicle,
  };
}

const mapDispatchToProps = {
  loadAccountHistory,
  unloadAccountHistory,
  createPayment,
  loadInvoice,
  resetInvoice,
  loadPaymentMethod,
  savePaymentMethod,
  deletePaymentMethod,
  loadNotifications,
  loadNextPayment,
  loadProfile,
  loadDevices,
  loadVehicle,
};

export default connect(mapStateToProps, mapDispatchToProps)(PaymentPage);

import React, { useState, useEffect, useRef } from "react";
import { styled } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";
import { loadStates } from "../_redux/actions/dataListActions";
import { loadDocuments } from "../_redux/actions/documentActions";
import { userChangeLanguage } from "../_redux/actions/languageActions";
import { loadAppointments } from "../_redux/actions/appointmentActions";
import { loadNextPayment } from "../_redux/actions/dashboardActions";
import { loadNotifications } from "../_redux/actions/notificationActions";
import { loadDevices } from "../_redux/actions/deviceActions";
import {
  loadAccountHistory,
  loadPaymentMethod,
} from "../_redux/actions/paymentActions";
import AppointmentsCard from "./AppointmentsCard";
import PaymentsCard from "./PaymentsCard";
import NotificationsCard from "./NotificationsCard";
import DevicesCard from "./DevicesCard";
import { RingLoader } from "@/_components";
import { langConversionHelper } from "@/_helpers";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import NotificationsIcon from "@mui/icons-material/Notifications";
import InsertInvitationIcon from "@mui/icons-material/InsertInvitation";
import CreditCard from "@mui/icons-material/CreditCard";
import PermDeviceInformation from "@mui/icons-material/PermDeviceInformation";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import CloseIcon from "@mui/icons-material/Close";
import ForwardIcon from "@mui/icons-material/Forward";
import QuestionAnswerOutlinedIcon from "@mui/icons-material/QuestionAnswerOutlined";
import FAQCard from "../faq/FAQCard";
import { CustomHomeButton, CustomAnimatedButton } from "../_helpers/customMUI";
import five9chatConfig, { applyFive9WidgetClass } from "../help/chat";
import { LifeSafer } from "../_helpers/BrandConstants";
import { styledSlots, resolveStyledSlots } from "../_helpers/styledSlots";
const CustomButton = styled(Button)(({ theme }) =>
  styledSlots(
    resolveStyledSlots(
      {
        root: {
          minWidth: 10,
          borderRadius: 45,
        },
        label: {
          color: "#111",
        },
      },
      theme,
    ),
  ),
);
const componentStyles = (theme) => ({
  toolbar: theme.mixins.toolbar,
  content: {
    flexGrow: 1,
  },
  topGrid: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(6),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(4),
    },
  },
  paper: {
    padding: theme.spacing(2),
    textAlign: "left",
    height: 280,
    width: 320,
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
  redCardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
    color: "red",
  },
  customIcon: {
    color: "#1c355e",
    height: 200,
    width: 200,
    opacity: 0.1,
  },
  customTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -140,
  },
  chatTypography: {
    textAlign: "center",
    fontSize: 20,
    marginTop: -170,
  },
  FAQTypography: {
    textAlign: "center",
    fontSize: 14,
    marginTop: -200,
    zIndex: 10,
  },
  customButton: {
    marginTop: 10,
  },
  cardSpace: {
    [theme.breakpoints.up("sm")]: {
      margin: 24,
    },
    [theme.breakpoints.down("sm")]: {
      marginBottom: 24,
    },
  },
});
const StyledRoot = styled("div")(({ theme }) => ({
  display: "contents",
  ...Object.entries(componentStyles(theme)).reduce(
    (acc, [className, style]) => ({
      ...acc,
      [`& .${className}, &.${className}`]: style,
    }),
    {},
  ),
}));
function HomePage({
  selectedLanguage,
  appointments,
  nextPayment,
  notifications,
  states,
  devices,
  paymentMethod,
  onNotificationsUpdate,
  updateSelectedNav,
  documents,
  loadStates,
  loadDocuments,
  loadAppointments,
  loadNextPayment,
  loadNotifications,
  loadDevices,
  loadPaymentMethod,
  userChangeLanguage,
  loadAccountHistory,
  accountHistory,
}) {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const isMountedRef = useRef(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [selectedDevice, setSelectedDevice] = useState();
  const [menuOpen, setMenuOpen] = useState(false);
  const [balance, setBalance] = useState(null);
  const [paymentCarouselIndex, setPaymentCarouselIndex] = useState(0);
  const [nextAppointment, setNextAppointment] = useState(undefined);
  const [alertNotice, setAlertNotice] = useState(false);
  const { t, i18n } = useTranslation();

  // 34503 Remove Survey Monkey from Home Page
  // if (countryCode === "USA") {
  //   importScript(
  //     "https://widget.surveymonkey.com/collect/website/js/tRaiETqnLgj758hTBazgd97e15uIPh9kzrS_2FztpfiodhCMGqpmptxZqjGsBSadub.js"
  //   );
  // }
  // languageID
  document.title = "LifeSafer - Home";
  if (user.jwtToken !== null && user.jwtToken !== undefined) {
    useEffect(() => {
      isMountedRef.current = true;
      // update language selection in accordance with preference
      let prefLang = langConversionHelper.findLanguageAbbrev(user.languageID);
      let localStoreLangID = user.languageID;
      let i18nextLocalStorage = localStorage.getItem("i18nextLng");
      if (i18nextLocalStorage !== null) {
        i18n.changeLanguage(i18nextLocalStorage);
        userChangeLanguage([i18nextLocalStorage]);
        localStoreLangID =
          langConversionHelper.findLanguageID(i18nextLocalStorage);
        let updatedUser = {
          ...user,
          languageID: localStoreLangID,
        };
        cookies.set("lifesaferUser", JSON.stringify(updatedUser), {
          path: "/",
          sameSite: "strict",
        });
      } else if (selectedLanguage === null) {
        i18n.changeLanguage(prefLang);
        userChangeLanguage([prefLang]);
      }
      if (states === undefined || states[0].CurrentState === "Undefined") {
        if (isMountedRef.current) {
          // is this causing an issue on initial render?
          let countryId = countryCode === "USA" ? 1 : 4; // AUS is 4

          const entryType = cookies.get("lsEnrollmentEntryType");
          const isTest = entryType === "Test";
          loadStates({
            PortalId: 2,
            CountryId: countryId,
            BrandIdentifier: LifeSafer,
            IncludeTest: isTest,
          });
        }
      }
      if (
        documents === undefined ||
        documents[0].CurrentState === "Undefined"
      ) {
        if (isMountedRef.current) {
          loadDocuments(user.clientID, user.userId, localStoreLangID).catch(
            (error) => {
              console.log("Loading documents failed! " + error);
            },
          );
        }
      }
      if (appointments[0].CurrentState === "Undefined") {
        if (isMountedRef.current) {
          loadAppointments(user.clientID).catch((error) => {
            console.log("Loading appointments failed! " + error);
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
      if (notifications[0].CurrentState === "Undefined") {
        if (isMountedRef.current) {
          loadNotifications().catch((error) => {
            console.log("Loading notifications failed! " + error);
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
      if (paymentMethod[0].CurrentState === "Undefined") {
        if (isMountedRef.current) {
          loadPaymentMethod(user.clientID).catch((error) => {
            console.log("Loading payment method failed! " + error);
          });
        }
      }
      return () => (isMountedRef.current = false);
    }, []);
    useEffect(() => {
      if (appointments[0].CurrentState !== "Undefined") {
        setNextAppointment(appointments[0]);
        loadNotifications().catch((error) => {
          console.log("Loading notifications failed! " + error);
        });
      }
    }, [appointments]);
    useEffect(() => {
      if (notifications[0].CurrentState !== "Undefined") {
        const unread = notifications.filter(
          (x) => x.NotificationStatus === "Unread",
        ).length;
        onNotificationsUpdate(unread);
      }
    }, [notifications]);
    useEffect(() => {
      if (devices[0].CurrentState !== "Undefined") {
        if (selectedDevice === undefined) {
          setSelectedDevice(devices[0].unitName);
        }
      }
    }, [devices]);
    useEffect(() => {
      if (paymentMethod[0].CurrentState !== "Undefined") {
        let filteredCards = paymentMethod.filter(
          (x) => x.CreditCardStatus === "Active",
        ); //Find the active card (if one)
        if (filteredCards.length === 0) {
          setAlertNotice(true);
        } else {
          setAlertNotice(false);
        }
      }
    }, [paymentMethod]);
    useEffect(() => {
      if (accountHistory[0].CurrentState === "Undefined") {
        loadAccountHistory(user.clientID).catch((error) => {
          console.log("Loading account history failed! " + error);
        });
      }
      if (
        accountHistory[0].CurrentState !== "Undefined" &&
        accountHistory[0].CurrentState !== "Reset"
      ) {
        setBalance(accountHistory[0].balance);
      }
    }, [accountHistory]);
    const handleDeviceChange = (deviceIndex) => {
      setCarouselIndex(deviceIndex);
      const newDevice = devices[deviceIndex].unitName;
      setSelectedDevice(newDevice);
    };
    const handlePaymentChange = (paymentIndex) => {
      setPaymentCarouselIndex(paymentIndex);
    };
    const handleMenuChange = () => {
      setMenuOpen(!menuOpen);
    };
    return (
      <StyledRoot>
        <div className={"content"}>
          <div className={"toolbar"} />
          <div id="smcx-sdk" />
          <Grid
            container
            className={"topGrid"}
            sx={{
              flexDirection: "row",
              justifyContent: "center",
            }}
          >
            <Grid className={"cardSpace"}>
              <Paper className={"paper"} elevation={2}>
                <Grid
                  container
                  sx={{
                    flexDirection: "column",
                  }}
                >
                  <Grid
                    style={{
                      height: 36,
                    }}
                  >
                    <Grid
                      container
                      sx={{
                        flexDirection: "row",
                      }}
                    >
                      <Grid
                        size={{
                          xs: 10,
                        }}
                      >
                        <Typography
                          className={"cardHeader"}
                          style={{
                            letterSpacing: "0.0em",
                          }}
                        >
                          {t("home.upcomingAppointments")}
                        </Typography>
                      </Grid>
                      <Grid
                        style={{
                          marginTop: -3,
                        }}
                        size={{
                          xs: 2,
                        }}
                      >
                        <CustomButton
                          component={RouterLink}
                          to="appointments"
                          variant="contained"
                          color="secondary"
                          startIcon={
                            <ForwardIcon
                              style={{
                                marginLeft: 14,
                                color: "#1c355e",
                              }}
                            />
                          }
                          style={{
                            width: 36,
                            height: 36,
                          }}
                          onClick={() => {
                            updateSelectedNav("/appointments");
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid
                    style={{
                      marginTop: 5,
                      textAlign: "center",
                    }}
                  >
                    {appointments[0].CurrentState === "Undefined" ||
                    devices[0].CurrentState === "Undefined" ||
                    nextAppointment === undefined ? (
                      <div
                        style={{
                          marginLeft: 90,
                          marginTop: 40,
                        }}
                      >
                        <RingLoader />
                      </div>
                    ) : nextAppointment.appointmentDate !== undefined ? (
                      <AppointmentsCard dashboardInfo={nextAppointment} />
                    ) : devices[0].CurrentState === "None" ? (
                      <>
                        <InsertInvitationIcon className={"customIcon"} />
                        <Typography className={"customTypo"}>
                          {t("home.noAppointments")}
                        </Typography>
                      </>
                    ) : (
                      <>
                        <InsertInvitationIcon className={"customIcon"} />
                        <Typography
                          className={"customTypo"}
                          style={{
                            marginTop: -160,
                          }}
                        >
                          {t("home.noAppointments")}
                        </Typography>
                        {!user?.isFranchise && (
                          <RouterLink
                            to={{
                              pathname: "schedule",
                              cleanProps: {
                                dirty: false,
                              },
                            }}
                          >
                            <CustomAnimatedButton
                              onClick={() => {
                                updateSelectedNav("/appointments");
                              }}
                            >
                              {t("home.scheduleButton")}
                            </CustomAnimatedButton>
                          </RouterLink>
                        )}
                      </>
                    )}
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            {countryCode === "USA" &&
              nextPayment[0].paymentDate !== undefined &&
              nextPayment[0].paymentDate !== null &&
              nextPayment[0].paymentAmount !== undefined &&
              nextPayment[0].paymentAmount !== null &&
              nextPayment[0].paymentAmount > 0 &&
              balance > 0 &&
              !user?.isFranchise &&
              user?.installed && (
                <Grid className={"cardSpace"}>
                  <Paper className={"paper"} elevation={2}>
                    <Grid
                      container
                      sx={{
                        flexDirection: "column",
                      }}
                    >
                      {/* {nextPayment[0].CurrentState === "None" ? (
                     <Grid item style={{ height: 36 }}>
                      <Grid container direction="row">
                        <Grid item xs={10}>
                          {nextPayment[0].CurrentState === "Undefined" ||
                          nextPayment[0].paymentDate === undefined ||
                          nextPayment[0].paymentDate === null ||
                          moment().isAfter(nextPayment[0].paidToDate) ===
                            false ||
                          (moment().isSame(nextPayment[0].paidToDate, "year") &&
                            moment().isSame(
                              nextPayment[0].paidToDate,
                              "month"
                            ) &&
                            moment().isSame(
                              nextPayment[0].paidToDate,
                              "day"
                            )) ? (
                            <Typography className={"cardHeader"}>
                              {t("home.upcomingPayments")}
                            </Typography>
                          ) : moment().isAfter(nextPayment[0].paidToDate) ===
                            true ? (
                            <Typography className={"redCardHeader"}>
                              {t("home.paymentPastDue")}
                            </Typography>
                          ) : (
                            <Typography className={"cardHeader"}>
                              {t("home.upcomingPayments")}
                            </Typography>
                          )}
                        </Grid>
                        <Grid item xs={2} style={{ marginTop: -3 }}>
                          <CustomButton
                            component={RouterLink}
                            to="payments"
                            variant="contained"
                            color="secondary"
                            startIcon={
                              <ForwardIcon
                                style={{ marginLeft: 14, color: "#1c355e" }}
                              />
                            }
                            style={{ width: 36, height: 36 }}
                            onClick={() => {
                              updateSelectedNav("/payments");
                            }}
                          />
                        </Grid>
                      </Grid>
                     </Grid>
                     ) : null} */}

                      <Grid
                        style={{
                          marginTop: 5,
                          textAlign: "center",
                        }}
                      >
                        {nextPayment[0].CurrentState === "Undefined" ||
                        paymentMethod[0].CurrentState === "Undefined" ||
                        balance === null ? (
                          <div
                            style={{
                              marginLeft: 90,
                              marginTop: 40,
                            }}
                          >
                            <RingLoader />
                          </div>
                        ) : (nextPayment[0].paymentDate !== undefined &&
                            nextPayment[0].paymentDate !== null &&
                            nextPayment[0].paymentAmount !== undefined &&
                            nextPayment[0].paymentAmount !== null &&
                            nextPayment[0].paymentAmount > 0 &&
                            countryCode !== "AU") ||
                          (balance > 0 && countryCode !== "AU") ? (
                          <PaymentsCard
                            dashboardInfo={nextPayment}
                            updateSelectedNav={updateSelectedNav}
                            carouselIndex={paymentCarouselIndex}
                            onPaymentChange={handlePaymentChange}
                            balance={balance}
                            paymentMethod={paymentMethod}
                          />
                        ) : alertNotice === false ? (
                          <>
                            <CreditCard className={"customIcon"} />
                            <Typography className={"customTypo"}>
                              {t("home.noPayments")}
                            </Typography>
                          </>
                        ) : (
                          <>
                            <Grid
                              container
                              sx={{
                                flexDirection: "row",
                              }}
                            >
                              <Grid
                                size={{
                                  xs: 10,
                                }}
                              >
                                <Typography className={"cardHeader"}>
                                  {t("home.upcomingPayments")}
                                </Typography>
                              </Grid>
                              <Grid
                                style={{
                                  marginTop: -3,
                                }}
                                size={{
                                  xs: 2,
                                }}
                              >
                                <CustomButton
                                  component={RouterLink}
                                  to="payments"
                                  variant="contained"
                                  color="secondary"
                                  startIcon={
                                    <ForwardIcon
                                      style={{
                                        marginLeft: 14,
                                        color: "#1c355e",
                                      }}
                                    />
                                  }
                                  style={{
                                    width: 36,
                                    height: 36,
                                  }}
                                  onClick={() => {
                                    updateSelectedNav("/payments");
                                  }}
                                />
                              </Grid>
                            </Grid>
                            <CreditCard className={"customIcon"} />
                            <Typography
                              className={"customTypo"}
                              style={{
                                marginTop: -160,
                              }}
                            >
                              {t("home.paymentsSignUp")}
                            </Typography>
                            <RouterLink
                              to={{
                                pathname: "payments",
                                paymentProps: {
                                  tabId: 2,
                                },
                              }}
                            >
                              <CustomAnimatedButton
                                onClick={() => {
                                  updateSelectedNav("/payments");
                                }}
                              >
                                <span></span>
                                <span></span>
                                <span></span>
                                <span></span>
                                {t("home.signUpButton")}
                              </CustomAnimatedButton>
                            </RouterLink>
                          </>
                        )}
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
              )}

            <Grid className={"cardSpace"}>
              <Paper className={"paper"} elevation={2}>
                <Grid
                  container
                  sx={{
                    flexDirection: "column",
                  }}
                >
                  <Grid>
                    <Typography className={"cardHeader"}>
                      {t("navigation.notifications")}
                    </Typography>
                  </Grid>
                  <Grid
                    style={{
                      marginTop: 5,
                      textAlign: "center",
                    }}
                  >
                    {notifications[0].CurrentState === "Undefined" ? (
                      <div
                        style={{
                          marginLeft: 90,
                          marginTop: 40,
                        }}
                      >
                        <RingLoader />
                      </div>
                    ) : notifications[0].CurrentState !== "None" ? (
                      <NotificationsCard notifications={notifications} />
                    ) : (
                      <>
                        <NotificationsIcon className={"customIcon"} />
                        <Typography className={"customTypo"}>
                          {t("home.noNotifications")}
                        </Typography>
                      </>
                    )}
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            {devices[0] !== undefined &&
            devices[0].CurrentState !== "Undefined" &&
            devices[0].CurrentState !== "None" &&
            user?.installed ? (
              <Grid className={"cardSpace"}>
                <Paper className={"paper"} elevation={2}>
                  <Grid
                    container
                    sx={{
                      flexDirection: "column",
                    }}
                  >
                    <Grid
                      style={{
                        height: 36,
                      }}
                    >
                      <Grid
                        container
                        sx={{
                          flexDirection: "row",
                        }}
                      >
                        <Grid
                          size={{
                            xs: 10,
                          }}
                        >
                          <Typography className={"cardHeader"}>
                            {t("home.deviceInfo")}
                          </Typography>
                        </Grid>
                        <Grid
                          style={{
                            marginTop: -3,
                          }}
                          size={{
                            xs: 2,
                          }}
                        >
                          {devices[0] === undefined ||
                          devices[0].CurrentState === "Undefined" ||
                          devices[0].CurrentState === "None" ? (
                            <div></div>
                          ) : (
                            <CustomButton
                              variant="contained"
                              color="secondary"
                              startIcon={
                                menuOpen === false ? (
                                  <MoreHorizIcon
                                    style={{
                                      marginLeft: 14,
                                      color: "#76bc21",
                                    }}
                                  />
                                ) : (
                                  <CloseIcon
                                    style={{
                                      marginLeft: 14,
                                      color: "#d1495b",
                                    }}
                                  />
                                )
                              }
                              style={{
                                width: 36,
                                height: 36,
                              }}
                              onClick={() => {
                                handleMenuChange();
                              }}
                            />
                          )}
                        </Grid>
                      </Grid>
                    </Grid>
                    <Grid
                      style={{
                        marginTop: 5,
                        textAlign: "center",
                      }}
                    >
                      {devices[0] === undefined ||
                      devices[0].CurrentState === "Undefined" ? (
                        <div
                          style={{
                            marginLeft: 90,
                            marginTop: 34,
                          }}
                        >
                          <RingLoader />
                        </div>
                      ) : devices[0].CurrentState === "None" ? (
                        <div
                          style={{
                            marginTop: -8,
                          }}
                        >
                          <PermDeviceInformation className={"customIcon"} />
                          <Typography className={"customTypo"}>
                            {t("home.noDevice")}
                          </Typography>
                        </div>
                      ) : (
                        <DevicesCard
                          devices={devices}
                          carouselIndex={carouselIndex}
                          selectedDevice={selectedDevice}
                          onDeviceChange={handleDeviceChange}
                          activeMenu={menuOpen}
                          updateSelectedNav={updateSelectedNav}
                        />
                      )}
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            ) : null}

            <FAQCard />
            {countryCode === "USA" && (
              <Grid className={"cardSpace"}>
                <Paper className={"paper"} elevation={2}>
                  <Grid
                    container
                    sx={{
                      flexDirection: "column",
                    }}
                  >
                    <Grid
                      style={{
                        height: 36,
                      }}
                    >
                      <Grid
                        container
                        sx={{
                          flexDirection: "row",
                        }}
                      >
                        <Grid
                          size={{
                            xs: 10,
                          }}
                        >
                          <Typography className={"cardHeader"}>
                            {t("help.chatTitle")}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Grid>
                    <Grid
                      style={{
                        marginTop: 5,
                        textAlign: "center",
                      }}
                    >
                      <QuestionAnswerOutlinedIcon className={"customIcon"} />
                      <Typography className={"chatTypography"}>
                        {t("help.chatMessage")}
                      </Typography>
                      <CustomHomeButton onClick={openChat}>
                        {t("help.chatButton")}
                      </CustomHomeButton>
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            )}
          </Grid>
        </div>
      </StyledRoot>
    );
  }
}
function openChat() {
  window.Five9SocialWidget.addWidget(five9chatConfig);
  applyFive9WidgetClass();
  let fiveNineChatButton = document.getElementById("five9-maximize-button");
  fiveNineChatButton.click();
}
HomePage.propTypes = {
  appointments: PropTypes.array.isRequired,
  nextPayment: PropTypes.array.isRequired,
  notifications: PropTypes.array.isRequired,
  devices: PropTypes.array.isRequired,
  paymentMethod: PropTypes.array.isRequired,
  onNotificationsUpdate: PropTypes.func.isRequired,
  updateSelectedNav: PropTypes.func.isRequired,
  loadAppointments: PropTypes.func.isRequired,
  loadNextPayment: PropTypes.func.isRequired,
  loadNotifications: PropTypes.func.isRequired,
  loadDevices: PropTypes.func.isRequired,
  loadPaymentMethod: PropTypes.func.isRequired,
  selectedLanguage: PropTypes.array,
  userChangeLanguage: PropTypes.func.isRequired,
  loadAccountHistory: PropTypes.func.isRequired,
  documents: PropTypes.array,
  accountHistory: PropTypes.array,
  loadDocuments: PropTypes.func,
  loadStates: PropTypes.func,
  states: PropTypes.array.isRequired,
};
function mapStateToProps(state) {
  return {
    appointments: state.appointments,
    nextPayment: state.nextPayment,
    notifications: state.notifications,
    devices: state.devices,
    paymentMethod: state.paymentMethod,
    selectedLanguage: state.selectedLanguage,
    documents: state.documents,
    states: state.states,
    accountHistory: state.accountHistory,
  };
}
const mapDispatchToProps = {
  loadAppointments,
  loadNextPayment,
  loadNotifications,
  loadDevices,
  loadPaymentMethod,
  userChangeLanguage,
  loadDocuments,
  loadStates,
  loadAccountHistory,
};
export default connect(mapStateToProps, mapDispatchToProps)(HomePage);

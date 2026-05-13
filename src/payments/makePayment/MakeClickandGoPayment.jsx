import React, { useEffect, useState, useRef } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { connect } from "react-redux";
import Cookies from "universal-cookie";

import {
  Typography,
  Button,
  Paper,
  Grid,
  MenuItem,
  Select,
  useMediaQuery,
  Box,
  FormControlLabel,
} from "@mui/material";
import Checkbox from "@mui/material/Checkbox";
import { CreditCard } from "@mui/icons-material";
import { makeStyles, withStyles, useTheme } from "@mui/styles";

import { loadStates } from "../../_redux/actions/dataListActions";
import {
  getGoodForInstall,
  getInstalledClientVehicles,
} from "../../_api/profileApi";
import { LifeSafer } from "../../_helpers/BrandConstants";
import Address from "./Address";
import POAddress from "./POAddress";
import PaymentSummary from "./PaymentSummary";

import { history } from "@/_helpers";

const RedTextTypography = withStyles({
  root: {
    fontSize: 14,
    color: "#d1495b",
    fontWeight: 600,
    paddingTop: 2,
    paddingLeft: 10,
  },
})(Typography);

const EarlyServiceTypography = withStyles({
  root: {
    color: "#d1495b",
    fontWeight: 600,
    paddingTop: 2,
    paddingLeft: 10,
  },
})(Typography);

const useStyles = makeStyles((theme) => ({
  formHeaderContainer: {
    borderRadius: 4,
    backgroundColor: "#cfe8fd",
    border: "1px solid rgba(0, 0, 0, .125)",
    padding: "5px 2px",
    marginTop: 10,
    textAlign: "center",
  },
  chatButton: {
    background: "#1c355e",
    borderRadius: 5,
    padding: "4px 8px",
    margin: 12,
    marginTop: 10,
    display: "inline-block",
    transform: "translate(0%, 0%)",
    overflow: "hidden",
    color: "#fff",
    fontSize: "0.875rem",
    letterSpacing: "0.02857em",
    textAlign: "center",
    textTransform: "uppercase",
    textDecoration: "none",
    boxShadow:
      "0px 3px 1px -2px rgba(0,0,0,0.2), 0px 2px 2px 0px rgba(0,0,0,0.14), 0px 1px 5px 0px rgba(0,0,0,0.12)",
    transition:
      "background-color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms,box-shadow 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms,border 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms",
    "&:hover": {
      background: "#132541",
      boxShadow:
        "0px 3px 10px -2px rgba(0,0,0,0.2), 0px 2px 8px 0px rgba(0,0,0,0.14), 0px 1px 5px 0px rgba(0,0,0,0.12)",
    },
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
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
  DDLHeader: {
    variant: "h1",
    fontWeight: 600,
    color: "#10859b",
  },
  shippingAddressHeader: {
    variant: "h1",
    fontWeight: 600,
    color: "#10859b",
    textAlign: "center",
  },
  cardSpace: {
    [theme.breakpoints.up("sm")]: {
      alignItems: "center",
      justifyContent: "center",
      display: "flex",
      marginTop: 30,
    },
    [theme.breakpoints.down("sm")]: {
      marginBottom: 24,
      alignItems: "center",
      justifyContent: "center",
      display: "flex",
      marginTop: 30,
    },
  },
  paper: {
    padding: theme.spacing(2),
    textAlign: "left",
    height: 280,
    width: 320,
  },
  topGrid: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(6),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(4),
    },
  },
  ccNotSupportedParent: {
    display: "flex",
    justifyContent: "center",
    marginTop: 100,
  },
  ccNotSupported: {
    backgroundColor: "rgb(255,255,255)",
    width: 220,
    height: 100,
    margin: "0 10px 20px",
    borderRadius: 5,
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
  },
}));

function MakeClickandGoPayment({
  user,
  setTab,
  paymentMethod,
  vehicles,
  profile,
  states,
  loadStates,
  isClickAndGoClient,
}) {
  const isMountedRef = useRef(null);
  const classes = useStyles();
  const theme = useTheme();
  const cookies = new Cookies();
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const isSmall = useMediaQuery(theme.breakpoints.between("sm", "md"));
  const { t, i18n } = useTranslation();
  const [userInfo, setUserInfo] = useState({});

  const isAvailableMakePayment =
    paymentMethod.filter(
      (x) => x.CreditCardStatus === "OnFile" || x.CreditCardStatus === "Active"
    ).length > 0;

  const [selectedApptType, setSelectedApptType] = useState("calibration");
  const [isApptTypeSelected, setIsApptTypeSelected] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [isVehicleSelected, setIsVehicleSelected] = useState(null);
  const [isGoodForInstall, setIsGoodForInstall] = useState(true);
  const [selectedDays, setSelectedDays] = useState(
    isClickAndGoClient ? 60 : 30
  );
  const [isDaysValueSelected, setIsDaysValueSelected] = useState(false);
  const [isVerifySelected, setIsVerifySelected] = useState(false);
  const [selectedShipping, setSelectedShipping] = useState("standard_shipping");
  const [isShippingSelected, setIsShippingSelected] = useState(false);
  const [poBoxChecked, setPOBoxChecked] = useState(false);
  const [loadingTime, setLoadingTime] = useState(false);
  const [installedClientVehicles, setInstalledClientVehicles] = useState([]);

  useEffect(() => {
    isMountedRef.current = true;
    if (
      states === undefined ||
      states[0] === undefined ||
      states[0].CurrentState === "Undefined"
    ) {
      let countryId = countryCode === "USA" ? 1 : 4;
      const entryType = cookies.get("lsEnrollmentEntryType");
      const isTest = entryType === "Test";
      if (isMountedRef.current) {
        loadStates({
          PortalId: 2,
          CountryId: countryId,
          BrandIdentifier: LifeSafer,
          IncludeTest: isTest,
        });
      }
    }
    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    if (isClickAndGoClient) {
      if (vehicles !== undefined && vehicles[0] !== undefined && vehicles?.length === 1) {
        setSelectedVehicle(vehicles[0]);
        if(vehicles?.length === 1 && selectedVehicle !== null) {
          handleVehicleBtnClick();
        }
      }
    } else {
      if (
        installedClientVehicles !== undefined &&
        installedClientVehicles[0] !== undefined &&
        installedClientVehicles?.length === 1
      ) {
        setSelectedVehicle(installedClientVehicles[0]);
        if(installedClientVehicles?.length === 1 && selectedVehicle !== null) {
          handleVehicleBtnClick();
        }
      }
    }
  }, [vehicles, installedClientVehicles, selectedVehicle]);

  useEffect(() => {
    if (!isClickAndGoClient) {
      setIsApptTypeSelected(true);
      setIsVehicleSelected(false);
      setIsDaysValueSelected(false);
      setIsShippingSelected(false);
      setIsVerifySelected(false);

      setSelectedDays(30);
      setSelectedShipping("standard_shipping");

      if (vehicles !== undefined && vehicles[0] !== undefined) {
        setSelectedVehicle(vehicles[0]);
      } else {
        setSelectedVehicle(null);
      }

      getInstalledClientVehicles(user.clientID)
        .then((result) => {
          setInstalledClientVehicles(result);
        })
        .catch((error) => {
          console.log("Loading installed client vehicles failed! " + error);
        });
    }
  }, [isClickAndGoClient]);

  const handleChangePOBox = (event) => {
    setPOBoxChecked(event.target.checked);
    setUserInfo({});
  };

  const handleRedirectToHelp = () => {
    history.push("/help");
  };

  const handleClose2DeviceMsg = () => {
    setIsVehicleSelected(false);
    setIsDaysValueSelected(false);
    setIsShippingSelected(false);
    setIsVerifySelected(false);
    setSelectedShipping("standard_shipping");
    setSelectedDays(60);
    setIsGoodForInstall(true);
  };

  const handleApptTypeChange = (event) => {
    setSelectedApptType(event.target.value);
  };

  const handleVehicleChange = (event) => {
    setSelectedVehicle(event.target.value);
  };

  const handleDaysChange = (event) => {
    setSelectedDays(event.target.value);
  };

  const handleShippingChange = (event) => {
    setSelectedShipping(event.target.value);
  };

  const handleVehicleBtnClick = () => {
    if (isVehicleSelected) {
      //Clear previous selections
      setIsVehicleSelected(false);
      setIsDaysValueSelected(false);
      setIsShippingSelected(false);
      setIsVerifySelected(false);
      setSelectedShipping("standard_shipping");

      if (isClickAndGoClient) {
        setSelectedDays(60);
      } else {
        setSelectedDays(30);
      }
    } else {
      //Check if Vehicle has multiple devices installed
      getGoodForInstall(user.clientID, selectedVehicle.vehicleId)
        .then((result) => {
          setIsGoodForInstall(result.validRequest);
          if (result.validRequest) {
            setIsVehicleSelected(true);
          }
        })
        .catch((error) => {
          console.log("Loading account history failed! " + error);
        });
    }
  };

  const handleDaysBtnClick = () => {
    if (!isClickAndGoClient) {
      handleShippingBtnClick();
    } else {
      if (isDaysValueSelected) {
        setIsDaysValueSelected(false);
        setIsShippingSelected(false);
        setIsVerifySelected(false);
        setSelectedDays(60);
        setSelectedShipping("standard_shipping");
      } else {
        setIsDaysValueSelected(true);
      }
    }
  };

  const handleShippingBtnClick = () => {
    setIsShippingSelected(true);
    setLoadingTime(true);
  };

  const handleApptTypeBtnClick = () => {
    if (isApptTypeSelected) {
      setIsApptTypeSelected(false);
      setIsVehicleSelected(false);
      setIsDaysValueSelected(false);
      setIsShippingSelected(false);
      setIsVerifySelected(false);

      setSelectedDays(60);
      setSelectedShipping("standard_shipping");

      if (vehicles !== undefined && vehicles[0] !== undefined) {
        setSelectedVehicle(vehicles[0]);
      } else {
        setSelectedVehicle(null);
      }
    } else {
      setIsApptTypeSelected(true);
    }
  };

  const updateUserInfo = (update) => {
    setUserInfo({ ...userInfo, ...update });
  };

  if (!user.ccEnabled) {
    return (
      <Grid width="100%" className={classes.ccNotSupportedParent}>
        <Grid item className={classes.ccNotSupported}>
          <RedTextTypography>{t("payments.ccNotSupported")}</RedTextTypography>
        </Grid>
      </Grid>
    );
  }

  if (isShippingSelected) {
    return (
      <PaymentSummary
        user={user}
        vehicle={selectedVehicle}
        daysQty={selectedDays}
        shipping={selectedShipping}
        paymentMethods={paymentMethod}
        apptType={selectedApptType}
        setTab={setTab}
        setLoadingTime={setLoadingTime}
        loadingTime={loadingTime}
        userInfo={userInfo}
        isClickAndGoClient={isClickAndGoClient}
      />
    );
  }

  const ApptPart = () => {
    if (isApptTypeSelected) {
      return (
        <Grid>
          <Grid
            container
            direction="row"
            justifyContent={isXtraSmall ? "end" : "center"}
            alignItems="center"
          >
            <Grid style={{ paddingTop: isXtraSmall ? 10 : 20 }}>
              <Typography
                className={classes.DDLHeader}
                sx={{
                  fontSize: isXtraSmall ? "12px" : "20px",
                }}
              >
                {t("payments.vehicle")}:&nbsp;
              </Typography>
            </Grid>
            <Grid style={{ paddingTop: isXtraSmall ? 10 : 20 }}>
              <Select
                variant="outlined"
                value={selectedVehicle ?? ''}
                onChange={(e) => handleVehicleChange(e)}
                margin="dense"
                disabled={isVehicleSelected}
                sx={{
                  ".MuiSelect-select": {
                    fontSize: isXtraSmall ? "14px" : isSmall ? "16px" : "20px",
                  },
                  "&.MuiInputBase-root": {
                    width: isXtraSmall ? "120px" : "180px",
                    height: isXtraSmall ? "30px" : isSmall ? "40px" : "50px",
                  },
                }}
              >
                {isClickAndGoClient ? (
                  vehicles?.length ? (
                    vehicles.map((selectedVehicle) => (
                      <MenuItem
                        value={selectedVehicle}
                        key={selectedVehicle.vehicleId}
                      >
                        {selectedVehicle.make +
                          " " +
                          selectedVehicle.model +
                          " " +
                          selectedVehicle.vehYear}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem value="" disabled>
                      Loading vehicles...
                    </MenuItem>
                  )
                ) : installedClientVehicles?.length ? (
                  installedClientVehicles.map((selectedVehicle) => (
                    <MenuItem
                      value={selectedVehicle}
                      key={selectedVehicle.vehicleId}
                    >
                      {selectedVehicle.make +
                        " " +
                        selectedVehicle.model +
                        " " +
                        selectedVehicle.vehYear}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem value="" disabled>
                    Loading vehicles...
                  </MenuItem>
                )}
              </Select>
            </Grid>

            <Grid style={{ paddingTop: isXtraSmall ? 10 : 20 }}>
              <Button
                size="medium"
                variant="contained"
                color={isVehicleSelected ? "error" : "primary"}
                style={{
                  maxWidth: isXtraSmall ? 90 : 120,
                  height: isXtraSmall ? 30 : 40,
                  marginLeft: 20,
                  fontSize: isXtraSmall ? "12px" : isSmall ? "14px" : "16px",
                  background: isVehicleSelected ? "#cf4b5a" : "#1c3659",
                  marginRight: !isXtraSmall && i18n.language !== "en" ? 70 : 0,
                }}
                onClick={() => handleVehicleBtnClick()}
              >
                {isVehicleSelected
                  ? t("payments.cancel")
                  : t("payments.select")}
              </Button>
            </Grid>
          </Grid>

          {selectedApptType === "calibration" && isVehicleSelected ? (
            <Grid>
              <Grid
                container
                direction="row"
                justifyContent={isXtraSmall ? "end" : "center"}
                alignItems="center"
                paddingLeft="24px"
              >
                <Grid style={{ paddingTop: isXtraSmall ? 10 : 20 }}>
                  <Typography
                    className={classes.DDLHeader}
                    sx={{ fontSize: isXtraSmall ? "12px" : "20px" }}
                  >
                    {t("payments.days")}:&nbsp;
                  </Typography>
                </Grid>
                <Grid style={{ paddingTop: isXtraSmall ? 10 : 20 }}>
                  <Select
                    variant="outlined"
                    value={selectedDays}
                    onChange={(e) => handleDaysChange(e)}
                    disabled={isDaysValueSelected}
                    margin="dense"
                    sx={{
                      ".MuiSelect-select": {
                        fontSize: isXtraSmall
                          ? "14px"
                          : isSmall
                          ? "16px"
                          : "20px",
                      },
                      "&.MuiInputBase-root": {
                        width: isXtraSmall ? "120px" : "180px",
                        height: isXtraSmall
                          ? "30px"
                          : isSmall
                          ? "40px"
                          : "50px",
                      },
                    }}
                  >
                    {isClickAndGoClient
                      ? [
                          <MenuItem value={30} key={30}>
                            30 {t("payments.days")}
                          </MenuItem>,
                          <MenuItem value={60} key={60}>
                            60 {t("payments.days")}
                          </MenuItem>,
                        ]
                      : [
                          <MenuItem value={14} key={14}>
                            14 {t("payments.days")}
                          </MenuItem>,
                          <MenuItem value={30} key={30}>
                            30 {t("payments.days")}
                          </MenuItem>,
                        ]}
                  </Select>
                </Grid>

                <Grid style={{ paddingTop: isXtraSmall ? 10 : 20 }}>
                  <Button
                    size="medium"
                    variant="contained"
                    color={isDaysValueSelected ? "error" : "primary"}
                    style={{
                      maxWidth: isXtraSmall ? 90 : 120,
                      height: isXtraSmall ? 30 : 40,
                      marginLeft: 20,
                      fontSize: isXtraSmall
                        ? "12px"
                        : isSmall
                        ? "14px"
                        : "16px",
                      background: isDaysValueSelected ? "#cf4b5a" : "#1c3659",
                      marginRight:
                        !isXtraSmall && i18n.language !== "en" ? 55 : 0,
                    }}
                    onClick={() => handleDaysBtnClick()}
                  >
                    {isDaysValueSelected
                      ? t("payments.cancel")
                      : t("payments.select")}
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          ) : null}

          {selectedDays === 30 && isVehicleSelected && isClickAndGoClient ? (
            <Grid sx={{ textAlign: "center" }}>
              <EarlyServiceTypography
                sx={{ fontSize: isXtraSmall ? "12px" : "14px" }}
              >
                {t("payments.earlyServiceFee")}
              </EarlyServiceTypography>
            </Grid>
          ) : null}

          {(selectedApptType === "calibration" && isDaysValueSelected) ||
          (selectedApptType !== "calibration" && isVehicleSelected) ? (
            <Grid
              sx={{
                padding: isXtraSmall ? "10px 0 10px 10px" : "10px 150px",
                display: isVerifySelected ? "flex" : "block",
                alignItems: "center",
                justifyContent: "center",
                marginRight: isXtraSmall ? 0 : "70px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingRight: !isVerifySelected && !isXtraSmall ? "20px" : 0,
                  paddingLeft: !isVerifySelected && !isXtraSmall ? "10px" : 0,
                }}
              >
                <Typography
                  className={classes.shippingAddressHeader}
                  sx={{
                    fontSize: isXtraSmall ? "12px" : "20px",
                  }}
                >
                  {t("payments.shippingAddress")}
                  {isVerifySelected ? ":" : ""}
                </Typography>
                {!isVerifySelected ? (
                  <Box
                    style={{
                      paddingTop: 0,
                      paddingLeft: isXtraSmall ? 0 : 16,
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={poBoxChecked}
                          variant="outlined"
                          onChange={handleChangePOBox}
                          sx={{
                            "&.Mui-checked": {
                              color: "#76BC21",
                            },
                          }}
                          style={{ fontWeight: 600, color: "#1C355E" }}
                        />
                      }
                      label={t("payments.boxOverride")}
                      style={{
                        fontWeight: 600,
                        color: "#1C355E",
                        marginRight: 0,
                      }}
                      sx={{
                        "& span": {
                          fontSize: isXtraSmall ? "10px" : "16px",
                          padding: 0,
                        },
                      }}
                    />
                  </Box>
                ) : null}
              </Box>
              <Typography
                style={{
                  paddingLeft: 5,
                  fontSize: isXtraSmall ? "12px" : "14px",
                  paddingTop: 19,
                  width: isXtraSmall ? 130 : 170,
                }}
              >
                {isVerifySelected ? (
                  <>
                    {userInfo.homeAddress1}
                    {!userInfo.homeAddress2 && <br />}
                    {userInfo.homeAddress2 && (
                      <>
                        {`, ${userInfo.homeAddress2}`}
                        <br />
                      </>
                    )}
                    {userInfo.city && `${userInfo.city}`}
                    {userInfo.state && `, ${userInfo.state}`}
                    {userInfo.zip && `, ${userInfo.zip}`}
                  </>
                ) : null}
              </Typography>
              {isVerifySelected ? (
                <Grid style={{ paddingTop: isXtraSmall ? 10 : 0 }}>
                  <Button
                    size="medium"
                    variant="contained"
                    color="error"
                    style={{
                      maxWidth: isXtraSmall ? 90 : 120,
                      height: isXtraSmall ? 30 : 40,
                      marginLeft: 13,
                      marginTop: isXtraSmall ? 0 : 20,
                      fontSize: isXtraSmall
                        ? "12px"
                        : isSmall
                        ? "14px"
                        : "16px",
                      background: "#cf4b5a",
                      marginRight:
                        !isXtraSmall && i18n.language !== "en" ? 15 : 0,
                    }}
                    onClick={() => setIsVerifySelected(false)}
                  >
                    {t("payments.cancel")}
                  </Button>
                </Grid>
              ) : poBoxChecked ? (
                <POAddress
                  updateUserInfo={updateUserInfo}
                  setSelectVerify={setIsVerifySelected}
                  selectVerify={isVerifySelected}
                  profile={profile}
                  setShipping={setSelectedShipping}
                  userInfo={userInfo}
                />
              ) : (
                <Address
                  updateUserInfo={updateUserInfo}
                  setSelectVerify={setIsVerifySelected}
                  selectVerify={isVerifySelected}
                  profile={profile}
                  setShipping={setSelectedShipping}
                  userInfo={userInfo}
                />
              )}
            </Grid>
          ) : null}

          {isVehicleSelected &&
          ((selectedApptType === "calibration" && isDaysValueSelected) ||
            selectedApptType !== "calibration") &&
          isVerifySelected ? (
            <>
              <Grid
                container
                direction="row"
                justifyContent={isXtraSmall ? "end" : "center"}
                alignItems="center"
                width="100%"
                paddingRight={isXtraSmall ? 0 : "10px"}
              >
                <Grid style={{ paddingTop: isXtraSmall ? 10 : 20 }}>
                  <Typography
                    className={classes.DDLHeader}
                    sx={{
                      fontSize: isXtraSmall
                        ? "12px"
                        : isSmall
                        ? "16px"
                        : "20px",
                    }}
                  >
                    {t("payments.shipping")}:&nbsp;
                  </Typography>
                </Grid>
                <Grid style={{ paddingTop: isXtraSmall ? 10 : 20 }}>
                  <Select
                    variant="outlined"
                    value={selectedShipping}
                    onChange={(e) => handleShippingChange(e)}
                    margin="dense"
                    disabled={
                      isShippingSelected &&
                      selectedShipping == "expedient_shipping"
                    }
                    sx={{
                      ".MuiSelect-select": {
                        fontSize: isXtraSmall
                          ? "14px"
                          : isSmall
                          ? "16px"
                          : "20px",
                      },
                      "&.MuiInputBase-root": {
                        width: isXtraSmall ? "120px" : "180px",
                        height: isXtraSmall
                          ? "30px"
                          : isSmall
                          ? "40px"
                          : "50px",
                      },
                      ".MuiMenuItem-root": {
                        height: isXtraSmall
                          ? "30px"
                          : isSmall
                          ? "40px"
                          : "50px",
                      },
                    }}
                  >
                    <MenuItem value="standard_shipping">
                      {t("payments.standardShipping")}
                    </MenuItem>
                    {poBoxChecked ? null : (
                      <MenuItem value="expedient_shipping">
                        {t("payments.expedientShipping")}
                      </MenuItem>
                    )}
                  </Select>
                </Grid>

                <Grid style={{ paddingTop: isXtraSmall ? 10 : 20 }}>
                  <Button
                    size="medium"
                    variant="contained"
                    color="primary"
                    style={{
                      fontSize: isXtraSmall
                        ? "12px"
                        : isSmall
                        ? "14px"
                        : "16px",
                      maxwidth: isXtraSmall ? 90 : 120,
                      height: isXtraSmall ? 30 : 40,
                      marginLeft: 20,
                    }}
                    onClick={() => handleShippingBtnClick()}
                  >
                    {t("payments.select")}
                  </Button>
                </Grid>
              </Grid>
              <Grid>
                {selectedShipping === "standard_shipping" ? (
                  <EarlyServiceTypography
                    sx={{
                      fontSize: isXtraSmall ? "12px" : "14px",
                      textAlign: "center",
                      paddingTop: 2,
                    }}
                  >
                    {t("payments.freeShips")}
                  </EarlyServiceTypography>
                ) : (
                  <EarlyServiceTypography
                    sx={{
                      fontSize: isXtraSmall ? "12px" : "14px",
                      textAlign: "center",
                      paddingTop: 2,
                    }}
                  >
                    {t("payments.nextShips.0")}
                    <i>{t("payments.nextShips.1")}</i>
                    {t("payments.nextShips.2")}
                  </EarlyServiceTypography>
                )}
              </Grid>
            </>
          ) : null}
        </Grid>
      );
    }
  };

  return !isAvailableMakePayment ? (
    <Grid container className={classes.cardSpace} direction="row">
      <Paper className={classes.paper} elevation={2}>
        <Grid container direction="column">
          <Grid item style={{ height: 36 }}>
            <Grid container direction="row">
              <Grid item>
                <Typography className={classes.cardHeader}>
                  {t("payments.information")}
                </Typography>
              </Grid>

              <Grid item style={{ marginTop: 5, textAlign: "center" }}>
                <CreditCard className={classes.customIcon} />
                <Typography
                  className={classes.customTypo}
                  style={{ marginTop: -160 }}
                >
                  {t("payments.addAPaymentMethod")}
                </Typography>
                <Button
                  onClick={() => setTab(2)}
                  className={classes.chatButton}
                >
                  {t("payments.add")}
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Paper>
    </Grid>
  ) : !isGoodForInstall ? (
    <Grid container className={classes.cardSpace} direction="row">
      <Paper className={classes.paper} elevation={2}>
        <Grid container direction="column">
          <Grid item style={{ height: 36 }}>
            <Grid container direction="row">
              <Grid item>
                <Typography className={classes.cardHeader}>
                  {t("payments.information")}
                </Typography>
              </Grid>

              <Grid item style={{ marginTop: 5, textAlign: "center" }}>
                <CreditCard className={classes.customIcon} />
                <Typography
                  className={classes.customTypo}
                  style={{ marginTop: -160 }}
                >
                  {t("payments.have2devices")}
                </Typography>
                {vehicles.length > 1 ? (
                  <Button
                    onClick={() => handleClose2DeviceMsg()}
                    className={classes.chatButton}
                  >
                    {t("payments.goBack")}
                  </Button>
                ) : (
                  <></>
                )}
                <Button
                  onClick={() => handleRedirectToHelp()}
                  className={classes.chatButton}
                >
                  {t("help.contactUs")}
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Paper>
    </Grid>
  ) : (
    <Grid>
      <Grid padding="0 20px">
        {isClickAndGoClient ? (
          <Grid
            container
            direction="row"
            justifyContent={isXtraSmall ? "end" : "center"}
            alignItems="center"
            width="100%"
          >
            <Grid style={{ paddingTop: isXtraSmall ? 10 : 50 }}>
              <Typography
                className={classes.DDLHeader}
                sx={{
                  fontSize: isXtraSmall ? "12px" : "20px",
                }}
              >
                {t("payments.appointmentType")}:&nbsp;
              </Typography>
            </Grid>
            <Grid style={{ paddingTop: isXtraSmall ? 10 : 50 }}>
              <Select
                variant="outlined"
                value={selectedApptType}
                onChange={(e) => handleApptTypeChange(e)}
                margin="dense"
                disabled={isApptTypeSelected}
                sx={{
                  ".MuiSelect-select": {
                    fontSize: isXtraSmall ? "14px" : isSmall ? "16px" : "20px",
                  },
                  "&.MuiInputBase-root": {
                    width: isXtraSmall ? "120px" : "180px",
                    height: isXtraSmall ? "30px" : isSmall ? "40px" : "50px",
                  },
                }}
              >
                <MenuItem value="calibration">
                  {t("payments.calibration")}
                </MenuItem>
                <MenuItem value="violationReset">
                  {t("payments.violationReset")}
                </MenuItem>
              </Select>
            </Grid>
            <Grid
              style={{
                paddingTop: isXtraSmall ? 10 : 50,
                marginRight: isXtraSmall ? 0 : 100,
              }}
            >
              <Button
                size="medium"
                variant="contained"
                color="primary"
                style={{
                  maxWidth: isXtraSmall ? 90 : 120,
                  height: isXtraSmall ? 30 : 40,
                  fontSize: isXtraSmall ? "12px" : isSmall ? "14px" : "16px",
                  marginLeft: 20,
                  background: isApptTypeSelected ? "#cf4b5a" : "#1c3659",
                }}
                onClick={() => handleApptTypeBtnClick()}
              >
                {isApptTypeSelected
                  ? t("payments.cancel")
                  : t("payments.select")}
              </Button>
            </Grid>
          </Grid>
        ) : null}

        {!isApptTypeSelected ? (
          <Grid
            container
            direction="row"
            alignItems="center"
            className={classes.formHeaderContainer}
          >
            <Grid
              item
              xs={isXtraSmall ? 0 : 12}
              style={{
                display: "flex",
                justifyContent: "center",
                overflow: "hidden",
                fontSize: isXtraSmall ? "8px" : "14px",
                margin: "auto",
              }}
            >
              {selectedApptType === "calibration" ? (
                t("payments.apptDescCalibration")
              ) : (
                <Box sx={{ flexDirection: "row" }}>
                  <Box>{t("payments.apptDescLockOut1")}</Box>
                  <Box sx={{ textAlign: "center", flexDirection: "column" }}>
                    <span style={{ fontWeight: "bold" }}>
                      {t("payments.apptDescLockOut2")}
                    </span>
                    {t("payments.apptDescLockOut3")}
                  </Box>
                </Box>
              )}
            </Grid>
          </Grid>
        ) : null}
        {ApptPart()}
      </Grid>
    </Grid>
  );
}

MakeClickandGoPayment.propTypes = {
  user: PropTypes.object.isRequired,
  setTab: PropTypes.func,
  paymentMethod: PropTypes.array.isRequired,
  profile: PropTypes.array.isRequired,
  vehicles: PropTypes.array.isRequired,
  states: PropTypes.array.isRequired,
  loadStates: PropTypes.func.isRequired,
  isClickAndGoClient: PropTypes.bool.isRequired,
};

function mapStateToProps(state) {
  return {
    states: state.states,
  };
}

const mapDispatchToProps = {
  loadStates,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(MakeClickandGoPayment);

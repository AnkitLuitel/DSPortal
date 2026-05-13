import React, { useEffect, useState } from "react";
import { connect } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import moment from "moment-timezone";
import { toast } from "react-toastify";
import { langConversionHelper } from "@/_helpers";
import { SaveLoader } from "@/_components";
import { updateMissingInformation } from "../_redux/actions/documentActions";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";

import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import FolderSpecialIcon from "@mui/icons-material/FolderSpecial";
import GavelIcon from "@mui/icons-material/Gavel";
import BadgeIcon from "@mui/icons-material/Badge";
import AppRegistrationIcon from "@mui/icons-material/AppRegistration";
import ListAltIcon from "@mui/icons-material/ListAlt";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import PinIcon from "@mui/icons-material/Pin";
import { DesktopDatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enUS, enAU } from "date-fns/locale";
import { loadAppointments } from "../_redux/actions/appointmentActions";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import Dialog from "@mui/material/Dialog";
import Divider from "@mui/material/Divider";
import Box from "@mui/material/Box";

const useStyles = makeStyles((theme) => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1),
  },
  submit: { margin: theme.spacing(3, 0, 2) },
  buttonIco: { width: 24, height: 24, marginRight: 10, marginTop: 7 },
  inputIco: { opacity: 0.6, color: "#1c355e" },
  closeButton: {
    minWidth: "64px",
    height: "24px",
    color: "#fff",
    width: "36px",
    borderRadius: "3px",
    backgroundColor: "#d1495b",
  },
}));
const formDesign = (condition) => ({
  display: condition ? null : "none",
});

const sexType = [
  { Value: "F", Description: "Female" },
  { Value: "M", Description: "Male" },
];

const MissingRequiredInfo = ({
  user,
  missingInformation,
  updateMissingInformation,
  loadAppointments,
  appointments,
  handleClose,
  handleMissingInfoUpdate,
  closestMissingInfoAppointmentId,
}) => {
  const classes = useStyles();
  const { t, i18n } = useTranslation();
  const [submitting, setSubmitting] = useState(false);

  const [clientHeader, setClientHeader] = useState(false);
  const [vehicleHeader, setVehicleHeader] = useState(false);
  const colorList = langConversionHelper.colorList(i18n.language.slice(0, 2));

  // Client Fields
  const midName = missingInformation.includes("Middle Name");
  const sex = missingInformation.includes("Sex");
  const dlNo = missingInformation.includes("DL Number");
  const crtName =
    missingInformation.includes("Court") ||
    missingInformation.includes("Court Number");
  const caseNo =
    missingInformation.includes("Case Number") ||
    missingInformation.includes("Case Court Number");
  const mslNo = missingInformation.includes("MSL Number");
  const arrestDate = missingInformation.includes("Arrest Date");
  const convDate = missingInformation.includes("Convicted Date");

  // Vehicle Fields
  const vehOwner = missingInformation.includes("Owner Name");
  const insCo = missingInformation.includes("Insurance Company");
  const titleNo = missingInformation.includes("Title Number");
  const odom = missingInformation.includes("Odometer");
  const vehColor = missingInformation.includes("Color");
  const lpNo = missingInformation.includes("License Plate");
  const VINInfo =
    missingInformation.includes("VIN Details") ||
    missingInformation.includes("VIN Length") ||
    missingInformation.includes("Vehicle Identification Number");
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const [closestAppointment, setClosestAppointment] = useState(null);
  const locale = countryCode === "USA" ? enUS : enAU;

  useEffect(() => {
    if (user) {
      loadAppointments(user.clientID);
    }
  }, [user]);

  useEffect(() => {
    if (appointments && appointments.length > 0) {
      const now = new Date();
      const closestAppointmentData = appointments.reduce((prev, curr) => {
        const prevDate = new Date(prev.beginDT);
        const currDate = new Date(curr.beginDT);

        const prevDiff = Math.abs(prevDate - now);
        const currDiff = Math.abs(currDate - now);

        return currDiff < prevDiff ? curr : prev;
      });
      setClosestAppointment(closestAppointmentData);
    }
  }, [appointments]);

  useEffect(() => {
    if (
      midName ||
      sex ||
      dlNo ||
      crtName ||
      caseNo ||
      mslNo ||
      arrestDate ||
      convDate
    ) {
      setClientHeader(true);
    }

    if (vehOwner || insCo || titleNo || odom || vehColor || lpNo || VINInfo) {
      setVehicleHeader(true);
    }
  }, []);

  const { register, errors, handleSubmit, control } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      midName: null,
      sexTypeID: null,
      dlNum: null,
      courtName: null,
      caseNum: null,
      mslNum: null,
      convictionLevelTypeID: null,
      arrestDt: null,
      convictedDT: null,
      reportingAgencyID: null,
      progEOPEligibleDate: null,
      vehOwner: null,
      insurCompany: null,
      titleNum: null,
      mileage: null,
      color: null,
      issuingState: null,
      licensePlate: null,
      vin: null,
    },
  });

  const removeNullValues = (obj) => {
    return Object.fromEntries(
      Object.entries(obj).filter(
        ([, value]) => value !== null && value !== undefined && value !== ""
      )
    );
  };

  const onSubmit = (data) => {
    setSubmitting(true);

    let clientData = removeNullValues({
      appointmentId:
        closestMissingInfoAppointmentId ||
        closestAppointment?.appointmentID ||
        closestAppointment?.appointmentId,
      clientId: user.clientID,
      middleName: data?.midName ?? null,
      sex: data.sexTypeID !== null ? data.sexTypeID.Value : null,
      dlNum: data.dlNum ? data.dlNum : null,
      court: data.courtName ? data.courtName : null,
      caseNum: data.caseNum ? data.caseNum : null,
      mslNum: data.mslNum ? data.mslNum : null,
      arrestDate:
        data.arrestDt !== null
          ? moment(data.arrestDt).format("YYYY-MM-DDTHH:mm:ss")
          : null,
      convictedDate:
        data.convictedDT !== null
          ? moment(data.convictedDT).format("YYYY-MM-DDTHH:mm:ss")
          : null,
    }); 

    let vehicleData = removeNullValues({
      vehOwner: data.vehOwner.trim().length >= 4 ? data.vehOwner.trim() : null,
      insurCompany:
        data.insurCompany.trim().length >= 4 ? data.insurCompany.trim() : null,
      titleNum: data.titleNum.trim().length >= 2 ? data.titleNum.trim() : null,
      vehColor: data.color !== null ? data.color.code : null,
      licensePlate:
        data.licensePlate.trim().length >= 4 ? data.licensePlate.trim() : null,
      vin: data.vin.trim().length > 15 ? data.vin.trim() : null,
      odometer: data.mileage.trim().length >= 1 ? data.mileage.trim() : null,
    });

    let updatedData = {
      ...clientData,
      ...vehicleData,
    };

    updateMissingInformation(updatedData)
      .then(() => {
        toast.success(t('toasts.updatedSuccesfully'));
        handleClose();
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        handleMissingInfoUpdate();
        setSubmitting(false);
      });
  };

  return (
    <>
      <Dialog
        open={true}
        disableEnforceFocus
        onClose={handleClose}
        aria-labelledby="dialog-title"
        aria-describedby="dialog-description"
      >
        <DialogTitle>{t("documents.missingInfoExtended")}</DialogTitle>
        <Divider style={{ color: "#1c355e", borderBottomWidth: 2 }} />
        <DialogContent sx={{ overflowX: "hidden" }}>
          <Grid
            container
            direction="column"
            justifyContent="center"
            style={{ width: 540 }}
          >
            <Grid item>
              <Grid
                container
                direction="row"
                justifyContent="center"
                style={{ paddingTop: 10, paddingLeft: 16, paddingRight: 16 }}
              >
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  style={{ width: "100%" }}
                >
                  <Grid
                    item
                    style={{ display: clientHeader === true ? null : "none" }}
                  >
                    <Grid
                      container
                      alignItems="center"
                      justifyContent="center"
                      direction="column"
                      style={{ color: "#1c355e", fontWeight: 600 }}
                    >
                      {t("registration.client")} {t("profile.information")}
                    </Grid>
                  </Grid>
                  <Grid item xs={12} style={formDesign(midName)}>
                    <TextField
                      name="midName"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="midName"
                      label={t("documents.midName")}
                      disabled={submitting}
                      error={!!errors.midName}
                      helperText={errors.midName ? errors.midName.message : ""}
                      inputRef={register({
                        minLength: {
                          value: 2,
                          message: t("documents.minLength"),
                        },
                        maxLength: {
                          value: 100,
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonOutlineOutlinedIcon
                              className={classes.inputIco}
                            />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} style={formDesign(sex)}>
                    <Controller
                      name="sexTypeID"
                      render={(props) => (
                        <Autocomplete
                          {...props}
                          id="sexTypeID"
                          options={sexType}
                          getOptionLabel={(option) => option.Description}
                          isOptionEqualToValue={(option, value) => {
                            return option.Description === value.Description;
                          }}
                          onChange={(_, data) => props.onChange(data)}
                          disabled={submitting}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              size="small"
                              margin="normal"
                              label={t("documents.sex")}
                              placeholder={t("documents.sex")}
                              variant="outlined"
                              error={!!errors.sexTypeID}
                              helperText={
                                errors.sexTypeID ? errors.sexTypeID.message : ""
                              }
                              InputLabelProps={{
                                shrink: true,
                              }}
                            />
                          )}
                        />
                      )}
                      control={control}
                    />
                  </Grid>
                  <Grid item xs={12} style={formDesign(dlNo)}>
                    <TextField
                      name="dlNum"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="dlNum"
                      label={t("documents.dlNum")}
                      disabled={submitting}
                      // error={!!errors.dlNum}
                      helperText={errors.dlNum ? errors.dlNum.message : ""}
                      onInput={(e) => {
                        e.target.value = e.target.value
                          .toString()
                          .toUpperCase()
                          .slice(0, 20);
                      }}
                      inputRef={register({
                        // minLength: {
                        //   value: 4,
                        //   message: t("documents.dlNumminLength"),
                        // },
                        maxLength: {
                          value: 20,
                          // message: t("documents.dlNumMaxLength"),
                        },
                        setValueAs: (value) => {
                          return value.trim();
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <BadgeIcon className={classes.inputIco} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} style={formDesign(crtName)}>
                    <TextField
                      name="courtName"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="courtName"
                      label={t("profile.court")}
                      disabled={submitting}
                      error={!!errors.courtName}
                      helperText={
                        errors.courtName ? errors.courtName.message : ""
                      }
                      inputRef={register({
                        minLength: {
                          value: 4,
                          message: t("documents.dlNumminLength"),
                        },
                        maxLength: {
                          value: 100,
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <GavelIcon className={classes.inputIco} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} style={formDesign(caseNo)}>
                    <TextField
                      name="caseNum"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="caseNum"
                      label={t("documents.caseNum")}
                      disabled={submitting}
                      error={!!errors.caseNum}
                      helperText={errors.caseNum ? errors.caseNum.message : ""}
                      inputRef={register({
                        minLength: {
                          value: 2,
                          message: t("documents.minLength"),
                        },
                        maxLength: {
                          value: 50,
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <FolderSpecialIcon className={classes.inputIco} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} style={formDesign(mslNo)}>
                    <TextField
                      name="mslNum"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="mslNum"
                      label={t("documents.mslNum")}
                      disabled={submitting}
                      error={!!errors.mslNum}
                      helperText={errors.mslNum ? errors.mslNum.message : ""}
                      inputRef={register({
                        minLength: {
                          value: 2,
                          message: t("documents.minLength"),
                        },
                        maxLength: {
                          value: 50,
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <FolderSpecialIcon className={classes.inputIco} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} style={formDesign(arrestDate)}>
                    <LocalizationProvider
                      dateAdapter={AdapterDateFns}
                      adapterLocale={locale}
                    >
                      <Controller
                        control={control}
                        name="arrestDt"
                        render={(props) => (
                          <DesktopDatePicker
                            {...props}
                            id="arrestDt"
                            label={t("documents.arrestDt")}
                            inputFormat={
                              countryCode === "USA"
                                ? "MM/dd/yyyy"
                                : "dd/MM/yyyy"
                            }
                            disableFuture
                            openTo="year"
                            views={["year", "month", "day"]}
                            // disabled={disableInputs}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                fullWidth
                                margin="normal"
                                size="small"
                                error={!!errors.arrestDt}
                                helperText={
                                  errors.arrestDt ? errors.arrestDt.message : ""
                                }
                                InputLabelProps={{ shrink: true }}
                              />
                            )}
                          />
                        )}
                        size="small"
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} style={formDesign(convDate)}>
                    <LocalizationProvider
                      dateAdapter={AdapterDateFns}
                      adapterLocale={locale}
                    >
                      <Controller
                        name="convictedDT"
                        control={control}
                        render={(props) => (
                          <DesktopDatePicker
                            {...props}
                            id="convictedDT"
                            label={t("documents.convictedDt")}
                            inputFormat={
                              countryCode === "US" ? "MM/dd/yyyy" : "dd/MM/yyyy"
                            }
                            minDate={moment().subtract(20, "years")}
                            maxDate={moment()}
                            views={["year", "month", "day"]}
                            disabled={submitting}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                fullWidth
                                margin="normal"
                                size="small"
                                error={!!errors.arrestDt}
                                helperText={
                                  errors.arrestDt ? errors.arrestDt.message : ""
                                }
                                InputLabelProps={{ shrink: true }}
                              />
                            )}
                          />
                        )}
                      />
                    </LocalizationProvider>
                  </Grid>

                  <Grid
                    item
                    style={{ display: vehicleHeader === true ? null : "none" }}
                  >
                    <Grid
                      container
                      alignItems="center"
                      justifyContent="center"
                      direction="column"
                      style={{
                        color: "#1c355e",
                        fontWeight: 600,
                        marginTop: clientHeader ? "10px" : "0px",
                      }}
                    >
                      {t("profile.vehicle")} {t("profile.information")}
                    </Grid>
                  </Grid>

                  <Grid item xs={12} style={formDesign(vehOwner)}>
                    <TextField
                      name="vehOwner"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="vehOwner"
                      label={t("documents.vehOwner")}
                      disabled={submitting}
                      error={!!errors.vehOwner}
                      helperText={
                        errors.vehOwner ? errors.vehOwner.message : ""
                      }
                      inputRef={register({
                        minLength: {
                          value: 4,
                          message: t("documents.dlNumminLength"),
                        },
                        maxLength: {
                          value: 100,
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonOutlineOutlinedIcon
                              className={classes.inputIco}
                            />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} style={formDesign(insCo)}>
                    <TextField
                      name="insurCompany"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="insurCompany"
                      label={t("documents.insuranceCompany")}
                      disabled={submitting}
                      error={!!errors.insurCompany}
                      helperText={
                        errors.insurCompany ? errors.insurCompany.message : ""
                      }
                      inputRef={register({
                        minLength: {
                          value: 3,
                          message: t("documents.minLengthThree"),
                        },
                        maxLength: {
                          value: 100,
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <VerifiedUserIcon className={classes.inputIco} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} style={formDesign(titleNo)}>
                    <TextField
                      name="titleNum"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="titleNum"
                      label={t("documents.titleNumber")}
                      disabled={submitting}
                      error={!!errors.titleNum}
                      helperText={
                        errors.titleNum ? errors.titleNum.message : ""
                      }
                      onInput={(e) => {
                        e.target.value = e.target.value
                          .toString()
                          .toUpperCase()
                          .slice(0, 20);
                        e.target.value = e.target.value.replace(
                          /[^A-Z0-9-]/g,
                          ""
                        );
                      }}
                      inputRef={register({
                        minLength: {
                          value: 2,
                          message: t("documents.minLength"),
                        },
                        maxLength: {
                          value: 20,
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <ListAltIcon className={classes.inputIco} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} style={formDesign(odom)}>
                    <TextField
                      name="mileage"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="mileage"
                      label={t("documents.odometer")}
                      disabled={submitting}
                      error={!!errors.mileage}
                      helperText={errors.mileage ? errors.mileage.message : ""}
                      onInput={(e) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, "");
                      }}
                      inputRef={register({
                        pattern: {
                          value: /^\d+$/,
                          message: t("documents.odometerNumeric"),
                        },
                        maxLength: {
                          value: 6,
                          message: t("documents.odometerMaxLength"),
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PinIcon className={classes.inputIco} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} style={formDesign(vehColor)}>
                    <Controller
                      name="color"
                      render={(props) => (
                        <Autocomplete
                          {...props}
                          id="color"
                          options={colorList}
                          getOptionLabel={(option) => option.label}
                          isOptionEqualToValue={(option, value) =>
                            value.label === option.label
                          }
                          onChange={(_, data) => props.onChange(data)}
                          disabled={submitting}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              size="small"
                              margin="normal"
                              label={t("documents.color")}
                              placeholder={t("documents.selectColor")}
                              variant="outlined"
                              error={!!errors.color}
                              helperText={
                                errors.color ? errors.color.message : ""
                              }
                              InputLabelProps={{
                                shrink: true,
                              }}
                            />
                          )}
                        />
                      )}
                      control={control}
                    />
                  </Grid>

                  <Grid item xs={12} style={formDesign(lpNo)}>
                    <TextField
                      name="licensePlate"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="licensePlate"
                      label={t("documents.licPlate")}
                      disabled={submitting}
                      error={!!errors.licensePlate}
                      helperText={
                        errors.licensePlate ? errors.licensePlate.message : ""
                      }
                      onInput={(e) => {
                        e.target.value = e.target.value
                          .toString()
                          .toUpperCase()
                          .slice(0, 10);
                      }}
                      inputRef={register({
                        minLength: {
                          value: 4,
                          message: t("documents.dlNumminLength"),
                        },
                        maxLength: {
                          value: 10,
                        },
                        setValueAs: (value) => {
                          return value.trim();
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AppRegistrationIcon className={classes.inputIco} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} style={formDesign(VINInfo)}>
                    <TextField
                      name="vin"
                      variant="outlined"
                      margin="normal"
                      fullWidth
                      size="small"
                      id="vin"
                      label={t("documents.vinLong")}
                      disabled={submitting}
                      error={!!errors.vin}
                      helperText={errors.vin ? errors.vin.message : ""}
                      onInput={(e) => {
                        e.target.value = e.target.value
                          .toString()
                          .toUpperCase()
                          .slice(0, 17);
                        e.target.value = e.target.value.replace(
                          /[^A-Z0-9-]/g,
                          ""
                        );
                      }}
                      inputRef={register({
                        minLength: {
                          value: 16,
                          message: t("documents.vinValid"),
                        },
                      })}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <DirectionsCarIcon className={classes.inputIco} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  {/* </Grid> */}

                  <Grid
                    item
                    xs={12}
                    style={{
                      paddingTop: 0,
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    {submitting === false ? (
                      <Button
                        type="submit"
                        size="medium"
                        variant="contained"
                        color="primary"
                        disabled={submitting}
                        className={classes.submit}
                      >
                        {t("buttons.updateButton")}
                      </Button>
                    ) : (
                      <SaveLoader />
                    )}
                  </Grid>
                  {/* )} */}
                  <Grid item xs={12} style={{ textAlign: "right" }}>
                    <Box
                      sx={{
                        color: "red",
                        display: "inline",
                        cursor: "pointer",
                      }}
                      onClick={handleClose}
                    >
                      {t("buttons.closeButton").toUpperCase()}
                    </Box>
                  </Grid>
                </form>
              </Grid>
              {/* )  */}
            </Grid>
          </Grid>
          {/* )} */}
        </DialogContent>
      </Dialog>
    </>
  );
};

MissingRequiredInfo.propTypes = {
  appointments: PropTypes.array,
  updateMissingInformation: PropTypes.func,
  loadAppointments: PropTypes.func,
  user: PropTypes.object,
  missingInformation: PropTypes.array,
  onChange: PropTypes.func,
  handleClose: PropTypes.func,
  handleMissingInfoUpdate: PropTypes.func,
  closestMissingInfoAppointmentId: PropTypes.number,
};

function mapStateToProps(state) {
  return {
    appointments: state.appointments,
  };
}

const mapDispatchToProps = {
  updateMissingInformation,
  loadAppointments,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(MissingRequiredInfo);

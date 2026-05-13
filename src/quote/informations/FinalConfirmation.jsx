import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Cookies from "universal-cookie";

import { SaveLoader, BarLoader } from "@/_components";
import { accountService, enrolleeService } from "@/_services";

import confetti from "canvas-confetti";
import makeStyles from "@mui/styles/makeStyles";
import { saveProfile } from "../../_redux/actions/profileActions";
import { Monitech } from "../../_helpers/BrandConstants";
import AppleIcon from "@mui/icons-material/Apple";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";

const useStyles = makeStyles((theme) => ({
  submit: {
    width: "100%",
    height: 50,
    backgroundColor: "#1c355e",
    color: "#fff",
    "&:hover": { backgroundColor: "#162a4b" },
  },
  inputIco: { opacity: 0.6, color: "#1c355e" },
  paper: {
    width: "100%",
    marginTop: "16px",
    [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    [theme.breakpoints.down("md")]: { padding: theme.spacing(2) },
  },
}));

const FinalConfirmation = ({ saveProfile, appointments }) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const cookies = new Cookies();
  const brand = cookies.get("lsEnrollmentReferral") || "LifeSafer";
  const potentionInfoClient = JSON.parse(
    sessionStorage.getItem("potentionInfoClient"),
  );

  let deviceTypes = {
    IID: "Ignition Interlock",
    PAM: "Portable Alcohol Monitor",
    ISA: "Intelligent Speed Assistance",
  };

  const fireExplosion = () => {
    const defaults = {
      startVelocity: 30,
      spread: 360,
      ticks: 60,
      zIndex: 1000,
      particleCount: 120,
    };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    confetti({
      ...defaults,
      origin: { x: randomInRange(0.2, 0.4), y: 0.6 },
    });

    confetti({
      ...defaults,
      origin: { x: randomInRange(0.6, 0.8), y: 0.6 },
    });
  };

  const fireConfetti = () => {
    fireExplosion();
    setTimeout(fireExplosion, 400);
    setTimeout(fireExplosion, 800);
  };

  useEffect(() => fireConfetti(), []);

  const validatePassword = (value) => {
    if (!value) return t("registration.passwordRequired");
    if (
      !/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,24}$/.test(value)
    )
      return t("registration.passwordPattern");
    return "";
  };

  const validateConfirmPassword = (value, pwd) => {
    if (!value) return t("registration.confirmPasswordRequired");
    if (value !== pwd) return t("account.confirmPasswordValid");
    return "";
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);

    setErrors((prev) => ({
      ...prev,
      password: validatePassword(value),
      confirmPassword: validateConfirmPassword(confirmPassword, value),
    }));
  };

  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmPassword(value);

    setErrors((prev) => ({
      ...prev,
      confirmPassword: validateConfirmPassword(value, password),
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!password) newErrors.password = t("account.passwordRequired");
    else if (
      !/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,24}$/.test(
        password,
      )
    )
      newErrors.password = t("account.passwordPattern");
    if (!confirmPassword)
      newErrors.confirmPassword = t("account.confirmPasswordRequired");
    else if (confirmPassword !== password)
      newErrors.confirmPassword = t("account.confirmPasswordValid");
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const clientData = JSON.parse(sessionStorage.getItem("clientData"));
      const user = cookies.get("lifesaferUser");

      if (!clientData || !user) {
        toast.error(t("quote.sessionExpired"));
        return;
      }

      await saveProfile(clientData.clientID, {
        ...clientData,
        userID: potentionInfoClient?.userId,
        jurisdictionID: potentionInfoClient?.jurisdictionID,
      });

      await accountService.resetProfilePassword(
        potentionInfoClient?.userId,
        password,
      );

      const emailObj = {
        emailAddress: clientData.email,
        brandIdentifier: brand === Monitech ? "monitechiid" : brand,
        silent: true,
      };

      const message = await enrolleeService.sendVerifyCode(emailObj);

      toast.success(t("profile.updateComplete"));

      sessionStorage.removeItem("clientData");
      sessionStorage.removeItem("lastActiveQuoteStep");
      sessionStorage.removeItem("quoteStep");
      sessionStorage.removeItem("infoStep");
      sessionStorage.removeItem("potentionInfoClient");
      sessionStorage.removeItem("completed_ADDRESS");
      sessionStorage.removeItem("completed_LOSS");
      sessionStorage.removeItem("completed_STATE");
      sessionStorage.removeItem("appointmentCreatedFlag");

      cookies.remove("lifesaferUser", { path: "/" });

      window.location.href = `${process.env.CP_URL}/account/transfer/${message}-${potentionInfoClient?.userId}-${clientData?.clientID}`;
    } catch (error) {
      console.error(error);

      let errMess = error.message;
      errMess = errMess.split(":").pop().replace('"', "").slice(0, -2);

      toast.error(t("toasts.updateFailed") + " " + errMess);
    } finally {
      setSubmitting(false);
    }
  };

  const appointment = appointments?.[0];
  const formatAppointmentDate = (beginDT) => {
    if (!beginDT) return {};
    const date = new Date(beginDT);
    return {
      weekday: date.toLocaleDateString("en-US", { weekday: "long" }),
      fullDate: date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
    };
  };
  const { weekday, fullDate, time } = formatAppointmentDate(
    appointment?.beginDT,
  );

  const start = appointment?.beginDT ? new Date(appointment.beginDT) : null;
  const end = start
    ? new Date(start.getTime() + (appointment.duration ?? 60) * 60000)
    : null;

  const vehicleText = appointment?.vehicleID
    ? `installation for ${appointment?.vehYear} ${appointment?.make} ${appointment?.model}`
    : "installation";

  const calendarData =
    appointment && start && end
      ? {
          title: `${deviceTypes[appointment.deviceType]} ${vehicleText}`,
          description: `${deviceTypes[appointment.deviceType]} ${vehicleText} in ${appointment.locationName}, ${appointment.city}, ${appointment.state}`,
          location: `${appointment.locationName}, ${appointment.city}, ${appointment.state}`,
          start,
          end,
        }
      : null;

  const formatDateForGoogle = (date) =>
    date.toISOString().replace(/-|:|\.\d+/g, "");
  const formatDateForICS = (date) =>
    date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const createGoogleCalendarUrl = ({
    title,
    description,
    location,
    start,
    end,
  }) => {
    if (!title || !description || !location || !start || !end) return "#";
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      details: description,
      location,
      dates: `${formatDateForGoogle(start)}/${formatDateForGoogle(end)}`,
    });
    return `https://www.google.com/calendar/render?${params.toString()}`;
  };

  const downloadICS = ({ title, description, location, start, end }) => {
    if (!title || !description || !location || !start || !end) return;

    const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:${title}
DESCRIPTION:${description}
LOCATION:${location}
DTSTART:${formatDateForICS(start)}
DTEND:${formatDateForICS(end)}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    window.location.href = url;

    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const formatDateForOutlook = (date) => date.toISOString();

  const createOutlookCalendarUrl = ({
    title,
    description,
    location,
    start,
    end,
  }) => {
    if (!title || !description || !location || !start || !end) return "#";
    const params = new URLSearchParams({
      path: "/calendar/action/compose",
      rru: "addevent",
      startdt: formatDateForOutlook(start),
      enddt: formatDateForOutlook(end),
      subject: title,
      body: description,
      location,
    });
    return `https://outlook.live.com/owa/?${params.toString()}`;
  };

  const handleCalendarSelect = (type) => {
    if (!calendarData) return;
    if (type === "google")
      window.open(createGoogleCalendarUrl(calendarData), "_blank");
    if (type === "apple") downloadICS(calendarData);
    if (type === "outlook")
      window.open(createOutlookCalendarUrl(calendarData), "_blank");
    if (type === "ical") downloadICS(calendarData);
    setAnchorEl(null);
  };

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handlePaste = (event) => {
    event.preventDefault();
  };

  if (submitting) {
    return (
      <Grid
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          height: "100vh",
        }}
      >
        <BarLoader />
      </Grid>
    );
  }

  return (
    <Box
      textAlign="center"
      p={3}
      sx={{ maxWidth: { xs: "100%", sm: "440px" } }}
    >
      <Typography variant="h5" sx={{ fontWeight: "bold" }} color="#4da3ff">
        {t("quote.booked")}
      </Typography>
      <Typography>{t("quote.confirmationSent")}</Typography>

      {appointments?.[0]?.CurrentState !== "Undefined" && appointment ? (
        <Paper elevation={2} sx={{ padding: "16px", marginTop: "16px" }}>
          <Typography sx={{ fontWeight: "bold", fontSize: "18px" }}>
            {weekday}, {fullDate}
          </Typography>
          <Typography>
            {t("quote.at")} {time}
          </Typography>
          <Typography sx={{ mt: "16px", color: "#707070" }}>
            {t("quote.youWillBeGoing")}
          </Typography>
          <Typography sx={{ fontWeight: "bold", fontSize: "18px" }}>
            {appointment?.address1}, {appointment?.address2} <br />
            {appointment?.city}, {appointment?.state} {appointment?.zip}
          </Typography>
          {appointment?.vehicleID !== null ? (
            <Typography color="#707070">
              {t("quote.installDevice", {
                deviceType: deviceTypes[appointment?.deviceType]?.toLowerCase(),
              })}
            </Typography>
          ) : (
            <Typography color="#707070">
              {t("quote.installDevicePAM", {
                deviceType: deviceTypes[appointment?.deviceType]?.toLowerCase(),
              })}
            </Typography>
          )}
          {appointment?.vehicleID !== null && (
            <Typography sx={{ fontWeight: "bold", fontSize: "18px" }}>
              {appointment?.vehYear} {appointment?.make} {appointment?.model}
            </Typography>
          )}
        </Paper>
      ) : (
        <Grid
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginTop: "16px",
          }}
        >
          <BarLoader />
        </Grid>
      )}

      <Box sx={{ mt: "8px" }}>
        <Button onClick={handleMenuOpen}>
          <span>{t("quote.addTo")} </span>
          <span style={{ color: "#4da3ff", marginLeft: "8px" }}>
            {t("quote.calendar")}
          </span>
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => handleCalendarSelect("google")}>
            <img
              style={{ width: 24, height: 24, marginRight: 8 }}
              src={"../src/_images/calendar_google.png"}
              alt=""
            />
            {t("quote.googleCalendar")}
          </MenuItem>
          <MenuItem onClick={() => handleCalendarSelect("apple")}>
            <AppleIcon sx={{ mr: 1 }} />
            {t("quote.appleCalendar")}
          </MenuItem>
          <MenuItem onClick={() => handleCalendarSelect("outlook")}>
            <img
              style={{ width: 20, height: 20, marginRight: 8 }}
              src={"../src/_images/outlook_icon.png"}
              alt=""
            />
            {t("quote.outlookCalendar")}
          </MenuItem>
          <MenuItem onClick={() => handleCalendarSelect("ical")}>
            <CalendarMonthOutlinedIcon sx={{ mr: 1 }} /> {t("quote.iCalFile")}
          </MenuItem>
        </Menu>
      </Box>

      <Box mt={3} p={3} bgcolor="#eef6ff" borderRadius={2}>
        <Typography
          fontWeight={600}
          sx={{ textAlign: "left", fontSize: "18px" }}
        >
          {t("quote.createAccount")}
        </Typography>
        <Typography mb={2} sx={{ textAlign: "left" }}>
          {t("quote.finalConfirmationDescription")}
        </Typography>

        <form onSubmit={onSubmit}>
          <FormControl sx={{ width: "100%" }}>
            <InputLabel sx={{ fontWeight: "bold", transform: "none" }}>
              {t("quote.createPassword")}
            </InputLabel>
            <TextField
              fullWidth
              size="small"
              type={showPassword ? "text" : "password"}
              placeholder={t("quote.password")}
              value={password}
              // onChange={(e) => setPassword(e.target.value)}
              onChange={handlePasswordChange}
              error={!!errors.password}
              helperText={errors.password}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon className={classes.inputIco} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <IconButton
                    sx={{ background: "#fff" }}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                ),
              }}
              sx={{
                marginTop: "24px",
                "& .MuiInputBase-input": { backgroundColor: "white" },
                "& .MuiInputBase-root": { backgroundColor: "white" },
              }}
            />
          </FormControl>

          <FormControl sx={{ width: "100%", marginTop: "24px" }}>
            <InputLabel sx={{ fontWeight: "bold", transform: "none" }}>
              {t("quote.confirmFinalPassword")}
            </InputLabel>
            <TextField
              fullWidth
              size="small"
              type="password"
              placeholder={t("quote.password")}
              value={confirmPassword}
              onPaste={handlePaste}
              // onChange={(e) => setConfirmPassword(e.target.value)}
              onChange={handleConfirmPasswordChange}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon className={classes.inputIco} />
                  </InputAdornment>
                ),
              }}
              sx={{
                marginTop: "24px",
                "& .MuiInputBase-input": { backgroundColor: "white" },
                "& .MuiInputBase-root": { backgroundColor: "white" },
              }}
            />
          </FormControl>

          <Box mt={3} textAlign="center">
            <Grid container direction="column">
              <Grid
                item
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {submitting ? (
                  <SaveLoader />
                ) : (
                  <Button type="submit" className={classes.submit}>
                    {t("quote.createAccountBtn")}
                  </Button>
                )}
              </Grid>
            </Grid>
          </Box>
        </form>
      </Box>
    </Box>
  );
};

FinalConfirmation.propTypes = {
  saveProfile: PropTypes.func,
  loadAppointments: PropTypes.func,
  appointments: PropTypes.array,
};

const mapStateToProps = (state) => ({ profile: state.profile });
const mapDispatchToProps = { saveProfile };

export default connect(mapStateToProps, mapDispatchToProps)(FinalConfirmation);
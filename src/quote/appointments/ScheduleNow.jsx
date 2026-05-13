import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import {
  LocalizationProvider,
  StaticDatePicker,
  PickersDay,
} from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { connect } from "react-redux";
import {
  loadAvailableDates,
  loadLocation,
  loadAvailableHours,
  createAppointment,
} from "../../_redux/actions/appointmentActions";
import MiniCalendar from "./MiniCalendar";
import { TimeLoader, BarLoader } from "@/_components";
import makeStyles from "@mui/styles/makeStyles";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import moment from "moment-timezone";
import { utilities, langConversionHelper } from "@/_helpers";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import useMediaQuery from "@mui/material/useMediaQuery";
import { isSameDay } from "date-fns";
import { GreenButton } from "../../_helpers/customMUI";
import TextField from "@mui/material/TextField";
import { enUS, enAU, es } from "date-fns/locale";
import Cookies from "universal-cookie";

const useStyles = makeStyles(() => ({
  cardHeader: {
    fontSize: 24,
    fontWeight: 600,
  },
}));

const ScheduleNow = ({
  setStep,
  setScheduleOpen,
  potentionInfoClient,
  loadLocation,
  loadAvailableDates,
  availableDates,
  loadAvailableHours,
  availableHours,
  createAppointment,
}) => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [showMonthly, setShowMonthly] = useState(false);
  const countryCode = sessionStorage.getItem("LSCountryCode");
  // const [quoteUploadOpen, setQuoteUploadOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState();
  const [serviceType, setServiceType] = useState();
  const classes = useStyles();
  const [selectedHour, setSelectedHour] = useState();
  const [selectedBay, setSelectedBay] = useState(0);
  const { t, i18n } = useTranslation();
  const isDesktop = useMediaQuery("(min-width:900px)");
  const cookies = new Cookies();
  const [locale, setLocale] = useState(countryCode === "USA" ? enUS : enAU);
  const siteCountry = cookies.get("siteCountry");

  useEffect(() => {
    if (potentionInfoClient?.locationID) {
      loadLocation(potentionInfoClient?.locationID).catch((error) =>
        console.log("Loading locations failed. " + error),
      );
    }
    setServiceType("Installation");
    setSelectedMonth(new Date());
  }, []);

  function formatDate(date) {
    var d = new Date(date),
      month = "" + (d.getMonth() + 1),
      day = "" + d.getDate(),
      year = d.getFullYear();

    if (month.length < 2) month = "0" + month;
    if (day.length < 2) day = "0" + day;

    return [year, month, day].join("-");
  }

  useEffect(() => {
    if (
      selectedMonth !== undefined &&
      serviceType !== undefined &&
      potentionInfoClient?.clientID &&
      potentionInfoClient?.locationID
    ) {
      const month = selectedMonth.getMonth() + 1;
      const day = selectedMonth.getDate();
      const formattedAptDate = `${selectedMonth.getFullYear()}-${
        month < 10 ? `0${month}` : month
      }-${day < 10 ? `0${day}` : day}`;

      loadAvailableDates(
        potentionInfoClient.clientID,
        potentionInfoClient?.locationID,
        "IID",
        serviceType,
        formattedAptDate
      ).catch((error) => console.log("Loading dates failed! " + error));
    }
  }, [selectedMonth, serviceType]);

  useEffect(() => {
    if (selectedDate) {
      let formattedDate = formatDate(selectedDate);
      loadAvailableHours(
        potentionInfoClient.clientID,
        potentionInfoClient?.locationID,
        "IID",
        "Installation",
        formattedDate
      ).catch((error) => {
        console.log("Loading available hours failed! " + error);
      });
    }
  }, [selectedDate]);

  useEffect(() => {
    if (i18n.language.startsWith("en")) {
      if (siteCountry === "Australia") {
        setLocale(enAU);
      } else {
        setLocale(enUS);
      }
    } else {
      setLocale(es);
    }
  }, [i18n.language]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedHour(null);
  };

  const handleClick = (h, b) => {
    setSelectedHour(h);
    setSelectedBay(b);
  };

  const handleSaveAppointment = async () => {
    // setSubmitting(true);
    let dateString =
      moment(new Date(selectedDate)).format("YYYY-MM-DD") +
      " " +
      utilities.convertTo24H(selectedHour?.hour);

    let aptDateTimeUTC = dateString; //not utc time. We just keep the time as it is. No conversion when saving the apt to the DB.

    let apptDTFormatted =
      utilities.getMonthName(selectedDate) + " " + selectedDate.getDate();
    const vehicleParts = potentionInfoClient?.vehicle?.split(" ");

    let vehicleData = {};

    if (potentionInfoClient?.deviceType !== "PAM") {
      vehicleData = {
        vehYear: vehicleParts[0] || null,
        make: vehicleParts[1] || null,
        model: vehicleParts[2] || null,
      };
    }

    let appointmentData = {
      appointmentID: 0,
      vehicleID: potentionInfoClient.vehicleID,
      clientID: potentionInfoClient?.clientID,
      beginDT: aptDateTimeUTC,
      appointmentDate: apptDTFormatted,
      appointmentTime: selectedHour?.hour,
      serviceID:
        potentionInfoClient?.deviceType === "IID"
          ? 1
          : potentionInfoClient?.deviceType === "PAM"
          ? 290
          : potentionInfoClient?.deviceType === "ISA"
          ? 396
          : 0,
      appointmentStatusID: 1,
      appointmentType: "Installation",
      locationID: potentionInfoClient?.locationID,
      bayID: selectedBay,
      locationName: potentionInfoClient?.locationName,
      address1: potentionInfoClient?.locationAddress1,
      address2: potentionInfoClient?.locationAddress2,
      city: potentionInfoClient?.locationCity,
      state: potentionInfoClient?.locationState,
      zip: potentionInfoClient?.locationZip,
      deviceType: potentionInfoClient?.deviceType,
      // vehYear: vehicleParts[0] || null,
      // make: vehicleParts[1] || null,
      // model: vehicleParts[2] || null,
      ...vehicleData,
    };

    try {
      createAppointment(appointmentData)
        .then(() => {
          toast.success(t("appointments.apptSaveSuccess"));
        })
        .catch(() => {
          toast.error(t("appointments.appointmentNotSaved"));
        });
      setStep("Information");
      setScheduleOpen(false);
      sessionStorage.setItem("appointmentCreatedFlag", true);
    } catch (error) {
      console.error("Error getting enrollment:", error);
      let errMess = error.message;
      errMess = errMess?.split(":").pop().replace('"', "").slice(0, -2);
      toast.error(errMess);
    }
  };

  // const today = new Date();
  // const dateMonth = today.toLocaleString("default", { month: "long" });

  const firstAvailableDate =
    availableDates?.length && availableDates[0]?.date
      ? (() => {
          const [month, day, year] = availableDates[0]?.date
            ?.split(" ")[0]
            ?.split("/");
          return new Date(year, month - 1, day);
        })()
      : null;

  const dateMonth = firstAvailableDate
    ? firstAvailableDate.toLocaleString("default", { month: "long" })
    : "";

  function IsDayNotAvailable(day) {
    var date = new Date(day);
    const formattedDate =
      (date.getMonth() > 8
        ? date.getMonth() + 1
        : "0" + (date.getMonth() + 1)) +
      "/" +
      (date.getDate() > 9 ? date.getDate() : "0" + date.getDate()) +
      "/" +
      date.getFullYear();
    if (availableDates[0].CurrentState === "Undefined") {
      return false;
    } else {
      var found = { val: false };
      for (var i = 0; i < availableDates.length; i++) {
        if (
          availableDates[i].date &&
          availableDates[i].date != undefined &&
          availableDates[i].date.substr(0, 10) == formattedDate
        ) {
          found.val = true;
          break;
        }
      }
      return !found.val;
    }
  }

  // function renderCustomDay(date, selectedDates, pickersDayProps) {
  //   return (
  //     <PickersDay
  //       sx={{
  //         color: "#76bc21",
  //         cursor: "pointer",
  //         backgroundColor: "white",
  //         boxShadow: "0 2px 3px rgba(0,0,0,0.2)",
  //         fontWeight: 600,
  //         "&:hover": {
  //           color: "white",
  //           backgroundColor: "#76bc21",
  //           boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
  //         },
  //         "&.MuiPickersDay-today": {
  //           border: "none",
  //         },
  //         "&.Mui-selected": {
  //           color: "white",
  //           backgroundColor: "#76bc21",
  //         },
  //         "&.Mui-disabled": {
  //           boxShadow: "none",
  //         },
  //       }}
  //       {...pickersDayProps}
  //     />
  //   );
  // }

  const renderCustomDay = (day, _value, pickersDayProps) => {
    const isAvailable = !IsDayNotAvailable(day);
    const todayDot = isSameDay(day, new Date());
    const selected = pickersDayProps.selected;

    return (
      <PickersDay
        {...pickersDayProps}
        disabled={!isAvailable}
        sx={{
          width: 44,
          height: 44,
          borderRadius: 1,
          bgcolor: isAvailable ? "#f2f2f2 !important" : "none",
          cursor: isAvailable ? "pointer" : "not-allowed",
          color: isAvailable ? "" : "#ddd",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",

          border: todayDot ? "2px solid #e0f0ff" : "1px solid transparent",

          boxShadow: selected ? "0 4px 10px #76bc21" : "none",

          // "&:hover": isAvailable
          //   ? {
          //       bgcolor: "#e0f0ff",
          //     }
          //   : {},

          "&.Mui-selected": {
            color: "#000",
            // "&:hover": {
            //   bgcolor: "#76bc21",
            // },
          },

          "&.MuiDayPicker-weekDayLabel": {
            width: "42px",
          },

          "&.Mui-disabled": {
            // bgcolor: "",
            color: "#ccc",
          },
          "&.MuiPickersDay-today::after": {
            content: '""',
            width: 5,
            height: 5,
            backgroundColor: "#1c355e",
            borderRadius: "50%",
            position: "absolute",
            bottom: 4,
            left: "50%",
            transform: "translateX(-50%)",
            pointerEvents: "none",
          },
        }}
      />
    );
  };

  const getTimePeriod = (hour) => {
    const h =
      hour?.includes("AM") || hour?.includes("PM")
        ? new Date(`1970-01-01 ${hour}`).getHours()
        : parseInt(hour?.split(":")[0], 10);

    if (h < 12) return "morning";
    if (h < 17) return "afternoon";
    return "evening";
  };

  const groupedHours = {
    morning: [],
    afternoon: [],
    evening: [],
  };

  availableHours?.forEach((time) => {
    const period = getTimePeriod(time?.hour);
    groupedHours[period].push(time);
  });

  const renderSection = (title, times) => {
    if (!times.length) return null;

    return (
      <Box mb={2}>
        <Typography mb={1} sx={{ fontWeight: 600 }}>
          {title}
        </Typography>

        <Box
          display="grid"
          sx={{ gridTemplateColumns: "repeat(3, 1fr)" }}
          gap={1}
        >
          {times.map((time) => (
            <Box
              key={time.hour}
              onClick={() => handleClick(time, time.bayID)}
              sx={{
                paddingX: "10px",
                paddingY: "8px",
                height: "40px !important",
                borderRadius: 1,
                cursor: "pointer",
                textAlign: "center",
                maxWidth: "250px",
                bgcolor: selectedHour === time ? "#cfe8fd" : "#fff",
                "&:hover": {
                  bgcolor: "#cfe8fd",
                  boxShadow:
                    selectedHour === time
                      ? "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px"
                      : "none",
                },
                border: "0.5px solid #ddd",
                boxShadow:
                  selectedHour === time
                    ? "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px"
                    : "none",
              }}
            >
              {time.hour}
            </Box>
          ))}
        </Box>
      </Box>
    );
  };

  return (
    <Box className="customCalendar">
      <>
        {availableDates[0]?.CurrentState !== "Undefined" ? (
          <>
            <Grid>
              <Grid
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <Grid sx={{ width: "100%" }}>
                  <Typography
                    className={classes.cardHeader}
                    sx={{
                      fontSize: 24,
                      fontWeight: "bold",
                      textAlign: "center",
                      mb: 2,
                    }}
                  >
                    {t("quote.scheduleYourAppointment")}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 18,
                      fontWeight: "bold",
                      mb: 1,
                      ml: isDesktop ? 2 : 0,
                    }}
                  >
                    {t("quote.lifesaferShop")}
                  </Typography>

                  <Typography
                    sx={{ fontSize: 16, mb: 2, ml: isDesktop ? 2 : 0 }}
                  >
                    {potentionInfoClient?.locationName} <br />
                    {potentionInfoClient?.locationAddress1}{potentionInfoClient?.locationAddress2?", ":" "}
                    {potentionInfoClient?.locationAddress2 || ""}
                    <br />
                    {potentionInfoClient?.locationCity},{" "}
                    {potentionInfoClient?.locationState}{" "}
                    {potentionInfoClient?.locationZip}
                  </Typography>
                  {!isDesktop && (
                    <Grid>
                      <Typography
                        sx={{ fontSize: 18, fontWeight: "bold", mb: 1 }}
                      >
                        {t("quote.scheduleLike")}
                      </Typography>
                      <Typography sx={{ fontSize: 16, mb: 2 }}>
                        {t("quote.installationTime")}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Grid>
            </Grid>

            {isDesktop ? (
              <>
                <Paper elevation={1} sx={{ padding: 2 }}>
                  <Grid>
                    <Typography
                      sx={{ fontSize: 18, fontWeight: "bold", mb: 1 }}
                    >
                      {t("quote.scheduleLike")}
                    </Typography>
                    <Typography sx={{ fontSize: 16, mb: 2 }}>
                      {t("quote.installationTime")}
                    </Typography>
                  </Grid>
                  <Grid
                    sx={{
                      display: "flex",
                      alignItems: "start",
                      justifyContent: "center",
                      gap: "24px",
                    }}
                  >
                    <Grid sx={{ paddingTop: "0px" }}>
                      {!showMonthly && (
                        <Typography
                          sx={{
                            fontSize: 18,
                            fontWeight: "bold",
                            mb: 1,
                          }}
                        >
                          {langConversionHelper.monthConversion(
                            dateMonth,
                            i18n.language
                          )}
                          {/* {dateMonth} */}
                        </Typography>
                      )}

                      {showMonthly ? (
                        <LocalizationProvider
                          dateAdapter={AdapterDateFns}
                          adapterLocale={locale}
                        >
                          <StaticDatePicker
                            displayStaticWrapperAs="desktop"
                            disablePast
                            dayOfWeekFormatter={(day) => {
                              const dayMap = {
                                Su: "SUN",
                                Mo: "MON",
                                Tu: "TUE",
                                We: "WED",
                                Th: "THU",
                                Fr: "FRI",
                                Sa: "SAT",
                              };
                              return dayMap[day] || day;
                            }}
                            slotProps={{
                              dayCalendar: {
                                weekDayLabel: {
                                  sx: {
                                    width: 44,
                                    textAlign: "center",
                                    fontWeight: 600,
                                  },
                                },
                              },
                            }}
                            value={selectedDate}
                            onChange={handleDateChange}
                            shouldDisableDate={IsDayNotAvailable}
                            renderDay={renderCustomDay}
                            renderInput={(params) => <TextField {...params} />}
                          />
                        </LocalizationProvider>
                      ) : (
                        <MiniCalendar
                          availableDates={availableDates}
                          selectedDate={selectedDate}
                          setSelectedDate={setSelectedDate}
                          locale={locale}
                        />
                      )}
                      {!showMonthly && (
                        <Grid
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                          }}
                        >
                          <Button
                            variant="text"
                            sx={{
                              mt: 1,
                              textDecoration: "underline",
                              fontWeight: "bold",
                              color: "#336BBD",
                            }}
                            onClick={() => setShowMonthly(true)}
                          >
                            {t("quote.moreDate")}
                          </Button>
                        </Grid>
                      )}
                    </Grid>

                    <Grid sx={{ paddingTop: "0px" }}>
                      {selectedDate && (
                        <>
                          <Typography
                            sx={{ fontWeight: "bold", mb: 2, fontSize: 18 }}
                          >
                            {t("quote.availableAppointment")}
                          </Typography>

                          {availableHours[0]?.CurrentState !== "Undefined" ? (
                            <>
                              {renderSection("Morning", groupedHours.morning)}
                              {renderSection(
                                "Afternoon",
                                groupedHours.afternoon
                              )}
                              {renderSection("Evening", groupedHours.evening)}
                            </>
                          ) : (
                            <Grid
                              sx={{
                                display: "flex",
                                justifyContent: "center",
                              }}
                            >
                              <TimeLoader />
                            </Grid>
                          )}
                        </>
                      )}
                    </Grid>
                  </Grid>
                </Paper>
              </>
            ) : (
              <>
                {!showMonthly && (
                  <Typography
                    sx={{
                      fontSize: 18,
                      fontWeight: "bold",
                      mb: 1,
                    }}
                  >
                    {langConversionHelper.monthConversion(
                      dateMonth,
                      i18n.language,
                    )}
                    {/* {dateMonth} */}
                  </Typography>
                )}

                {showMonthly ? (
                  <LocalizationProvider
                    dateAdapter={AdapterDateFns}
                    adapterLocale={locale}
                  >
                    <StaticDatePicker
                      displayStaticWrapperAs="desktop"
                      disablePast
                      dayOfWeekFormatter={(day) => {
                        const dayMap = {
                          Su: "SUN",
                          Mo: "MON",
                          Tu: "TUE",
                          We: "WED",
                          Th: "THU",
                          Fr: "FRI",
                          Sa: "SAT",
                        };

                        return dayMap[day] || day;
                      }}
                      slotProps={{
                        dayCalendar: {
                          weekDayLabel: {
                            sx: {
                              width: 44,
                              textAlign: "center",
                              fontWeight: 600,
                            },
                          },
                        },
                      }}
                      value={selectedDate}
                      onChange={handleDateChange}
                      shouldDisableDate={IsDayNotAvailable}
                      renderDay={renderCustomDay}
                      renderInput={(params) => <TextField {...params} />}
                    />
                  </LocalizationProvider>
                ) : (
                  <MiniCalendar
                    availableDates={availableDates}
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                  />
                )}

                {!showMonthly && (
                  <Grid
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <Button
                      variant="text"
                      sx={{
                        mt: 1,
                        textDecoration: "underline",
                        fontWeight: "bold",
                        color: "#336BBD",
                      }}
                      onClick={() => setShowMonthly(true)}
                    >
                      {t("quote.moreDate")}
                    </Button>
                  </Grid>
                )}
              </>
            )}
          </>
        ) : (
          <Grid
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <BarLoader />
          </Grid>
        )}
      </>
      {/* )} */}

      {/* {showMonthly && (
        <LocalizationProvider
          dateAdapter={AdapterDateFns}
          adapterLocale={locale}
        >
          <StaticDatePicker
            displayStaticWrapperAs="desktop"
            disablePast
            maxDate={device ? new Date(device.lockoutDate) : undefined}
            value={selectedDate}
            onChange={handleDateChange}
            shouldDisableDate={IsDayNotAvailable}
            renderDay={renderCustomDay}
            renderInput={(params) => <TextField size="small" {...params} />}
          />
        </LocalizationProvider>
      )} */}

      {!isDesktop && selectedDate && (
        <Box mt={2}>
          <Typography sx={{ fontWeight: "bold", mb: 1, fontSize: 18 }}>
            {t("quote.availableAppointment")}
          </Typography>

          {availableHours[0]?.CurrentState !== "Undefined" ? (
            <Box display="grid" gap={1}>
              {availableHours.map((time) => (
                <Box
                  key={time.hour}
                  onClick={() => handleClick(time, time.bayID)}
                  sx={{
                    padding: "10px",
                    borderRadius: 1,
                    height: "40px !important",
                    cursor: "pointer",
                    textAlign: "center",
                    bgcolor: selectedHour === time ? "#cfe8fd" : "#fff",
                    "&:hover": {
                      bgcolor: "#cfe8fd",
                    },
                    boxShadow:
                      "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px",
                  }}
                >
                  {time.hour}
                </Box>
              ))}
            </Box>
          ) : (
            <Grid
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <TimeLoader />
            </Grid>
          )}
        </Box>
      )}

      {availableHours[0]?.CurrentState !== "Undefined" && (
        <Grid
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <GreenButton
            fullWidth
            disabled={!selectedHour}
            onClick={handleSaveAppointment}
            sx={{
              mt: 3,
              height: "40px !important",
              fontWeight: 600,
              bgcolor: "#76bc21",
              color: "#1c355e !important",
              "&:disabled": { opacity: 0.6 },
              maxWidth: isDesktop ? "250px" : "",
              minWidth: isDesktop ? "400px" : "100%",
            }}
            endIcon={<ChevronRightIcon />}
          >
            {t("quote.scheduleNow")}
          </GreenButton>
        </Grid>
      )}
    </Box>
  );
};

function mapStateToProps(state) {
  return {
    locations: state.locations,
    availableDates: state.availableDates,
    availableHours: state.availableHours,
  };
}

const mapDispatchToProps = {
  loadAvailableDates,
  loadLocation,
  loadAvailableHours,
  createAppointment,
};

ScheduleNow.propTypes = {
  setStep: PropTypes.func.isRequired,
  setScheduleOpen: PropTypes.func,
  potentionInfoClient: PropTypes.object,
  loadLocation: PropTypes.func,
  loadAvailableDates: PropTypes.func,
  loadAvailableHours: PropTypes.func,
  availableDates: PropTypes.array,
  availableHours: PropTypes.array,
  createAppointment: PropTypes.func,
};

export default connect(mapStateToProps, mapDispatchToProps)(ScheduleNow);

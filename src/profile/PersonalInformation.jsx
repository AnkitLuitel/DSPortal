import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import FormRows from "./FormRows";
import { langConversionHelper } from "@/_helpers";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
    [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    [theme.breakpoints.only("sm")]: { padding: theme.spacing(2) },
    [theme.breakpoints.down("sm")]: { paddingTop: theme.spacing(2) },
  },
  paper: {
    maxWidth: 860,
    [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    [theme.breakpoints.down("md")]: { padding: theme.spacing(2) },
  },
}));

function formatPhoneNumber(phone, countryCode) {
  if (phone === null || phone === undefined) {
    return "";
  } else {
    if (countryCode === "AU") {
      phone = phone.replace(/\D/g, "");
      return `${phone.slice(0, 4)}-${phone.slice(4, 7)}-${phone.slice(7, 10)}`;
    } else {
      phone = phone.replace(/\D/g, "");
      if (phone.length < 10) {
        return "";
      } else {
        const match = phone.match(/^(\d{1,3})(\d{0,3})(\d{0,4})(\d{0,4})$/);
        if (match) {
          phone = `(${match[1]}${match[2] ? ") " : ""}${match[2]}${
            match[3] ? "-" : ""
          }${match[3]}${match[4] ? " x" : ""}${match[4]}`;
        }
        return phone;
      }
    }
  }
}
function formatDate(stringDate, countryCode) {
  if (countryCode === "AU") {
    let parts = stringDate.split("/");
    return `${parts[1]}/${parts[0]}/${parts[2]}`;
  }
  return stringDate;
}
function PersonalInformation({ profile, editMode }) {
  const { t } = useTranslation();
  const classes = useStyles();
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const passwordChangeDate = formatDate(
    profile[0].passwordLastChanged === null
      ? ""
      : profile[0].passwordLastChanged,
    countryCode
  );
  let personalItems = [
    {
      label: t("profile.name"),
      info: profile[0].firstName + " " + profile[0].lastName,
      info2: "",
      editable:
        profile[0]?.clientLock && profile[0]?.clientLock === true
          ? false
          : true,
    },
    {
      label: t("profile.email"),
      info: profile[0].email,
      info2: "",
      editable: true,
    },
    {
      label: t("profile.password"),
      info: "XXXXXXXX",
      info2: t("profile.lastChanged") + passwordChangeDate,
      editable: true,
    },
    {
      label: t("profile.phone"),
      info:
        t("profile.home") +
        ": " +
        formatPhoneNumber(profile[0].homePhone, countryCode),
      info2:
        t("profile.cell") +
        ": " +
        formatPhoneNumber(profile[0].cellPhone, countryCode),
      editable: true,
    },
    {
      label: t("profile.emergencyContact"),
      info:
        (profile[0].contactFirstName === undefined ||
        profile[0].contactFirstName === null
          ? ""
          : profile[0].contactFirstName + " ") +
        (profile[0].contactLastName === undefined ||
        profile[0].contactLastName === null
          ? ""
          : profile[0].contactLastName),
      info2: formatPhoneNumber(profile[0].contactPhone, countryCode),
      editable: true,
    },
    {
      label: t("profile.preferences"),
      info:
        t("profile.contactByText") +
        ": " +
        (profile[0].textContact === true ? t("home.yesButton") : "No"),
      info2:
        t("profile.contactByEmail") +
        ": " +
        (profile[0].emailContact === true ? t("home.yesButton") : "No"),
    },
    {
      label: t("profile.defaultLanguage"),
      info: langConversionHelper.findLanguage(profile[0].languageID),
      info2: "",
      editable: true,
    },
  ];

  const handleEditClick = (item) => {
    let info = { Page: "Personal", Item: item };
    editMode(info);
  };

  return (
    <div className={classes.root}>
      <Grid container direction="row" justifyContent="center">
        <Grid item>
          <Paper className={classes.paper} elevation={2}>
            <Grid container style={{ paddingBottom: 20 }}>
              <FormRows items={personalItems} editClick={handleEditClick} />
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

PersonalInformation.propTypes = {
  profile: PropTypes.array.isRequired,
  editMode: PropTypes.func.isRequired,
};

export default PersonalInformation;

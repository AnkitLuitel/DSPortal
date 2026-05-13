import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import FormRows from "./FormRows";
import { loadStates } from "../_redux/actions/dataListActions";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { LifeSafer } from "../_helpers/BrandConstants";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { stateFunctions } from "../_helpers/US-States";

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

function StateInformation({
  profile,
  editMode,
  states,
  loadStates,
  localRegions,
}) {
  const cookies = new Cookies();
  const classes = useStyles();
  const { t } = useTranslation();
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const dateTimeFormat = countryCode === "USA" ? "en-US" : "en-AU";

  const countryLabels = {
    NZL: "New Zealand",
    KOR: "South Korea",
  };

  const stateItems = [
    {
      label: t("profile.dob"),
      info: new Intl.DateTimeFormat(dateTimeFormat)
        .format(new Date(profile[0].dob))
        .toString(),
      info2: "",
      editable:
        profile[0]?.clientLock && profile[0]?.clientLock === true
          ? false
          : true,
    },
    {
      label: t("profile.address"),
      info:
        profile[0].homeAddr1 +
        " " +
        (profile[0].homeAddr2 === undefined || profile[0].homeAddr2 === null
          ? ""
          : profile[0].homeAddr2),
      info2:
        profile[0].city +
        ", " +
        stateFunctions.getStateNameFromShortName(
          profile[0].state,
          localRegions
        ) +
        " " +
        profile[0].zip,
      editable: true,
    },
    {
      label: t("profile.stateID"),
      info:
        countryLabels[profile[0]?.country] ??
        stateFunctions.getStateNameFromShortName(profile[0]?.dlState, states),
      info2: "No. " + profile[0].dlNum,
      editable:
        profile[0]?.clientLock && profile[0]?.clientLock === true
          ? false
          : true,
    },
  ];

  const handleEditClick = (item) => {
    let info = { Page: "State", Item: item };
    editMode(info);
  };
  if (states === undefined || states[0]?.CurrentState === "Undefined") {
    let countryId = countryCode === "USA" ? 1 : 4;
    const entryType = cookies.get("lsEnrollmentEntryType");
    const isTest = entryType === "Test";
    loadStates({
      PortalId: 2,
      CountryId: countryId,
      BrandIdentifier: LifeSafer,
      IncludeTest: isTest,
    });
  }
  return (
    <div className={classes.root}>
      <Grid container direction="row" justifyContent="center">
        <Grid item>
          <Paper className={classes.paper} elevation={2}>
            <Grid container spacing={1} style={{ paddingBottom: 20 }}>
              <FormRows items={stateItems} editClick={handleEditClick} />
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

StateInformation.propTypes = {
  profile: PropTypes.array.isRequired,
  editMode: PropTypes.func.isRequired,
  DOB: PropTypes.string,
  HomeAddr1: PropTypes.string,
  HomeAddr2: PropTypes.string,
  City: PropTypes.string,
  State: PropTypes.string,
  Zip: PropTypes.string,
  DLState: PropTypes.string,
  DLNum: PropTypes.string,
  states: PropTypes.array.isRequired,
  localRegions: PropTypes.array,
  loadStates: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    states: state.states,
  };
}
const mapDispatchToProps = {
  loadStates,
};

export default connect(mapStateToProps, mapDispatchToProps)(StateInformation);

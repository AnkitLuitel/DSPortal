import React, { useState, forwardRef, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { SelectionButton } from "../../_helpers/customMUI";

import { makeStyles } from "@mui/styles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Slide from "@mui/material/Slide";

import DescriptionIcon from "@mui/icons-material/Description";
import GavelIcon from "@mui/icons-material/Gavel";
import PanToolIcon from "@mui/icons-material/PanTool";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import { BarLoader } from "@/_components";

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const ProgramTypeSelection = ({
  profile,
  handleProfileUpdate,
  setStep,
  submitting,
  setSubmitting,
}) => {
  const cookies = new Cookies();
  const installApptInfo = cookies.get("lifesaferInstallApt");

  const [progTypeInfoPopup, setProgTypeInfoPopup] = useState(false);
  const { t } = useTranslation();
  const isMountedRef = useRef(null);

  const programSelection = (programType) => {
    setSubmitting(true);
    let newData = {
      programType: programType,
    };
    let updatedClientObj = { ...profile[0], ...newData };

    // Send client Update
    handleProfileUpdate(updatedClientObj);
    setStep(7);
  };

  const useStyles = makeStyles({
    btnPadding: {
      padding: 6,
    },
    hidden: {
      display: "none",
    },
    primaryOverRideSecondary: {
      color: "#1C355E",
      backgroundColor: "#E2E2E2",
      borderRadius: 4,
      "&:hover": {
        backgroundColor: "#B4B4B4",
        boxShadow:
          "0px 2px 4px -1px rgb(0 0 0 / 20%), 0px 4px 5px 0px rgb(0 0 0 / 14%), 0px 1px 10px 0px rgb(0 0 0 / 12%)",
      },
    },
    programSelected: {
      color: "#E2E2E2",
      backgroundColor: "#1C355E",
      borderRadius: 4,
      "&:hover": {
        backgroundColor: "#B4B4B4",
        boxShadow:
          "0px 2px 4px -1px rgb(0 0 0 / 20%), 0px 4px 5px 0px rgb(0 0 0 / 14%), 0px 1px 10px 0px rgb(0 0 0 / 12%)",
      },
    },
  });
  const classes = useStyles();

  useEffect(() => {
    // If only 1 Program Type exists select it & move on
    isMountedRef.current = true;

    if (isMountedRef.current) {
      if (
        installApptInfo !== undefined &&
        installApptInfo.ProgramTypes !== undefined &&
        installApptInfo.ProgramTypes.length === 1
      )
        programSelection(installApptInfo.ProgramTypes[0]);
    }
    return () => (isMountedRef.current = false);
  }, []);

  return submitting === true ? (
    <BarLoader></BarLoader>
  ) : submitting === false ? (
    <Grid container direction="column" alignItems="center">
      <Grid item style={{ padding: 10, textAlign: "center" }}>
        <Typography>
          {t("appointments.VINInfoLinkPart1")}
          <Link
            onClick={() => setProgTypeInfoPopup(true)}
            style={{ fontWeight: 600 }}
          >
            {t("appointments.VINInfoLink")}
          </Link>
          {t("appointments.ProgTypeInfoLinkPart2")}
        </Typography>
      </Grid>
      <Grid
        item
        className={
          installApptInfo === undefined ||
          (installApptInfo !== undefined &&
            (installApptInfo.ProgramTypes === undefined ||
              installApptInfo.ProgramTypes.length === 0)) ||
          (installApptInfo !== undefined &&
            installApptInfo.ProgramTypes !== undefined &&
            installApptInfo.ProgramTypes.includes("Administrative Order"))
            ? classes.btnPadding
            : classes.hidden
        }
      >
        <SelectionButton
          size="medium"
          variant="contained"
          color="secondary"
          className={
            profile[0].programType === "Administrative Order"
              ? classes.programSelected
              : classes.primaryOverRideSecondary
          }
          disabled={submitting === false ? false : true}
          onClick={() => programSelection("Administrative Order")}
          startIcon={<DescriptionIcon />}
        >
          {t("appointments.adminButtonLabel")}
        </SelectionButton>
      </Grid>
      <Grid
        item
        className={
          installApptInfo === undefined ||
          (installApptInfo !== undefined &&
            (installApptInfo.ProgramTypes === undefined ||
              installApptInfo.ProgramTypes.length === 0)) ||
          (installApptInfo !== undefined &&
            installApptInfo.ProgramTypes !== undefined &&
            installApptInfo.ProgramTypes.includes("Court Order"))
            ? classes.btnPadding
            : classes.hidden
        }
      >
        <SelectionButton
          size="medium"
          variant="contained"
          color="secondary"
          className={
            profile[0].programType === "Court Order"
              ? classes.programSelected
              : classes.primaryOverRideSecondary
          }
          disabled={submitting === false ? false : true}
          onClick={() => programSelection("Court Order")}
          startIcon={<GavelIcon />}
        >
          {t("appointments.courtButtonLabel")}
        </SelectionButton>
      </Grid>
      <Grid
        item
        className={
          installApptInfo === undefined ||
          (installApptInfo !== undefined &&
            (installApptInfo.ProgramTypes === undefined ||
              installApptInfo.ProgramTypes.length === 0)) ||
          (installApptInfo !== undefined &&
            installApptInfo.ProgramTypes !== undefined &&
            !installApptInfo.ProgramTypes.includes("Pre-Trial (Texas Only)"))
            ? classes.hidden
            : classes.btnPadding
        }
      >
        <SelectionButton
          size="medium"
          variant="contained"
          color="secondary"
          className={
            profile[0].programType === "Pre-Trial (Texas Only)"
              ? classes.programSelected
              : classes.primaryOverRideSecondary
          }
          disabled={submitting === false ? false : true}
          onClick={() => programSelection("Pre-Trial (Texas Only)")}
          startIcon={<AccountBalanceIcon />}
        >
          {t("appointments.preTrialButtonLabel")}
        </SelectionButton>
      </Grid>
      <Grid
        item
        className={
          installApptInfo === undefined ||
          (installApptInfo !== undefined &&
            (installApptInfo.ProgramTypes === undefined ||
              installApptInfo.ProgramTypes.length === 0)) ||
          (installApptInfo !== undefined &&
            installApptInfo.ProgramTypes !== undefined &&
            !installApptInfo.ProgramTypes.includes("Probation (Texas Only)"))
            ? classes.hidden
            : classes.btnPadding
        }
      >
        <SelectionButton
          size="medium"
          variant="contained"
          color="secondary"
          className={
            profile[0].programType === "Probation (Texas Only)"
              ? classes.programSelected
              : classes.primaryOverRideSecondary
          }
          disabled={submitting === false ? false : true}
          onClick={() => programSelection("Probation (Texas Only)")}
          startIcon={<HowToRegIcon />}
        >
          {t("appointments.probationButtonLabel")}
        </SelectionButton>
      </Grid>
      <Grid
        item
        className={
          installApptInfo === undefined ||
          (installApptInfo !== undefined &&
            (installApptInfo.ProgramTypes === undefined ||
              installApptInfo.ProgramTypes.length === 0)) ||
          (installApptInfo !== undefined &&
            installApptInfo.ProgramTypes !== undefined &&
            installApptInfo.ProgramTypes.includes("Voluntary"))
            ? classes.btnPadding
            : classes.hidden
        }
      >
        <SelectionButton
          size="medium"
          variant="contained"
          color="secondary"
          className={
            profile[0].programType === "Voluntary"
              ? classes.programSelected
              : classes.primaryOverRideSecondary
          }
          disabled={submitting === false ? false : true}
          onClick={() => programSelection("Voluntary")}
          startIcon={<PanToolIcon />}
        >
          {t("appointments.voluntaryButtonLabel")}
        </SelectionButton>
      </Grid>
      <Grid item>
        <Dialog
          open={progTypeInfoPopup}
          TransitionComponent={Transition}
          keepMounted
          onClose={() => setProgTypeInfoPopup(false)}
        >
          <DialogTitle
            style={{
              backgroundColor: "#1C355E",
              color: "#fff",
            }}
          >
            {t("appointments.ProgTypeInfoTitle")}
          </DialogTitle>
          <DialogContent>
            <DialogContentText style={{ paddingTop: 5 }}>
              <span
                className={
                  installApptInfo === undefined ||
                  (installApptInfo !== undefined &&
                    (installApptInfo.ProgramTypes === undefined ||
                      installApptInfo.ProgramTypes.length === 0)) ||
                  (installApptInfo !== undefined &&
                    installApptInfo.ProgramTypes !== undefined &&
                    installApptInfo.ProgramTypes.includes(
                      "Administrative Order"
                    ))
                    ? null
                    : classes.hidden
                }
              >
                <b>
                  <u>{t("appointments.adminButtonLabel")}</u>
                </b>
                {" - "}
                {t("appointments.AdminDescription")}
                <br />
                <br />
              </span>
              <span
                className={
                  installApptInfo === undefined ||
                  (installApptInfo !== undefined &&
                    (installApptInfo.ProgramTypes === undefined ||
                      installApptInfo.ProgramTypes.length === 0)) ||
                  (installApptInfo !== undefined &&
                    installApptInfo.ProgramTypes !== undefined &&
                    installApptInfo.ProgramTypes.includes("Court Order"))
                    ? null
                    : classes.hidden
                }
              >
                <b>
                  <u>{t("appointments.courtButtonLabel")}</u>
                </b>
                {" - "}
                {t("appointments.CourtOrderDescription")}
                <br />
                <br />
              </span>
              <span
                className={
                  installApptInfo === undefined ||
                  (installApptInfo !== undefined &&
                    (installApptInfo.ProgramTypes === undefined ||
                      installApptInfo.ProgramTypes.length === 0)) ||
                  (installApptInfo !== undefined &&
                    installApptInfo.ProgramTypes !== undefined &&
                    installApptInfo.ProgramTypes.includes("Voluntary"))
                    ? null
                    : classes.hidden
                }
              >
                <b>
                  <u>{t("appointments.voluntaryButtonLabel")}</u>
                </b>
                {" - "}
                {t("appointments.VoluntaryDescription")}
                <br />
                <br />
              </span>
              <span
                className={
                  installApptInfo === undefined ||
                  (installApptInfo !== undefined &&
                    (installApptInfo.ProgramTypes === undefined ||
                      installApptInfo.ProgramTypes.length === 0)) ||
                  (installApptInfo !== undefined &&
                    installApptInfo.ProgramTypes !== undefined &&
                    !installApptInfo.ProgramTypes.includes(
                      "Pre-Trial (Texas Only)"
                    ))
                    ? classes.hidden
                    : null
                }
              >
                <b>
                  <u>{t("appointments.preTrialButtonLabel")}</u>
                </b>
                {" - "}
                {t("appointments.PreTrialDescription")}
                <br />
                <br />
              </span>
              <span
                className={
                  installApptInfo === undefined ||
                  (installApptInfo !== undefined &&
                    (installApptInfo.ProgramTypes === undefined ||
                      installApptInfo.ProgramTypes.length === 0)) ||
                  (installApptInfo !== undefined &&
                    installApptInfo.ProgramTypes !== undefined &&
                    !installApptInfo.ProgramTypes.includes(
                      "Probation (Texas Only)"
                    ))
                    ? classes.hidden
                    : null
                }
              >
                <b>
                  <u>{t("appointments.probationButtonLabel")}</u>
                </b>
                {" - "}
                {t("appointments.ProbationDescription")}
                <br />
                <br />
              </span>
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setProgTypeInfoPopup(false)} color="primary">
              {t("appointments.closePopUp")}
            </Button>
          </DialogActions>
        </Dialog>
      </Grid>
    </Grid>
  ) : null;
};

ProgramTypeSelection.propTypes = {
  profile: PropTypes.array.isRequired,
  handleProfileUpdate: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  setSubmitting: PropTypes.func.isRequired,
  setStep: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
  };
}

const mapDispatchToProps = {};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(ProgramTypeSelection);

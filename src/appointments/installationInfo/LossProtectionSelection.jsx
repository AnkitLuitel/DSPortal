import React, { useState, forwardRef } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { SquareButton } from "../../_helpers/customMUI";
import { BarLoader } from "@/_components";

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
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";

import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import SendIcon from "@mui/icons-material/Send";
import { LifeSafer } from "../../_helpers/BrandConstants";

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const LossProtectionSelection = ({
  profile,
  submitting,
  setSubmitting,
  handleProfileUpdate,
  handlePersonalInfoCompleted,
}) => {
  const cookies = new Cookies();
  const brand = cookies.get("lsEnrollmentReferral") || LifeSafer;
  const [checked, setChecked] = useState(true);
  const [lossProtectionInfoPopup, setLossProtectionInfoPopup] = useState(false);
  const { t } = useTranslation();
  const handleChange = (event) => {
    setChecked(event.target.checked);
  };
  const onSubmit = () => {
    setSubmitting(true);
    let newData = {
      protectionPlan: checked ? true : false,
    };
    let updatedClientObj = { ...profile[0], ...newData };

    // Send Client Update
    handleProfileUpdate(updatedClientObj);
    handlePersonalInfoCompleted();
  };

  return submitting === true ? (
    <Grid
      container
      direction="column"
      alignItems="center"
      style={{ paddingTop: 10 }}
    >
      <Grid item style={{ padding: 10, textAlign: "center" }}>
        <BarLoader />
      </Grid>
    </Grid>
  ) : submitting === false ? (
    <Grid
      container
      direction="column"
      alignItems="center"
      style={{ paddingTop: 10 }}
    >
      <Grid item style={{ padding: 10, textAlign: "center" }}>
        <Typography>
          {t("appointments.VINInfoLinkPart1")}
          <Link
            onClick={() => setLossProtectionInfoPopup(true)}
            style={{ fontWeight: 600 }}
          >
            {t("appointments.VINInfoLink")}
          </Link>
          {t("appointments.lossProtectionInfoLinkPart2")}
        </Typography>
      </Grid>
      <Grid
        container
        direction="row"
        style={{
          border: `1px solid "#1C355E"`,
          borderRadius: 4,
          width: 252.55,
        }}
      >
        <Grid item style={{ paddingLeft: 16, width: 186.55 }}>
          <FormControlLabel
            control={
              <Checkbox
                size="large"
                checked={checked}
                variant="outlined"
                onChange={handleChange}
                icon={<VerifiedUserOutlinedIcon />}
                checkedIcon={<VerifiedUserIcon />}
                sx={{
                  "&.Mui-checked": {
                    color: "#76BC21",
                  },
                }}
                style={
                  checked
                    ? { fontWeight: 600, color: "#1C355E" }
                    : { fontWeight: 600, color: "#d1495b" }
                }
              />
            }
            label={
              checked
                ? t("appointments.lossProtection")
                : t("appointments.noProtection")
            }
            style={
              checked
                ? { fontWeight: 600, color: "#1C355E" }
                : { fontWeight: 600, color: "#d1495b" }
            }
          />
        </Grid>
        <Grid item style={{ paddingLeft: 10 }}>
          <SquareButton
            size="medium"
            variant="contained"
            color="primary"
            disabled={submitting === false ? false : true}
            onClick={() => onSubmit()}
          >
            <SendIcon />
          </SquareButton>
        </Grid>
      </Grid>
      <Grid item>
        <Dialog
          open={lossProtectionInfoPopup}
          TransitionComponent={Transition}
          keepMounted
          onClose={() => setLossProtectionInfoPopup(false)}
        >
          <DialogTitle
            style={{
              backgroundColor: "#1C355E",
              color: "#fff",
            }}
          >
            {t("appointments.lossProtectionInfoTitle")}
          </DialogTitle>
          <DialogContent>
            <DialogContentText>
              {t("appointments.lossProtectionInfoPart1.0") +
                t(`brandInfo.brandName.${brand}`) +
                t("appointments.lossProtectionInfoPart1.1") +
                t(`brandInfo.brandName.${brand}`) +
                t("appointments.lossProtectionInfoPart1.2")}
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setLossProtectionInfoPopup(false)}
              color="primary"
            >
              {t("appointments.closePopUp")}
            </Button>
          </DialogActions>
        </Dialog>
      </Grid>
    </Grid>
  ) : null;
};

LossProtectionSelection.propTypes = {
  profile: PropTypes.array.isRequired,
  handleProfileUpdate: PropTypes.func.isRequired,
  handlePersonalInfoCompleted: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  setSubmitting: PropTypes.func.isRequired,
  setStep: PropTypes.func,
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
)(LossProtectionSelection);

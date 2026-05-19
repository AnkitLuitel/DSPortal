import React from "react";
import { styled } from "@mui/material/styles";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import FormRows from "./FormRows";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
const componentStyles = theme => ({
  root: {
    flexGrow: 1,
    [theme.breakpoints.up("md")]: {
      padding: theme.spacing(4)
    },
    [theme.breakpoints.only("sm")]: {
      padding: theme.spacing(2)
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(2)
    }
  },
  paper: {
    maxWidth: 860,
    [theme.breakpoints.up("md")]: {
      padding: theme.spacing(4)
    },
    [theme.breakpoints.down("md")]: {
      padding: theme.spacing(2)
    }
  }
});
const StyledRoot = styled("div")(({
  theme
}) => ({
  display: "contents",
  ...Object.entries(componentStyles(theme)).reduce((acc, [className, style]) => ({
    ...acc,
    [`& .${className}, &.${className}`]: style
  }), {})
}));
function formatDate(date, countryCode) {
  const dateTimeFormat = countryCode === "USA" ? "en-US" : "en-AU";
  return new Intl.DateTimeFormat(dateTimeFormat).format(new Date(date)).toString();
}
function CourtInformation({
  court,
  devices,
  editMode
}) {
  const {
    t
  } = useTranslation();
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const courtItems = [{
    label: t("profile.conviction"),
    info: court[0].convictionCounty + ", " + court[0].convictionState,
    info2: "",
    //court[0].ConvictionDate,
    editable: false
  }, {
    label: t("profile.courtContact"),
    info: court[0].courtContactName,
    info2: "",
    editable: false
  }, {
    label: t("profile.contactEmail"),
    info: court[0].courtContactEmail,
    info2: "",
    editable: false
  }, {
    label: t("profile.LSDevice"),
    info: devices === undefined || devices[0].CurrentState === "Undefined" || devices[0].CurrentState === "None" ? "" : "LifeSafer " + devices[0].unitName,
    info2: devices === undefined || devices[0].CurrentState === "Undefined" || devices[0].CurrentState === "None" ? "" : formatDate(devices[0].installDate, countryCode),
    editable: false
  }];
  const handleEditClick = item => {
    let info = {
      Page: "Court",
      Item: item
    };
    editMode(info);
  };
  return <StyledRoot>
    <div className={"root"}>
      <Grid container sx={{
        flexDirection: "row",
        justifyContent: "center"
      }}>
        <Grid>
          <Paper className={"paper"} elevation={2}>
            <Grid container spacing={1} style={{
              paddingBottom: 20
            }}>
              <FormRows items={courtItems} editClick={handleEditClick} />
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </div>
  
    </StyledRoot>;
}
CourtInformation.propTypes = {
  court: PropTypes.array.isRequired,
  devices: PropTypes.array,
  editMode: PropTypes.func.isRequired,
  ConvictionCounty: PropTypes.string,
  ConvictionState: PropTypes.string,
  CourtContactName: PropTypes.string,
  CourtContactEmail: PropTypes.string,
  device: PropTypes.string,
  activationDate: PropTypes.string
};
export default CourtInformation;

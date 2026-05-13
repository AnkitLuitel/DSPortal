import React, { useState,useEffect,useRef } from "react";
import { toast } from "react-toastify";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { saveProfile } from "../_redux/actions/profileActions";
import { langConversionHelper } from "@/_helpers";
import EditBirthday from "./stateEdits/EditBirthday";
import EditAddress from "./stateEdits/EditAddress";
import EditStateID from "./stateEdits/EditStateID";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

import CloseIcon from "@mui/icons-material/Close";

const CustomButton = withStyles({
  root: {
    minWidth: 10,
    borderRadius: 5,
    backgroundColor: "#d1495b",
    color: "#fff",
    "&:hover": {
      backgroundColor: "#d1495b",
    },
  },
})(Button);

const BlueTextTypography = withStyles({
  root: {
    fontSize: 20,
    color: "#00798c",
    fontWeight: 600,
  },
})(Typography);

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
    [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    [theme.breakpoints.down("md")]: { padding: theme.spacing(2) },
  },
  paper: {
    maxWidth: 450,
    width: "100%",
    [theme.breakpoints.up(320)]: {
      width: 450,
    },
    [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    [theme.breakpoints.down("md")]: { padding: theme.spacing(2) },
  },
}));

function EditStateInformation({ profile, editItem, editCancel, saveProfile,countries,setRegionId,regionId,regionsList,countryData,setRegionsList,setEditItem,setSelectedStateRegionId,countyList,setCountyList,selectedStateRegionId,setIsLoadedNewzealandApi,isLoadedNewzealandApi }) {
  const classes = useStyles();
  const [submitting, setSubmitting] = useState(false);
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const [languageConvert, setLanguageConvert] = useState(editItem);
  const [baseEnglishKey, setBaseEnglishKey] = useState(null);
  const didMountRef = useRef(false);

  const { t, i18n } = useTranslation();
  const initialProfile = {
    cellPhone: profile[0].cellPhone,
    city: profile[0].city?profile[0].city:"NA",
    clientID: profile[0].clientID,
    contactFirstName: profile[0].contactFirstName,
    contactID: profile[0].contactID,
    contactLastName: profile[0].contactLastName,
    contactPhone: profile[0].contactPhone,
    dlExpirationDate: profile[0].dlExpirationDate,
    dlNum: profile[0].dlNum? profile[0].dlNum : "NEED",
    dlState: profile[0].dlState ? profile[0].dlState : "NA",
    dob: profile[0].dob?profile[0].dob:"1/1/1999",
    email: profile[0].email,
    emailContact: profile[0].emailContact,
    firstName: profile[0].firstName?profile[0].firstName:"NA",
    homeAddr1: profile[0].homeAddr1 ? profile[0].homeAddr1 : "NA",
    homeAddr2: profile[0].homeAddr2,
    homePhone: profile[0].homePhone,
    jurisdictionID: user.jurisdictionID,
    languageID: profile[0].languageID,
    lastName: profile[0].lastName?profile[0].lastName:"NA",
    state: profile[0].state? profile[0].state : "NA",
    textContact: profile[0].textContact,
    userId: user.userId,
    zip: profile[0].zip?profile[0].zip:"NA",
  };
  const handleProfileUpdate = (newProfile) => {
    setSubmitting(true);
    let ClientID = newProfile.ClientID;

    saveProfile(ClientID, newProfile)
      .then(() => {
        toast.success(t("profile.updateComplete"));
      })
      .catch((error) => {
        toast.error(t("notifications.updateFailed") + " " + error);
      })
      .finally(() => {
        setSubmitting(false);
        editCancel();
      });
  };

    useEffect(() => {
      langConversionHelper.handleLanguageChangeEffect({
        didMountRef,
        editItem,
        i18n,
        baseEnglishKey,
        setBaseEnglishKey,
        setLanguageConvert,
        setEditItem,
        langConversionHelper
      });
    }, [i18n.language, editItem, baseEnglishKey]);
  

  return (
    <div className={classes.root}>
      <Grid container direction="row" justifyContent="center">
        <Grid item style={{width:"100%",display:"flex",justifyContent:"center"}}>
          <Paper className={classes.paper} elevation={2}>
            <Grid container direction="column" spacing={1}>
              <Grid item>
                <Grid container direction="row">
                  <Grid item xs={10}>
                    <BlueTextTypography>
                      {t("profile.update")} {languageConvert}
                    </BlueTextTypography>
                  </Grid>
                  <Grid item xs={2} style={{ textAlign: "right" }}>
                    <CustomButton
                      disabled={submitting}
                      variant="contained"
                      startIcon={
                        <CloseIcon
                          style={{ fontSize: "1.5em", marginLeft: 13 }}
                        />
                      }
                      style={{ width: 36, height: 36 }}
                      onClick={() => editCancel()}
                    />
                  </Grid>
                </Grid>
              </Grid>
              {
                {
                  Birthday: (
                    <EditBirthday
                      profile={profile}
                      saveUpdates={handleProfileUpdate}
                      submitting={submitting}
                      initialProfile={initialProfile}
                    />
                  ),
                  Address: (
                    <EditAddress
                      profile={profile}
                      saveUpdates={handleProfileUpdate}
                      submitting={submitting}
                      initialProfile={initialProfile}
                      countries={countries}
                      setRegionId={setRegionId}
                      regionId={regionId}
                      regionsList={regionsList}
                      countryData={countryData}
                      setRegionsList={setRegionsList}
                      setSelectedStateRegionId={setSelectedStateRegionId}
                      selectedStateRegionId={selectedStateRegionId}
                      countyList={countyList}
                      setCountyList={setCountyList}
                      setIsLoadedNewzealandApi={setIsLoadedNewzealandApi}
                      isLoadedNewzealandApi={isLoadedNewzealandApi}
                    />
                  ),
                  "State ID": (
                    <EditStateID
                      profile={profile}
                      saveUpdates={handleProfileUpdate}
                      submitting={submitting}
                      initialProfile={initialProfile}
                    />
                  ),
                }[
                  langConversionHelper.profileConversion(
                    editItem,
                    i18n.language
                  )
                ]
              }
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

EditStateInformation.propTypes = {
  profile: PropTypes.array.isRequired,
  countries: PropTypes.array.isRequired,
  editItem: PropTypes.string.isRequired,
  editCancel: PropTypes.func.isRequired,
  saveProfile: PropTypes.func.isRequired,
  setRegionId: PropTypes.func,
  regionId: PropTypes.number,
  regionsList: PropTypes.array,
  countryData: PropTypes.object,
  setRegionsList: PropTypes.func,
  setEditItem: PropTypes.func,
  setSelectedStateRegionId: PropTypes.func,
  countyList: PropTypes.array,
  setCountyList: PropTypes.func,
  selectedStateRegionId: PropTypes.number,
  setIsLoadedNewzealandApi: PropTypes.func,
  isLoadedNewzealandApi: PropTypes.bool,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
  };
}

const mapDispatchToProps = {
  saveProfile,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(EditStateInformation);

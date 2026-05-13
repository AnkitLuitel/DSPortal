import React, { useState,useRef,useEffect } from "react";
import { toast } from "react-toastify";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { saveProfile } from "../_redux/actions/profileActions";
import { loadDocuments } from "../_redux/actions/documentActions";
import { accountService } from "@/_services";
import { langConversionHelper } from "@/_helpers";
import EditName from "./personalEdits/EditName";
import EditEmail from "./personalEdits/EditEmail";
import EditPassword from "./personalEdits/EditPassword";
import EditPhone from "./personalEdits/EditPhone";
import EditEmergencyContact from "./personalEdits/EditEmergencyContact";
import EditPreferences from "./personalEdits/EditPreferences";
import EditLanguage from "./personalEdits/EditLanguage";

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

function EditPersonalInformation({
  profile,
  editItem,
  editCancel,
  saveProfile,
  loadDocuments,
  setEditItem,
}) {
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
    homeAddr1: profile[0].homeAddr1?profile[0].homeAddr1: "NA",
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
    let ClientID = newProfile.clientID;

    saveProfile(ClientID, newProfile)
      .then(() => {
        toast.success(t("profile.updateComplete"));
        loadDocuments(user.clientID, user.userId, newProfile.languageID).catch(
          (error) => {
            console.log("Loading documents failed! " + error);
          }
        );
      })
      .catch((error) => {
        let errMess = error.message;
        errMess = errMess.split(":").pop().replace('"', "").slice(0, -2);
        toast.error(t("notifications.updateFailed") + " " + errMess);
      })
      .finally(() => {
        setSubmitting(false);
        editCancel();
      });
  };

  const handlePasswordUpdate = (password) => {
    setSubmitting(true);
    accountService
      .resetProfilePassword(user.userId, password)
      .then(() => {
        toast.success(t("profile.passwordUpdateSuccess"));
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
              <Grid item >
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
                  Name: (
                    <EditName
                      profile={profile}
                      saveUpdates={handleProfileUpdate}
                      submitting={submitting}
                      initialProfile={initialProfile}
                    />
                  ),
                  Email: (
                    <EditEmail
                      profile={profile}
                      saveUpdates={handleProfileUpdate}
                      submitting={submitting}
                      initialProfile={initialProfile}
                    />
                  ),
                  Password: (
                    <EditPassword
                      profile={profile}
                      saveUpdates={handlePasswordUpdate}
                      submitting={submitting}
                      initialProfile={initialProfile}
                    />
                  ),
                  Phone: (
                    <EditPhone
                      profile={profile}
                      saveUpdates={handleProfileUpdate}
                      submitting={submitting}
                      initialProfile={initialProfile}
                    />
                  ),
                  "Emergency Contact": (
                    <EditEmergencyContact
                      profile={profile}
                      saveUpdates={handleProfileUpdate}
                      submitting={submitting}
                      initialProfile={initialProfile}
                    />
                  ),
                  Preferences: (
                    <EditPreferences
                      profile={profile}
                      saveUpdates={handleProfileUpdate}
                      submitting={submitting}
                      initialProfile={initialProfile}
                    />
                  ),
                  Language: (
                    <EditLanguage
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

EditPersonalInformation.propTypes = {
  profile: PropTypes.array.isRequired,
  editItem: PropTypes.string.isRequired,
  editCancel: PropTypes.func.isRequired,
  saveProfile: PropTypes.func.isRequired,
  loadDocuments: PropTypes.func,
  setEditItem: PropTypes.func,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
  };
}

const mapDispatchToProps = {
  saveProfile,
  loadDocuments,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(EditPersonalInformation);

import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { loadNotifications } from "../_redux/actions/notificationActions";
import {
  loadDocuments,
  saveReportSignature,
  saveCompletedReport,
  unloadReport,
  loadCompletedDocument,
  loadTemplate,
  getMissingInformation,
} from "../_redux/actions/documentActions";
import { uploadDocument, getDocuments } from "../_api/documentsApi";
import { GreenButton } from "@/_helpers/customMUI";

import { PageLoader } from "@/_components";
import SaveOverlay from "@/_components/SaveOverlay";
import ToDo from "./ToDo";
import Completed from "./Completed";
import Review from "./Review";
import Upload from "./Upload";
import { langConversionHelper, utilities } from "@/_helpers";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";

import ListAltIcon from "@mui/icons-material/ListAlt";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import ViewCompleted from "./ViewCompleted";
import NoDocuments from "./NoDocuments";

import ElectronicSignatureAgreement from "./fillable/ElecronicSignatureAgreement";
import PARestorationRequirementsLetter from "./fillable/PARestorationRequirementsLetter";
import PAElectronicPaperwork from "./fillable/PAElectronicPaperwork";

import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";

import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import { getHelp } from "../_api/dashboardApi";

import { phoneNumberFormat } from "../_helpers/phoneNumberHelper";
import MissingRequiredInfo from "./MissingRequiredInfo";

const StyledTabs = withStyles({
  root: { borderBottom: "1px solid #e8e8e8" },
  indicator: { backgroundColor: "#76bc21" },
})(Tabs);

const StyledTab = withStyles((theme) => ({
  root: {
    textTransform: "none", //This removes the all caps default state
    minHeight: 45,
    [theme.breakpoints.up("md")]: { width: 320 },
    [theme.breakpoints.down("md")]: { width: 160 },
    fontWeight: theme.typography.fontWeightRegular,
    "&$selected": {
      color: "#76bc21",
      fontWeight: theme.typography.fontWeightMedium,
    },
  },
  selected: {},
}))((props) => <Tab {...props} />);

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
    // [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    // [theme.breakpoints.down("sm")]: { padding: theme.spacing(2) },
  },
  toolbar: theme.mixins.toolbar,
  tabBar: {
    backgroundColor: theme.palette.background.paper,
  },
  paper: {
    maxWidth: "100vw",
    [theme.breakpoints.up("md")]: {
      padding: theme.spacing(4),
      marginTop: 20,
      marginLeft: 20,
    },
    [theme.breakpoints.down("md")]: { padding: theme.spacing(2) },
  },
  bodyGrid: {
    //style={{ paddingLeft: 10, paddingRight: 10 }}
    [theme.breakpoints.up("sm")]: { paddingLeft: 10, paddingRight: 10 },
    [theme.breakpoints.down("sm")]: { paddingLeft: 1 },
  },
  headerGrid: {
    [theme.breakpoints.only("sm")]: { padding: 10 },
    [theme.breakpoints.down("sm")]: { paddingTop: 10, paddingBottom: 10 },
  },
}));

function DocumentPage({
  notifications,
  onNotificationsUpdate,
  loadNotifications,
  documents,
  documentTab,
  loadDocuments,
  loadTemplate,
  completedDocument,
  loadCompletedDocument,
  documentTabChange,
  saveReportSignature,
  saveCompletedReport,
  report,
  getMissingInformation,
  ...props
}) {
  const classes = useStyles();
  const [value, setValue] = useState(documentTab);
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const brand = cookies.get("lsEnrollmentReferral") || "LifeSafer";

  const isMountedRef = useRef(null);
  const [toDoList, setToDoList] = useState([{ CurrentState: "Undefined" }]);
  const [completedList, setCompletedList] = useState([
    { CurrentState: "Undefined" },
  ]);
  const [currentComponent, setCurrentComponent] = useState("Main");
  const [reviewDocID, setReviewDocID] = useState(null);
  const [appointmentID, setAppointmentID] = useState(null);
  const [vehicleID, setVehicleID] = useState(null);
  const [jurisdictionID, setJurisdictionID] = useState(null);
  const [locationID, setLocationID] = useState(null);
  const [reportType, setReportType] = useState(null);
  const [reportName, setReportName] = useState(null);
  const [reportID, setReportID] = useState(null);
  const [canShowReport, setCanShowReport] = useState(false);
  const [selectedUploadTypeID, setSelectedUploadTypeID] = useState(0);
  const [selectedUploadName, setSelectedUploadName] = useState(null);
  const [selectedCompletedName, setSelectedCompletedName] = useState(null);
  const [selectedCompletedPath, setSelectedCompletedPath] = useState(null);
  const [selectedCompleted, setSelectedCompleted] = useState(null);
  const [showNoDocsCard, setShowNoDocsCard] = useState(false);
  const [savingDoc, setSavingDoc] = useState(false);
  const { t, i18n } = useTranslation();
  document.title = "LifeSafer - Documents";

  const [getHelpData, setGetHelpData] = useState(null);
  const [missingInformation, setMissingInformation] = useState(null);
  const [closestMissingInfoAppointmentId, setClosestMissingInfoAppointmentId] =
    useState(null);

  const [openModal, setOpenModal] = useState(
    cookies.get("documentModal") ? true : false
  );
  const [todoListDocument, setToDoListDocument] = useState([]);

  useEffect(() => {
    if (openModal === true) {
      let i18nextLocalStorage = localStorage.getItem("i18nextLng");
      if (user?.languageID !== undefined) {
        i18n.changeLanguage(
          langConversionHelper.findLanguageAbbrev(user?.languageID)
        );
      } else if (i18nextLocalStorage === null) {
        i18n.changeLanguage(langConversionHelper.findLanguageAbbrev(1));
      }
    }
  }, [user, openModal]);

  useEffect(() => {
    if (openModal) {
      getHelp(user?.clientID)
        .then((x) => {
          setGetHelpData(x);
        })
        .catch((error) => {
          console.log("error", error);
        });
    }
  }, [openModal]);

  useEffect(() => {
    isMountedRef.current = true;

    if (notifications[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadNotifications().catch((error) => {
          console.log("Loading notifications failed! " + error);
        });
      }
    }

    if (documents[0].CurrentState === "Undefined" || user) {
      if (isMountedRef.current) {
        loadDocuments(user.clientID, user.userId, user.languageID);
      }
    }

    if (props.location.documentProps !== undefined) {
      setValue(props.location.documentProps.tabId);
      documentTabChange(props.location.documentProps.tabId);
    }

    if (
      user &&
      (missingInformation === null || missingInformation?.length === 0)
    ) {
      getMissingInformation(user?.clientID)
        .then((x) => {
          setClosestMissingInfoAppointmentId(
            x?.appointmentId || x?.appointmentID
          );
          setMissingInformation(x?.missingInformation);

          setShowNoDocsCard(false);
          if (
            x?.missingInformation?.length > 0 &&
            (toDoList[0]?.CurrentState === "None" ||
              toDoList[0]?.CurrentState === "Undefined")
          ) {
            setToDoList([{ CurrentState: "MissingInfo" }]);
          }
        })
        .catch((error) => {
          console.error(error);
        });
    }
    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    if (
      documents !== null &&
      documents !== undefined &&
      documents[0] !== undefined
    ) {
      if (
        documents[0].CurrentState !== "Undefined" &&
        documents[0].CurrentState !== "None"
      ) {
        let todoDocuments = documents.filter((x) => x.complete === false);

        let completedDocuments = documents.filter((x) => x.complete === true);
      
        if (todoDocuments.length === 0) {
          setToDoList([{ CurrentState: "None" }]);
        } else {
          setToDoList(todoDocuments);
        }
        if (completedDocuments.length === 0) {
          setCompletedList([{ CurrentState: "None" }]);
        } else {
          setCompletedList(completedDocuments);
        }
      } else if (
        documents[0].CurrentState === "None" &&
        (missingInformation?.length === 0 ||
          missingInformation === null ||
          missingInformation === undefined)
      ) {
        setShowNoDocsCard(true);
      }
    }
  }, [documents]);


  useEffect(() => {
    if (
      todoListDocument.length === 0 &&
      (missingInformation?.length === 0 ||
        missingInformation === null ||
        missingInformation === undefined) &&  documents[0]?.CurrentState === "None"
    ) {
      setShowNoDocsCard(true);
    }else{
      setShowNoDocsCard(false);
    }
  }, [missingInformation, todoListDocument,documents]);

  useEffect(() => {
    if (notifications[0].CurrentState !== "Undefined") {
      const unread = notifications.filter(
        (x) => x.NotificationStatus === "Unread"
      ).length;
      onNotificationsUpdate(unread);
    }
  }, [notifications]);

  useEffect(() => {
    if (
      selectedCompletedPath !== undefined &&
      selectedCompletedPath !== "" &&
      currentComponent === "ViewCompleted"
    ) {
      loadCompletedDocument(selectedCompletedPath).catch((error) => {
        toast.error(t("documents.loadDocumentFailed") + " " + error.message);
        setSelectedCompleted(null);
      });
    }
  }, [selectedCompletedPath]);

  useEffect(() => {
    if (
      completedDocument !== null &&
      completedDocument[0].CurrentState !== "Undefined"
    ) {
      let resultSet = `data:application/pdf;base64,${completedDocument}`;
      setSelectedCompleted(resultSet);
    } else {
      setSelectedCompleted(null);
    }
  }, [completedDocument]);

  useEffect(() => {
    if (user) {
      getMissingInformation(user?.clientID)
        .then((x) => {
          setClosestMissingInfoAppointmentId(
            x?.appointmentId || x?.appointmentID
          );
          setMissingInformation(x?.missingInformation || []);
          if (
            x?.missingInformation?.length > 0 &&
            (toDoList[0]?.CurrentState === "None" ||
              toDoList[0]?.CurrentState === "Undefined")
          ) {
            setToDoList([{ CurrentState: "MissingInfo" }]);
          }
        })
        .catch((error) => {
          console.log(error);
        });
    }
  }, [toDoList]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
    documentTabChange(newValue);
    setCurrentComponent("Main");
  };

  const handleViewExample = (uploadTypeID, uploadName) => {
    setSelectedUploadTypeID(uploadTypeID);
    setSelectedUploadName(uploadName);

    toast.info(t("documents.viewExample"), { autoClose: 10000 });

    let currentLangID = langConversionHelper.findLanguageID(i18n.language);

    loadTemplate(currentLangID, uploadName)
      .then((template) => {
        //let fileName = "Example_" + templateDesc + ".pdf";
        if (template === null || template.length === 0) {
          console.error("Template Load Failure");
          console.error("Template Load Failure");
          // Language Unsupported Load English
          loadTemplate(1, uploadName)
            .then((template) => {
              if (
                template === null ||
                template === false ||
                template.length === 0
              ) {
                console.log("Template Load Final Failure!");
              } else {
                utilities.handlePDFOpen(template.fileBase64Value);
              }
            })
            .catch((err) => {
              toast.error(err.message);
            });
        } else {
          utilities.handlePDFOpen(template.fileBase64Value);
        }
      })
      .catch((err) => {
        toast.error(err.message);
      });
  };

  useEffect(() => {
    if (!user?.clientID || !user?.userId || !user?.languageID) return;

    getDocuments(user.clientID, user.userId, user.languageID)
      .then((x) => {
        const filtered = x?.filter((item) => item.complete === false);
        setToDoListDocument(filtered);

        if (filtered.length > 0) {
          setToDoList(filtered);
        }
      })
      .catch((error) => console.log(error));
  }, [user.clientID, user.userId, user.languageID]);

  const handleViewCompleted = (fileName, completedPath) => {
    setSelectedCompletedName(fileName);
    setSelectedCompletedPath(completedPath);
    setCurrentComponent("ViewCompleted");
  };

  const handleReviewDocInfo = (
    i,
    docPath,
    appointmentID,
    jurisdictionID,
    locationID,
    reportType,
    reportName,
    vehicleID
  ) => {
    if (!isMountedRef.current) return null;
    setCurrentComponent("Review");
    setAppointmentID(appointmentID);
    setJurisdictionID(jurisdictionID);
    setLocationID(locationID);
    setReportType(reportType);
    setReportName(reportName);
    setCanShowReport(true);
    setReviewDocID(i);
    setVehicleID(vehicleID);
  };

  const handleSetCanShowReport = (bCanShow) => {
    setCanShowReport(bCanShow);
  };

  const handleClose = () => {
    setCanShowReport(false);
    unloadReport();
    setCurrentComponent("Main");
  };

  const handleFormSaved = (showSuccessMessage = true) => {
    if (showSuccessMessage) {
      toast.success(t("documents.saveCompletedReportSuccess"));
    }
    loadDocuments(user.clientID, user.userId, user.languageID).then(() => {
      handleClose();
    });
  };

  const showFileUploadComponent = (uploadTypeID, uploadName) => {
    setSelectedUploadTypeID(uploadTypeID);
    setSelectedUploadName(uploadName);
    setCurrentComponent("Upload");
  };

  const handleTemplateClick = (documentObject) => {
    setReportType(documentObject.type);
    setReportName(documentObject.name);
    setReportID(documentObject.id);
    setJurisdictionID(documentObject.jurisdictionID);
    setVehicleID(documentObject.vehicleID);
    setAppointmentID(documentObject.appointmentID);
    setLocationID(documentObject.locationID);
    setCurrentComponent(documentObject.type);
  };

  const handleSaveUserSignature = (userSignatureData) => {
    if (
      userSignatureData.userId == null ||
      userSignatureData.userId == undefined ||
      userSignatureData.userId == 0 ||
      userSignatureData.reportSignatureId == null ||
      userSignatureData.reportSignatureId == undefined ||
      userSignatureData.reportSignatureId == 0
    ) {
      toast.info("User signature not saved");
    } else {
      saveReportSignature(userSignatureData).catch((error) => {
        console.log("Save user signature failed! " + error);
      });
      toast.success(t("documents.userSignatureSaveSuccess"));
    }
  };

  const handleSaveCompletedReport = (completedReportData) => {
    if (
      completedReportData.userId == null ||
      completedReportData.userId == undefined ||
      completedReportData.userId == 0 ||
      completedReportData.clientID == null ||
      completedReportData.reportID == null ||
      completedReportData.appointmentID == null ||
      completedReportData.jurisdictionID == null
    ) {
      toast.info("Completed report not saved");
    } else {
      setSavingDoc(true);
      saveCompletedReport(completedReportData)
        .then(() => {
          loadDocuments(
            completedReportData.clientID,
            user.userId,
            user.languageID
          ).then(() => {
            handleClose();
            setSavingDoc(false);
            toast.success(t("documents.saveCompletedReportSuccess"));
          });
        })
        .catch((error) => {
          console.log("Save completed report failed! " + error);
          setSavingDoc(false);
          toast.error(t("documents.saveError"));
        });
    }
  };

  const handleUploadDocument = (uploadDocumentData) => {
    uploadDocument(
      uploadDocumentData.userId,
      uploadDocumentData.clientID,
      uploadDocumentData.uploadTypeID,
      uploadDocumentData.uploadFile
    )
      .then((resultSet) => {
        if (resultSet === null || resultSet === false) {
          toast.error(t("documents.documentUploadFailed"));
        } else {
          toast.success(t("documents.documentUploadSuccess"));
          loadDocuments(
            uploadDocumentData.clientID,
            user.userId,
            user.languageID
          );
          handleClose();
        }
      })
      .catch((err) => {
        toast.error(t("documents.documentUploadFailed") + " " + err.message);
      });
  };

  const handleModalClose = () => {
    setOpenModal(false);
    cookies.remove("documentModal", { path: "/" });
  };

  const handleMissingRequiredInfo = () => {
    setCurrentComponent("MissingRequiredInfo");
  };

  const handleMissingInfoUpdate = () => {
    if (user) {
      getMissingInformation(user?.clientID)
        .then((x) => {
          setMissingInformation(x?.missingInformation);
          setClosestMissingInfoAppointmentId(
            x?.appointmentId || x?.appointmentID
          );
          if (
            x?.missingInformation?.length === 0 &&
            todoListDocument.length === 0
          ) {
            setToDoList([{ CurrentState: "None" }]);
          } else if (x?.missingInformation?.length === 0) {
            loadDocuments(user.clientID, user.userId, user.languageID);
          }
        })
        .catch((error) => {
          console.error(error);
        });
    }
  };

  return (
    <div className={classes.root}>
      <div className={classes.toolbar} />
      {currentComponent === "Main" ||
      currentComponent === "Review" ||
      currentComponent === "Upload" ||
      currentComponent === "Template" ||
      currentComponent === "ViewCompleted" ||
      currentComponent === "MissingRequiredInfo" ? (
        <>
          {(toDoList === undefined ||
            toDoList[0].CurrentState === "Undefined") &&
          showNoDocsCard === false ? (
            <Grid
              container
              direction="row"
              justifyContent="center"
              style={{ marginTop: 50 }}
            >
              <PageLoader />
            </Grid>
          ) : showNoDocsCard === true ? (
            <div>
              <div className={classes.toolbar} />
              <NoDocuments></NoDocuments>
            </div>
          ) : toDoList[0].CurrentState === "None" ? (
            <div className={classes.tabBar}>
              <StyledTabs value={value} onChange={handleChange}>
                <StyledTab
                  label={t("documents.Completed")}
                  icon={<AssignmentTurnedInIcon />}
                  iconPosition="start"
                  {...a11yProps(0)}
                />
              </StyledTabs>
            </div>
          ) : (
            <div className={classes.tabBar}>
              <StyledTabs value={value} onChange={handleChange}>
                <StyledTab
                  label={t("documents.ToDO")}
                  icon={<ListAltIcon />}
                  iconPosition="start"
                  {...a11yProps(0)}
                />
                <StyledTab
                  label={t("documents.Completed")}
                  icon={<AssignmentTurnedInIcon />}
                  iconPosition="start"
                  {...a11yProps(0)}
                />
              </StyledTabs>
            </div>
          )}
          {toDoList === undefined ||
          toDoList[0] === undefined ||
          toDoList[0].CurrentState === "Undefined" ? null : toDoList[0]
              .CurrentState === "None" ? (
            <TabPanel value={1} index={1}>
              {currentComponent === "Main" ? (
                <>
                  <Completed viewCompleted={handleViewCompleted} user={user} />
                </>
              ) : currentComponent === "ViewCompleted" ? (
                <Grid container direction="row" item xs={12}>
                  <Grid
                    container
                    direction="row"
                    className={classes.headerGrid}
                  >
                    <Grid container item justifyContent="flex-end">
                      <Grid
                        container
                        direction="row"
                        className={classes.bodyGrid}
                      >
                        <ViewCompleted
                          fileName={selectedCompletedName} // todo: can remove?
                          selectedCompleted={selectedCompleted}
                          handleClose={handleClose}
                        ></ViewCompleted>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              ) : (
                <></>
              )}
            </TabPanel>
          ) : (
            <>
              <TabPanel value={value} index={0}>
                {currentComponent === "Main" ? (
                  <>
                    <ToDo
                      user={user}
                      toDoRows={toDoList}
                      viewExample={handleViewExample}
                      reviewDocInfo={handleReviewDocInfo}
                      handleFileUpload={showFileUploadComponent}
                      handleTemplateClick={handleTemplateClick}
                      canShowReport={canShowReport}
                      handleSetCanShowReport={handleSetCanShowReport}
                      report={report}
                      handleMissingRequiredInfo={handleMissingRequiredInfo}
                      missingInformation={missingInformation}
                    />
                  </>
                ) : currentComponent === "Review" ||
                  currentComponent === "Upload" ||
                  currentComponent === "MissingRequiredInfo" ? (
                  <Grid container direction="row" item xs={12}>
                    {savingDoc === true ? (
                      <>
                        <Grid
                          container
                          direction="row"
                          className={classes.headerGrid}
                        >
                          <Grid item style={{ padding: 5 }}>
                            <SaveOverlay
                              open={savingDoc}
                              setOpen={setSavingDoc}
                            ></SaveOverlay>
                          </Grid>
                        </Grid>
                      </>
                    ) : (
                      <></>
                    )}
                    <Grid
                      container
                      direction="row"
                      className={classes.headerGrid}
                    >
                      {currentComponent === "Review" ? (
                        <Grid container item justifyContent="flex-end">
                          <Grid container direction="row">
                            <Review
                              iDocID={reviewDocID}
                              appointmentID={appointmentID}
                              jurisdictionID={jurisdictionID}
                              locationID={locationID}
                              reportType={reportType}
                              reportName={reportName}
                              vehicleID={vehicleID}
                              handleClose={handleClose}
                              saveReportSignature={handleSaveUserSignature}
                              saveCompletedReport={handleSaveCompletedReport}
                            ></Review>
                          </Grid>
                        </Grid>
                      ) : currentComponent === "Upload" ? (
                        <Grid container item justifyContent="flex-end">
                          <Grid
                            container
                            direction="row"
                            style={{ paddingLeft: 10, paddingRight: 10 }}
                          >
                            <Upload
                              selectedUploadTypeID={selectedUploadTypeID}
                              selectedUploadName={selectedUploadName}
                              handleClose={handleClose}
                              handleUploadDocument={handleUploadDocument}
                            ></Upload>
                          </Grid>
                        </Grid>
                      ) : currentComponent === "MissingRequiredInfo" ? (
                        <>
                          <MissingRequiredInfo
                            user={user}
                            missingInformation={missingInformation}
                            handleClose={handleClose}
                            handleMissingInfoUpdate={handleMissingInfoUpdate}
                            closestMissingInfoAppointmentId={
                              closestMissingInfoAppointmentId
                            }
                          />
                        </>
                      ) : (
                        <></>
                      )}
                    </Grid>
                  </Grid>
                ) : currentComponent === "Template" ? (
                  <>
                    {reportID === 966 && (
                      <ElectronicSignatureAgreement
                        handleClose={handleClose}
                        handleFormSaved={handleFormSaved}
                        userID={user.userId}
                        clientID={user.clientID}
                        jurisdictionID={jurisdictionID}
                        reportID={reportID}
                        vehicleID={vehicleID}
                        appointmentID={appointmentID}
                        languageID={user.languageID}
                        formDescription={reportName}
                      />
                    )}
                    {reportID === 967 && (
                      <PARestorationRequirementsLetter
                        handleClose={handleClose}
                        handleFormSaved={handleFormSaved}
                        userID={user.userId}
                        clientID={user.clientID}
                        jurisdictionID={jurisdictionID}
                        reportID={reportID}
                        vehicleID={vehicleID}
                        appointmentID={appointmentID}
                        languageID={user.languageID}
                        formDescription={reportName}
                      />
                    )}
                    {reportID === 976 && (
                      <PAElectronicPaperwork
                        handleClose={handleClose}
                        handleFormSaved={handleFormSaved}
                        userID={user.userId}
                        clientID={user.clientID}
                        jurisdictionID={jurisdictionID}
                        reportID={reportID}
                        vehicleID={vehicleID}
                        locationID={locationID}
                        appointmentID={appointmentID}
                        languageID={user.languageID}
                        formDescription={reportName}
                      />
                    )}
                  </>
                ) : (
                  <></>
                )}
              </TabPanel>
            </>
          )}

          {value === 1 &&
          (completedList === undefined ||
            completedList[0] === undefined ||
            completedList[0].CurrentState === "Undefined" && showNoDocsCard===false) ? (
            <div>
              {/* <PageLoader /> */}

  <div>
              <div className={classes.toolbar} />
              <NoDocuments></NoDocuments>
            </div>

            </div>
          ) : (
            <>
              <TabPanel value={value} index={1}>
                {currentComponent === "Main" ? (
                  <>
                    <Completed
                      viewCompleted={handleViewCompleted}
                      user={user}
                    />
                  </>
                ) : currentComponent === "ViewCompleted" ? (
                  <Grid container direction="row" item xs={12}>
                    <Grid
                      container
                      direction="row"
                      className={classes.headerGrid}
                    >
                      <Grid container item justifyContent="flex-end">
                        <Grid
                          container
                          direction="row"
                          className={classes.bodyGrid}
                        >
                          <ViewCompleted
                            fileName={selectedCompletedName} // todo : can remove?
                            selectedCompleted={selectedCompleted}
                            handleClose={handleClose}
                          ></ViewCompleted>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                ) : (
                  <></>
                )}
              </TabPanel>
            </>
          )}

          {/* for the popup */}

          <Dialog
            open={openModal}
            disableEnforceFocus
            // onClose={handleModalClose}
            aria-labelledby="dialog-title"
            aria-describedby="dialog-description"
            PaperProps={{
              sx: {
                width: 700,
                height: 550,
                maxWidth: "none", // prevents default maxWidth from limiting the size
              },
            }}

            // maxWidth="300px"
            // fullWidth="300px"
          >
            <DialogTitle>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "rgb(28, 53, 94)",
                }}
              >
                <img
                  src={"./src/_images/LogoLimited.png"}
                  alt="LifeSafer"
                  width="34%"
                />
              </Box>
            </DialogTitle>
            <Divider sx={{ borderWidth: "1px" }} />

            <DialogContent>
              <Grid
                container
                direction="column"
                justifyContent="center"
                style={{ textAlign: "center", gap: 30 }}
              >
                <Grid
                  item
                  sx={{ display: "flex", flexDirection: "column", gap: 3 }}
                >
                  <Typography
                    sx={{
                      fontWeight: "bold",
                      fontSize: "24px",
                      color: "rgb(28, 53, 94);",
                    }}
                  >
                    {t("documents.bookingInstallation")}
                  </Typography>

                  <Grid
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                      textAlign: "justify",
                    }}
                  >
                    <Typography sx={{ fontWeight: 400 }}>
                      1. {t("documents.modalMessage1", { brand: brand })}
                    </Typography>

                    <Typography sx={{ fontWeight: 400 }}>
                      2. {t("documents.modalMessage2")}
                    </Typography>

                    <Typography
                      sx={{
                        background: "blue",
                        borderRadius: "10px",
                        padding: 1,
                        border: "2px solid rgb(28, 53, 94)",
                        backgroundColor: "#cfe8fd",
                      }}
                    >
                      {t("documents.whiteGloveMessage")}
                    </Typography>
                  </Grid>
                </Grid>

                <Grid
                  item
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 8,
                    alignItems: "center",
                  }}
                >
                  <Button
                    onClick={handleModalClose}
                    sx={{ color: "rgb(28, 53, 94)" }}
                  >
                    {t("registration.continue")}
                  </Button>

                  <GreenButton
                    type="submit"
                    size="small"
                    variant="contained"
                    // color="primary"
                    startIcon={<PhoneIphoneIcon />}
                    style={{ height: 35, width: "max-content" }}
                    component="a"
                    href={`tel:${getHelpData?.teamPhone}`}
                  >
                    {phoneNumberFormat(getHelpData?.teamPhone)}
                  </GreenButton>
                </Grid>

                {/* <Grid
                  container
                  justifyContent="center"
                  style={{ paddingTop: 10 }}
                >
                  <Grid item>
                    <Button
                      type="submit"
                      size="small"
                      variant="contained"
                      // color="primary"
                      style={{ height: 35, width: "max-content" }}
                    >
                      (800) 634-3077
                    </Button>
                  </Grid>
                </Grid> */}
              </Grid>
              {/* )} */}
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <></>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

DocumentPage.propTypes = {
  notifications: PropTypes.array.isRequired,
  onNotificationsUpdate: PropTypes.func.isRequired,
  loadNotifications: PropTypes.func.isRequired,
  documentTab: PropTypes.number.isRequired,
  documentTabChange: PropTypes.func.isRequired,
  documentProps: PropTypes.array,
  location: PropTypes.object,
  loadDocuments: PropTypes.func.isRequired,
  documents: PropTypes.array.isRequired,
  saveReportSignature: PropTypes.func.isRequired,
  saveCompletedReport: PropTypes.func.isRequired,
  report: PropTypes.array,
  unloadReport: PropTypes.func.isRequired,
  selectedUploadTypeID: PropTypes.number,
  selectedUploadExample: PropTypes.object,
  appointmentID: PropTypes.number,
  vehicleID: PropTypes.number,
  jurisdictionID: PropTypes.number,
  locationID: PropTypes.number,
  reportType: PropTypes.string,
  reportName: PropTypes.string,
  uploadDocument: PropTypes.func,
  completedDocument: PropTypes.array.isRequired,
  loadCompletedDocument: PropTypes.func,
  loadTemplate: PropTypes.func.isRequired,
  getMissingInformation: PropTypes.func,
};

function mapStateToProps(state) {
  return {
    documents: state.documents,
    notifications: state.notifications,
    report: state.report,
    selectedUploadTypeID: state.selectedUploadTypeID,
    appointmentID: state.appointmentID,
    vehicleID: state.vehicleID,
    jurisdictionID: state.jurisdictionID,
    locationID: state.locationID,
    reportType: state.reportType,
    reportName: state.reportName,
    completedDocument: state.completedDocument,
  };
}

const mapDispatchToProps = {
  loadNotifications,
  loadDocuments,
  saveReportSignature,
  saveCompletedReport,
  unloadReport,
  loadCompletedDocument,
  loadTemplate,
  getMissingInformation,
};

export default connect(mapStateToProps, mapDispatchToProps)(DocumentPage);

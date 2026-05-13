import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";

import { loadDevices } from "../_redux/actions/deviceActions";
import { loadNotifications } from "../_redux/actions/notificationActions";
import GeneralInfo from "./GeneralInfo";
import DeviceInfo from "./DeviceInfo";

import makeStyles from "@mui/styles/makeStyles";
import TipsAndUpdatesIcon from "@mui/icons-material/TipsAndUpdates";
import InfoIcon from "@mui/icons-material/Info";
import QuizIcon from "@mui/icons-material/Quiz";
import { useTranslation } from "react-i18next";
import Grid from "@mui/material/Grid";
import { TabPanel, a11yProps } from "../_helpers/customMUI";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import withStyles from "@mui/styles/withStyles";
import FAQCard from "../faq/FAQCard";
import { loadProfile } from "../_redux/actions/profileActions";

const useStyles = makeStyles((theme) => ({
  toolbar: theme.mixins.toolbar,
  content: { flexGrow: 1 },
  topGrid: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(4),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(2),
      textAlign: "center",
    },
  },
}));

const StyledTabs = withStyles({
  root: { borderBottom: "1px solid #e8e8e8" },
  indicator: { backgroundColor: "#76bc21" },
})(Tabs);

const StyledTab = withStyles((theme) => ({
  root: {
    textTransform: "none", //This removes the all caps default state
    [theme.breakpoints.up("lg")]: { width: 240 },
    [theme.breakpoints.down("lg")]: { width: "default" },
    fontWeight: theme.typography.fontWeightRegular,
    "&$selected": {
      color: "#76bc21",
      fontWeight: theme.typography.fontWeightMedium,
    },
  },
  selected: {},
}))((props) => <Tab {...props} />);

function ResourcesPage({
  devices,
  notifications,
  loadDevices,
  loadNotifications,
  loadProfile,
  profile,
}) {
  const classes = useStyles();
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const isMountedRef = useRef(null);
  const { t } = useTranslation();
  const [value, setValue] = useState(0);
  const [secondaryValue, setSecondaryValue] = useState(0);
  const [isIsa, setIsIsa] = useState(false);
  const [isDeviceShow, setIsDeviceShow] = useState(false);
  const [showGeneral,setShowGeneral]=useState(false);
  
  const GENERAL_TAB = 0;
  const DEVICE_TAB = isDeviceShow ? (showGeneral ? 1 : 0) : null;
  const FAQ_TAB=showGeneral && isDeviceShow ? 2 : (!isDeviceShow && !showGeneral ? 0 : (!showGeneral && isDeviceShow ? 1 : showGeneral && !isDeviceShow ? 1 : 0)) ;

  document.title = "LifeSafer - Resources";

  useEffect(() => {
    isMountedRef.current = true;
    if (devices[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadDevices(user.clientID).catch((error) => {
          console.log("Loading devices failed! " + error);
        });
      }
    }

    if (notifications[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadNotifications().catch((error) => {
          console.log("Loading notifications failed! " + error);
        });
      }
    }

    if (profile === undefined || profile[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadProfile(user.clientID).catch((error) => {
          console.log("Loading profile failed! " + error);
        });
      }
    }

    return () => (isMountedRef.current = false);
  }, []);

  const handleChange = (event, newValue) => {
    setValue(newValue);
    setSecondaryValue(newValue);
  };

  let deviceList = devices.map((x) => {
    return x.unitName;
  });

  const deviceVideoList = [
    {
      cardTitle: t("resources.L250TrainingCard"),
      description: t("resources.L250TrainingDesc"),
      videoURL: t("resources.L250TrainingURL"),
      device: "L250",
    },
    {
      cardTitle: t("resources.L250WarmUpCard"),
      description: t("resources.L250WarmUpDesc"),
      videoURL: t("resources.L250WarmUpURL"),
      device: "L250",
    },
    {
      cardTitle: t("resources.FC100TrainingCard"),
      description: t("resources.FC100TrainingDesc"),
      videoURL: t("resources.FC100TrainingURL"),
      device: "FC100",
    },
    {
      cardTitle: t("resources.FI100TrainingCard"),
      description: t("resources.FI100TrainingDesc"),
      videoURL: t("resources.FI100TrainingURL"),
      device: "FI100",
    },
    {
      cardTitle: t("resources.PAMTrainingCard"),
      description: t("resources.PAMTrainingDesc"),
      videoURL: t("resources.PAMTrainingURL"),
      device: "PAM",
    },
    {
      cardTitle: t("resources.ISATrainingCard"),
      description:t("resources.ISATrainingDesc"),
      videoURL: t("resources.ISATrainingURL"),
      device: "ISA",
    },
  ];

  let filteredVideoList = deviceVideoList.filter((x) =>
    deviceList.includes(x.device)
  );

  // const isDeviceShow =
  //   ((devices !== undefined || devices[0].CurrentState !== "Undefined") &&
  //     filteredVideoList.length > 0) ||
  //   isIsa;

  useEffect(() => {
    const showDevice =
      (devices?.length > 0 &&
        devices[0]?.CurrentState !== "Undefined" &&
        filteredVideoList.length > 0) ||
      isIsa;

    setIsDeviceShow(showDevice);
  }, [devices, filteredVideoList, isIsa]);

  useEffect(() => {
    isMountedRef.current = true;
    if (isMountedRef.current) {
      setValue(secondaryValue);
    }
    return () => (isMountedRef.current = false);
  }, [secondaryValue]);

  useEffect(() => {
    setValue(0);
  }, [isIsa, isDeviceShow]);

  useEffect(() => {
    if (!profile?.length) return;
    const p = profile[0];
    if (p.CurrentState !== "Undefined" && p.clientTypeID === 6) {
      setIsIsa(true);
      setShowGeneral(false);
    } else {
      setShowGeneral(true);
      setIsIsa(false);
    }
  }, [profile]);

  return (
    //Future Use
    // <div className={classes.content}>
    //   <div className={classes.toolbar} />
    //   <Grid container direction="column" className={classes.topGrid}>
    //     <GeneralInfo />
    //     {devices !== undefined || devices[0].CurrentState !== "Undefined" ? (
    //       <DeviceInfo devices={devices} />
    //     ) : (
    //       <></>
    //     )}
    //   </Grid>
    // </div>
    <div className={classes.content}>
      <div className={classes.toolbar} />
      <div className={classes.tabBar}>
        <StyledTabs value={value} onChange={handleChange}>
          {profile[0].CurrentState !== "Undefined" && showGeneral && (
            <StyledTab
              className={classes.tabHeader}
              label={t("resources.generalInfoHeader")}
              icon={<TipsAndUpdatesIcon />}
              {...a11yProps(GENERAL_TAB)}
            />
          )}

          {isDeviceShow && (
            <StyledTab
              className={classes.tabHeader}
              label={t("resources.deviceInfoHeader")}
              icon={<InfoIcon />}
              {...a11yProps(DEVICE_TAB)}
            />
          )}
          <StyledTab
            className={classes.tabHeader}
            label={t("home.frequentlyAskedQuestions")}
            icon={<QuizIcon />}
            {...a11yProps(FAQ_TAB)}
          />
        </StyledTabs>
        <div>
          <Grid container direction="column" className={classes.topGrid}>
            {profile[0].CurrentState !== "Undefined" && showGeneral && (
              <TabPanel value={value} index={GENERAL_TAB}>
                <GeneralInfo />
              </TabPanel>
            )}
            {isDeviceShow && (
              <TabPanel value={value} index={DEVICE_TAB}>
                <DeviceInfo
                  devices={devices}
                  deviceVideoList={deviceVideoList}
                />
              </TabPanel>
            )}

            <TabPanel value={value} index={FAQ_TAB}>
              <FAQCard />
            </TabPanel>
          </Grid>
        </div>
      </div>
    </div>
  );
}

ResourcesPage.propTypes = {
  devices: PropTypes.array.isRequired,
  notifications: PropTypes.array.isRequired,
  loadDevices: PropTypes.func.isRequired,
  loadNotifications: PropTypes.func.isRequired,
  loadProfile:PropTypes.func,
  profile:PropTypes.array,
};

function mapStateToProps(state) {
  return {
    devices: state.devices,
    notifications: state.notifications,
    profile: state.profile,
  };
}

const mapDispatchToProps = {
  loadDevices,
  loadNotifications,
  loadProfile,
};

export default connect(mapStateToProps, mapDispatchToProps)(ResourcesPage);
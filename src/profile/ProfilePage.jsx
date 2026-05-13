import React, { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { loadProfile } from "../_redux/actions/profileActions";
import { loadDevices } from "../_redux/actions/deviceActions";
import { loadVehicle } from "../_redux/actions/vehicleActions";
import { loadNotifications } from "../_redux/actions/notificationActions";
import { PageLoader } from "@/_components";

import PersonalInformation from "./PersonalInformation";
import EditPersonalInformation from "./EditPersonalInfo";
import StateInformation from "./StateInformation";
import EditStateInformation from "./EditStateInfo";
import CourtInformation from "./CourtInformation";
import VehicleInformation from "./VehicleInformation";
import EditVehicleInformation from "./EditVehicleInfo";

import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Badge from "@mui/material/Badge";
import Grid from "@mui/material/Grid";
import useMediaQuery from "@mui/material/useMediaQuery";

import PersonIcon from "@mui/icons-material/Person";
import FeaturedVideoOutlinedIcon from "@mui/icons-material/FeaturedVideoOutlined";
import GavelIcon from "@mui/icons-material/Gavel";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import {
  loadStates,
  getRegionId,
  loadRegions,
} from "../_redux/actions/dataListActions";
import { LifeSafer } from "../_helpers/BrandConstants";
import { stateFunctions } from "../_helpers/US-States";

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
  root: { flexGrow: 1 },
  toolbar: theme.mixins.toolbar,
  tabBar: { backgroundColor: theme.palette.background.paper },
  badgeColor: { backgroundColor: "#d1495b", color: "#fff" },
  infoDisplay: {
    [theme.breakpoints.up("lg")]: { display: "inline" },
    [theme.breakpoints.down("lg")]: { display: "none" },
  },
}));

function ProfilePage({
  notifications,
  onNotificationsUpdate,
  loadNotifications,
  profile,
  devices,
  vehicle,
  loadProfile,
  loadDevices,
  loadVehicle,
  states,
  loadStates,
  getRegionId,
  loadRegions,
}) {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const classes = useStyles();
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const isMountedRef = useRef(null);
  const [value, setValue] = useState(0);
  const [editPage, setEditPage] = useState("");
  const [editItem, setEditItem] = useState();
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [PAMOnly, setPAMOnly] = useState(true);
  const [showCourt, setShowCourt] = useState(false);
  const [vehicleRefresh, setVehicleRefresh] = useState(false);
  const [localeCountries, setLocaleCountries] = useState([]);
  const [regionsList, setRegionsList] = useState(null);
  const [localRegions, setLocalRegions] = useState([]);
  const [regionId, setRegionId] = useState(null);
  const [countryData, setCountryData] = useState(null);
  const theme = useTheme();
  const [selectedStateRegionId, setSelectedStateRegionId] = useState(null);
  const [isLoadedNewzealandApi, setIsLoadedNewzealandApi] = useState(false);
  const [countyList, setCountyList] = useState(null);
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const { t, i18n } = useTranslation();
  document.title = "LifeSafer - Profile";
  // This is for future use when we are alerting user to profile errors
  const invisibleP = true;
  const invisibleS = true;
  const invisibleC = true;
  const invisibleV = true;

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

  useEffect(() => {
    isMountedRef.current = true;
    if (profile[0]?.CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadProfile(user.clientID).catch((error) => {
          console.log("Loading profile failed! " + error);
        });
      }
    }
    if (vehicle[0]?.CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadVehicle(user.clientID, user.userId).catch((error) => {
          console.log("Loading vehicle failed! " + error);
        });
      }
    }
    if (devices[0]?.CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadDevices(user.clientID).catch((error) => {
          console.log("Loading devices failed! " + error);
        });
      }
    }
    if (notifications[0]?.CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadNotifications().catch((error) => {
          console.log("Loading notifications failed! " + error);
        });
      }
    }
    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    loadVehicle(user.clientID, user.userId).catch((error) => {
      console.log("Loading vehicle failed! " + error);
    });
  }, [vehicleRefresh]);

  useEffect(() => {
    if (profile[0]?.CurrentState !== "Undefined") {
      if (notifications[0]?.CurrentState !== "Undefined") {
        const unread = notifications.filter(
          (x) => x.NotificationStatus === "Unread",
        )?.length;
        onNotificationsUpdate(unread);
      }
      let counter = 0;
      if (
        profile[0].courtContactName !== null &&
        profile[0].courtContactName !== undefined
      )
        counter = counter + profile[0].courtContactName?.length;
      if (
        profile[0].courtContactEmail !== null &&
        profile[0].courtContactEmail !== undefined
      )
        counter = counter + profile[0].courtContactEmail?.length;
      if (
        profile[0].convictionCounty !== null &&
        profile[0].convictionCounty !== undefined
      )
        counter = counter + profile[0].convictionCounty?.length;
      if (
        profile[0].convictionState !== null &&
        profile[0].convictionState !== undefined
      )
        counter = counter + profile[0].convictionState?.length;
      if (counter > 0) {
        setShowCourt(true);
      } else {
        setShowCourt(false);
      }
    }
    if (devices[0]?.CurrentState !== "Undefined") {
      let checkForIID = (obj) => obj.unitType === "IID" || obj.unitType === "ISA" || obj.unitType === "ISA,";
      setPAMOnly(!devices.some(checkForIID));
      //setPAMOnly(false);
    }
  }, [notifications, profile, vehicle, devices]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const onEditChange = (info) => {
    setEditPage(info.Page);
    setEditItem(info.Item);
  };

  const onEditCancel = (status) => {
    if (status === "refresh") {
      setVehicleRefresh(true);
    }
    setEditPage("");
    setEditItem("");
  };

  const handleVehicleChange = (vehicleIndex) => {
    setCarouselIndex(vehicleIndex);
  };

  useEffect(() => {
    isMountedRef.current = true;
    if (
      isMountedRef.current &&
      profile[0] &&
      profile[0] !== null &&
      profile[0] !== undefined
    ) {
      let countryData = null;

      if (countryCode === "USA") {
        if (profile[0].country && profile[0].country !== "USA") {
          countryData = stateFunctions.findCountryNameCode(
            profile[0]?.country,
            localeCountries,
          );
        } else {
          countryData = stateFunctions.findCountryNameCode(
            countryCode,
            localeCountries,
          );
        }
      } else {
        countryData = stateFunctions.findCountryNameCode(
          profile[0]?.country,
          localeCountries,
        );
      }
      setCountryData(countryData);
      // if (countryData) {
      //   setValue("country", countryData);
      //   setRegionId(countryData?.regionId);
      // }
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [profile[0], localeCountries, regionId]);

  useEffect(() => {
    isMountedRef.current = true;
    if (isMountedRef.current) {
      const getRegionIdFromCountry = stateFunctions.findCountryNameCode(
        profile[0]?.country,
        localeCountries,
      );
      if (
        getRegionIdFromCountry !== null &&
        getRegionIdFromCountry !== undefined
      ) {
        loadRegions(getRegionIdFromCountry?.regionId)
          .then((regionArray) => {
            setLocalRegions(regionArray);
          })
          .catch((error) => {
            console.log("Loading Client Regions failed! " + error);
          });
      }
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [profile[0], localeCountries]);

  // country

  useEffect(() => {
    // Load Notifications
    isMountedRef.current = true;
    if (localeCountries?.length === 0) {
      if (isMountedRef.current) {
        let regionSearchObj =
          countryCode === "AU"
            ? { regionTypeId: 7, description: "Oceania" }
            : countryCode === "EU"
              ? { regionTypeId: 7, description: "European Union" }
              : { regionTypeId: 7, description: "North America" };
        getRegionId(regionSearchObj)
          .then((regionId) => {
            // console.log(regionId);
            loadRegions(regionId)
              .then((countriesArray) => {
                // console.log(countriesArray);
                setLocaleCountries(countriesArray);
              })
              .catch((error) => {
                console.log("Loading Countries Regions failed! " + error);
              });
          })
          .catch((error) => {
            console.log("Loading Countries Region Id failed! " + error);
          });
      }
    }
    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    if (
      isMountedRef.current &&
      regionId !== undefined &&
      regionId != null &&
      regionId !== 0
    ) {
      loadRegions(regionId)
        .then((regionDatas) => {
          setRegionsList(regionDatas);
          setIsLoadedNewzealandApi(false);
        })
        .catch((error) => {
          console.log("Loading Client Regions failed! " + error);
        });
    }
    return () => (isMountedRef.current = false);
  }, [regionId, isLoadedNewzealandApi]);

  useEffect(() => {
    isMountedRef.current = true;
    if (
      isMountedRef.current &&
      selectedStateRegionId !== undefined &&
      selectedStateRegionId != null &&
      selectedStateRegionId !== 0
    ) {
      loadRegions(selectedStateRegionId)
        .then((countiesData) => {
          setCountyList(countiesData);
        })
        .catch((error) => {
          console.log("Loading Client Regions failed! " + error);
        });
    }
    return () => (isMountedRef.current = false);
  }, [selectedStateRegionId]);

  return (
    <div className={classes.root}>
      <div className={classes.toolbar} />
      {profile[0]?.CurrentState === "Undefined" ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          style={{ marginTop: 50 }}
        >
          <PageLoader />
        </Grid>
      ) : (
        <div className={classes.tabBar}>
          <StyledTabs
            value={value}
            onChange={handleChange}
            variant="scrollable"
            scrollButtons="auto"
          >
            <StyledTab
              disabled={
                editPage === "Personal" || editPage === "" ? false : true
              }
              label={
                <div style={{ display: "inline-block" }}>
                  <div style={{ display: "inline" }}>
                    {i18n.language.startsWith("es")
                      ? isSmall === true
                        ? t("profile.personal")
                        : t("profile.personalFull")
                      : t("profile.personal")}
                  </div>
                  <div className={classes.infoDisplay}>
                    {i18n.language.startsWith("es")
                      ? isSmall === true
                        ? t("profile.information")
                        : ""
                      : t("profile.information")}
                  </div>
                </div>
              }
              icon={
                <Badge
                  invisible={invisibleP}
                  badgeContent={"!"}
                  classes={{ badge: classes.badgeColor }}
                >
                  <PersonIcon />
                </Badge>
              }
              {...a11yProps(0)}
            />
            <StyledTab
              disabled={editPage === "State" || editPage === "" ? false : true}
              label={
                <div style={{ display: "inline-block" }}>
                  <div style={{ display: "inline" }}>
                    {i18n.language.startsWith("es")
                      ? isSmall === true
                        ? countryCode === "AU"
                          ? t("profile.id")
                          : t("profile.state")
                        : countryCode === "AU"
                          ? t("profile.idFull")
                          : t("profile.stateFull")
                      : countryCode === "AU"
                        ? t("profile.id")
                        : t("profile.state")}
                  </div>
                  <div className={classes.infoDisplay}>
                    {i18n.language.startsWith("es")
                      ? isSmall === true
                        ? t("profile.information")
                        : ""
                      : t("profile.information")}
                  </div>
                </div>
              }
              icon={
                <Badge
                  invisible={invisibleS}
                  badgeContent={"!"}
                  classes={{ badge: classes.badgeColor }}
                >
                  <FeaturedVideoOutlinedIcon />
                </Badge>
              }
              {...a11yProps(1)}
            />
            {profile[0]?.CurrentState === "Undefined" || showCourt === false ? (
              ""
            ) : (
              <StyledTab
                disabled={
                  editPage === "Court" || editPage === "" ? false : true
                }
                label={
                  <div style={{ display: "inline-block" }}>
                    <div style={{ display: "inline" }}>
                      {i18n.language.startsWith("es")
                        ? isSmall === true
                          ? t("profile.court")
                          : t("profile.courtFull")
                        : t("profile.court")}
                    </div>
                    <div className={classes.infoDisplay}>
                      {i18n.language.startsWith("es")
                        ? isSmall === true
                          ? t("profile.information")
                          : ""
                        : t("profile.information")}
                    </div>
                  </div>
                }
                icon={
                  <Badge
                    invisible={invisibleC}
                    badgeContent={"!"}
                    classes={{ badge: classes.badgeColor }}
                  >
                    <GavelIcon />
                  </Badge>
                }
                {...a11yProps(2)}
              />
            )}
            {vehicle === undefined ||
            vehicle[0]?.CurrentState === "Undefined" ||
            PAMOnly === true ? (
              ""
            ) : (
              <StyledTab
                disabled={
                  editPage === "Vehicle" || editPage === "" ? false : true
                }
                label={
                  <div style={{ display: "inline-block" }}>
                    <div style={{ display: "inline" }}>
                      {i18n.language.startsWith("es")
                        ? isSmall === true
                          ? t("profile.vehicle")
                          : t("profile.vehicleFull")
                        : t("profile.vehicle")}
                    </div>
                    <div className={classes.infoDisplay}>
                      {t("profile.information")}
                    </div>
                  </div>
                }
                icon={
                  <Badge
                    invisible={invisibleV}
                    badgeContent={"!"}
                    classes={{ badge: classes.badgeColor }}
                  >
                    <DirectionsCarIcon />
                  </Badge>
                }
                {...a11yProps(3)}
              />
            )}
          </StyledTabs>
        </div>
      )}
      <div>
        <TabPanel value={value} index={0}>
          {profile[0]?.CurrentState === "Undefined" ? (
            <div></div>
          ) : editPage === "Personal" ? (
            <EditPersonalInformation
              editItem={editItem}
              editCancel={onEditCancel}
              setEditItem={setEditItem}
            />
          ) : (
            <PersonalInformation profile={profile} editMode={onEditChange} />
          )}
        </TabPanel>
        <TabPanel value={value} index={1}>
          {profile[0]?.CurrentState === "Undefined" ? (
            <div></div>
          ) : editPage === "State" ? (
            <EditStateInformation
              editItem={editItem}
              setSelectedStateRegionId={setSelectedStateRegionId}
              countyList={countyList}
              setCountyList={setCountyList}
              editCancel={onEditCancel}
              countries={localeCountries}
              setRegionId={setRegionId}
              regionId={regionId}
              regionsList={regionsList}
              countryData={countryData}
              setRegionsList={setRegionsList}
              setEditItem={setEditItem}
              selectedStateRegionId={selectedStateRegionId}
              setIsLoadedNewzealandApi={setIsLoadedNewzealandApi}
              isLoadedNewzealandApi={isLoadedNewzealandApi}
            />
          ) : (
            <StateInformation
              profile={profile}
              editMode={onEditChange}
              localRegions={localRegions}
            />
          )}
        </TabPanel>
        <TabPanel value={value} index={2}>
          {profile[0]?.CurrentState === "Undefined" || showCourt === false ? (
            <div></div>
          ) : (
            <CourtInformation
              court={profile}
              devices={devices}
              editMode={onEditChange}
            />
          )}
        </TabPanel>
        <TabPanel value={value} index={3}>
          {vehicle === undefined ||
          vehicle[0]?.CurrentState === "Undefined" ||
          PAMOnly === true ? (
            <div></div>
          ) : editPage === "Vehicle" ? (
            <EditVehicleInformation
              vehicle={vehicle}
              carouselIndex={carouselIndex}
              editItem={editItem}
              editCancel={onEditCancel}
              currentLanguage={i18n.language}
              setEditItem={setEditItem}
            />
          ) : (
            <VehicleInformation
              vehicle={vehicle}
              editMode={onEditChange}
              carouselIndex={carouselIndex}
              onVehicleChange={handleVehicleChange}
            />
          )}
        </TabPanel>
      </div>
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

ProfilePage.propTypes = {
  notifications: PropTypes.array.isRequired,
  onNotificationsUpdate: PropTypes.func.isRequired,
  loadNotifications: PropTypes.func.isRequired,
  profile: PropTypes.array,
  devices: PropTypes.array,
  vehicle: PropTypes.array,
  loadProfile: PropTypes.func.isRequired,
  loadDevices: PropTypes.func.isRequired,
  loadRegions: PropTypes.func.isRequired,
  getRegionId: PropTypes.func.isRequired,
  loadVehicle: PropTypes.func.isRequired,
  states: PropTypes.array.isRequired,
  loadStates: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
    devices: state.devices,
    vehicle: state.vehicle,
    notifications: state.notifications,
    states: state.states,
  };
}

const mapDispatchToProps = {
  loadProfile,
  loadDevices,
  loadVehicle,
  loadNotifications,
  loadStates,
  getRegionId,
  loadRegions,
};

export default connect(mapStateToProps, mapDispatchToProps)(ProfilePage);

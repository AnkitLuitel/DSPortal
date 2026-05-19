import React, { useState, useEffect } from "react";
import { styled } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Carousel from "@/_components/Carousel";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import { isMobile } from "react-device-detect";
import { GetTemplateFileByDescription } from "../_api/documentsApi";
import Cookies from "universal-cookie";
import { utilities } from "../_helpers/utilities";
import { toast } from "react-toastify";
import { styledSlots, resolveStyledSlots } from "../_helpers/styledSlots";
const CustomButton = styled(Button)(({
  theme
}) => styledSlots(resolveStyledSlots({
  root: {
    padding: 0,
    textTransform: "none",
    marginBottom: 10
  },
  label: {
    padding: 0
  }
}, theme)));
const componentStyles = () => ({
  carouselWrapper: {
    marginTop: -10
  },
  logo: {
    width: 140,
    height: 28
  },
  deviceImage: {
    width: 100,
    height: 188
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
function DevicesCard({
  devices,
  carouselIndex,
  selectedDevice,
  onDeviceChange,
  activeMenu,
  updateSelectedNav
}) {
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const [multiDevices, setMultiDevices] = useState(false);
  const {
    t
  } = useTranslation();
  useEffect(() => {
    if (devices.length > 1) setMultiDevices(true);
  }, []);

  // function filterUniqueDevices(devices) {
  //   const seen = new Set();
  //   return devices.filter((device) => {
  //     const duplicate = seen.has(device.unitName);
  //     seen.add(device.unitName);
  //     return !duplicate;
  //   });
  // }

  function filterUniqueDevices(devices) {
    const seen = new Set();
    return devices.filter(device => {
      const key = `${device.unitName}__${device.unitType}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }
  return <StyledRoot>
    <>
      {activeMenu === false ? <Carousel className={"carouselWrapper"} autoPlay={false} onChange={active => onDeviceChange(active)} index={carouselIndex} navButtonsAlwaysInvisible={true} indicators={multiDevices}>
          {filterUniqueDevices(devices).map(device => <Grid key={device.unitName} container sx={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center"
        }}>
              <Grid size={{
            xs: 6
          }}>
                <Grid container sx={{
              flexDirection: "column"
            }}>
                  <Grid style={{
                height: 188,
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
              }}>
                    {{
                  FC100: <img className={"deviceImage"} src={"./src/_images/Devices/FC100.png"} />,
                  FI100: <img className={"deviceImage"} src={"./src/_images/Devices/FC100.png"} />,
                  L250: <img className={"deviceImage"} src={"./src/_images/Devices/L250.png"} />,
                  BLE: <img className={"deviceImage"} src={"./src/_images/Devices/L250.png"} />,
                  PAM: <img className={"deviceImage"} src={"./src/_images/Devices/PAM.png"} />,
                  ISA: <img style={{
                    width: 100,
                    height: "auto"
                  }} src={"./src/_images/Devices/ISA.png"} />,
                  "ISA,": <img style={{
                    width: 100,
                    height: "auto"
                  }} src={"./src/_images/Devices/ISA.png"} />
                }[device.unitName]}
                  </Grid>
                </Grid>
              </Grid>
              <Grid size={{
            xs: 6
          }}>
                <Grid container sx={{
              flexDirection: "column"
            }}>
                  <Grid>
                    <img className={"logo"} src={"./src/_images/LogoLimited.png"} alt="LifeSafer" />
                  </Grid>
                  <Grid>
                    <Typography style={{
                  fontSize: 24,
                  fontWeight: 700,
                  fontStyle: "italic"
                }}>
                      {device.unitName}
                    </Typography>
                  </Grid>
                  <Grid>
                    {{
                  IID: <Typography style={{
                    fontSize: 18,
                    fontStyle: "italic"
                  }}>
                            {t("home.IID")}
                          </Typography>,
                  PAM: <Typography style={{
                    fontSize: 18,
                    fontStyle: "italic"
                  }}>
                            {t("home.PAM")}
                          </Typography>,
                  ISA: <Typography style={{
                    fontSize: 18,
                    fontStyle: "italic"
                  }}>
                            {t("home.ISA")}
                          </Typography>
                }[device.unitType]}
                  </Grid>
                </Grid>
              </Grid>
            </Grid>)}
        </Carousel> : <Grid container style={{
        marginTop: 20
      }} sx={{
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center"
      }}>
          {{
          FC100: <Grid>
                  <CustomButton component={Link} href={t("home.FC100UserGuide")} target="_blank" rel="noopener noreferrer" size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<PictureAsPdfIcon style={{
              fontSize: "1.2em",
              color: "#d1495b"
            }} />} style={{
              width: 200,
              height: 36
            }}>
                    FC100 {t("home.userGuide")}
                  </CustomButton>
                </Grid>,
          FI100: <Grid>
                  <CustomButton component={Link} href={t("home.FC100UserGuide")} target="_blank" rel="noopener noreferrer" size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<PictureAsPdfIcon style={{
              fontSize: "1.2em",
              color: "#d1495b"
            }} />} style={{
              width: 200,
              height: 36
            }}>
                    FI100 {t("home.userGuide")}
                  </CustomButton>
                </Grid>,
          L250: <Grid>
                  <CustomButton component={Link} href={t("home.L250UserGuide")} target="_blank" rel="noopener noreferrer" size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<PictureAsPdfIcon style={{
              fontSize: "1.2em",
              color: "#d1495b"
            }} />} style={{
              width: 200,
              height: 36
            }}>
                    L250 {t("home.userGuide")}
                  </CustomButton>
                </Grid>,
          BLE: <Grid>
                  <CustomButton component={Link} href={t("home.L250UserGuide")} target="_blank" rel="noopener noreferrer" size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<PictureAsPdfIcon style={{
              fontSize: "1.2em",
              color: "#d1495b"
            }} />} style={{
              width: 200,
              height: 36
            }}>
                    L250 {t("home.userGuide")}
                  </CustomButton>
                </Grid>,
          PAM: <Grid>
                  <CustomButton component={Link} href={t("home.PAMUserGuide")} target="_blank" rel="noopener noreferrer" size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<PictureAsPdfIcon style={{
              fontSize: "1.2em",
              color: "#d1495b"
            }} />} style={{
              width: 200,
              height: 36
            }}>
                    PAM {t("home.userGuide")}
                  </CustomButton>
                </Grid>,
          ISA: <Grid>
                  <CustomButton component={Link} href={t("home.ISAUserGuide")} target="_blank" rel="noopener noreferrer" size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<PictureAsPdfIcon style={{
              fontSize: "1.2em",
              color: "#d1495b"
            }} />} style={{
              width: 200,
              height: 36
            }}>
                    ISA {t("home.userGuide")}
                  </CustomButton>
                </Grid>,
          "ISA,": <Grid>
                  <CustomButton component={Link} href={t("home.ISAUserGuide")} target="_blank" rel="noopener noreferrer" size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<PictureAsPdfIcon style={{
              fontSize: "1.2em",
              color: "#d1495b"
            }} />} style={{
              width: 200,
              height: 36
            }}>
                    ISA {t("home.userGuide")}
                  </CustomButton>
                </Grid>
        }[selectedDevice]}

          <Grid>
            {isMobile && <CustomButton component={Link} size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<PictureAsPdfIcon style={{
            fontSize: "1.2dm",
            color: "#d1495b"
          }} />} style={{
            width: 200,
            height: 36
          }} onClick={() => {
            GetTemplateFileByDescription(user.languageID, "Tips_and_Care").then(document => {
              if (document.fileBase64Value) utilities.handlePDFDownload(document.fileBase64Value, "Tips and Care.pdf");else toast.error("Error downloading file.");
            }).catch(error => {
              console.error(error);
              toast.error("Error downloading file.");
            });
          }}>
                {t("home.tipsAndCare")}
              </CustomButton>}
            {!isMobile && <CustomButton component={Link} size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<PictureAsPdfIcon style={{
            fontSize: "1.2dm",
            color: "#d1495b"
          }} />} style={{
            width: 200,
            height: 36
          }} onClick={() => {
            GetTemplateFileByDescription(user.languageID, "Tips_and_Care").then(document => {
              if (document.fileBase64Value) utilities.handlePDFOpen(document.fileBase64Value);else toast.error("Error downloading file.");
            }).catch(error => {
              console.error(error);
              toast.error("Error downloading file.");
            });
          }}>
                {t("home.tipsAndCare")}
              </CustomButton>}
            <CustomButton component={RouterLink} to="resources" size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<VideoLibraryIcon style={{
            fontSize: "1.2em",
            color: "#76bc21"
          }} />} style={{
            width: 200,
            height: 36
          }} onClick={() => {
            updateSelectedNav("/resources");
          }}>
              {t("home.training")}
            </CustomButton>
          </Grid>
          <Grid>
            <CustomButton component={RouterLink} to="resources" size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<VideoLibraryIcon style={{
            fontSize: "1.2em",
            color: "#76bc21"
          }} />} style={{
            width: 200,
            height: 36
          }} onClick={() => {
            updateSelectedNav("/resources");
          }}>
              {t("home.troubleshooting")}
            </CustomButton>
          </Grid>
        </Grid>}
    </>
  
    </StyledRoot>;
}
DevicesCard.propTypes = {
  devices: PropTypes.array,
  carouselIndex: PropTypes.number.isRequired,
  selectedDevice: PropTypes.string,
  onDeviceChange: PropTypes.func.isRequired,
  activeMenu: PropTypes.bool.isRequired,
  updateSelectedNav: PropTypes.func.isRequired,
  device: PropTypes.array,
  deviceType: PropTypes.string
};
export default DevicesCard;

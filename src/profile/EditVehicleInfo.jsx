import React, { useEffect, useRef, useState } from "react";
import { styled } from "@mui/material/styles";
import Cookies from "universal-cookie";
import { toast } from "react-toastify";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";
import { saveVehicle } from "../_redux/actions/vehicleActions";
import { langConversionHelper } from "@/_helpers";
// import { profileEditType } from '../_helpers/langConversionHelper';
// import { profileConversion, translateProfileKey } from '../_helpers/langConversionHelper';
import EditVIN from "./vehicleEdits/EditVIN";
import EditLicensePlate from "./vehicleEdits/EditLicensePlate";
import EditPushStart from "./vehicleEdits/EditPushStart";
import EditRemoteStart from "./vehicleEdits/EditRemoteStart";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";
import { styledSlots, resolveStyledSlots } from "../_helpers/styledSlots";
const CustomButton = styled(Button)(({
  theme
}) => styledSlots(resolveStyledSlots({
  root: {
    minWidth: 10,
    borderRadius: 5,
    backgroundColor: "#d1495b",
    color: "#fff",
    "&:hover": {
      backgroundColor: "#d1495b"
    }
  }
}, theme)));
const BlueTextTypography = styled(Typography)(({
  theme
}) => styledSlots(resolveStyledSlots({
  root: {
    fontSize: 20,
    color: "#00798c",
    fontWeight: 600
  }
}, theme)));
const componentStyles = theme => ({
  root: {
    flexGrow: 1,
    [theme.breakpoints.up("md")]: {
      padding: theme.spacing(4)
    },
    [theme.breakpoints.down("md")]: {
      padding: theme.spacing(2)
    }
  },
  paper: {
    maxWidth: 450,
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
function EditVehicleInformation({
  vehicle,
  carouselIndex,
  editItem,
  editCancel,
  saveVehicle,
  setEditItem
}) {
  const {
    t,
    i18n
  } = useTranslation();
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const [submitting, setSubmitting] = useState(false);
  const [languageConvert, setLanguageConvert] = useState(editItem);
  const [baseEnglishKey, setBaseEnglishKey] = useState(null);
  const handleVehicleUpdate = newVehicle => {
    setSubmitting(true);
    let id = newVehicle.vehicleId;
    let vehicleParams = {
      ...newVehicle,
      userId: user.userId
    };
    saveVehicle(id, vehicleParams).then(() => {
      toast.success(t("profile.updateComplete"));
    }).catch(error => {
      toast.error(t("notifications.updateFailed") + " " + error);
    }).finally(() => {
      setSubmitting(false);
      editCancel("refresh");
    });
  };
  const didMountRef = useRef(false);
  // useEffect(() => {
  //   if (!didMountRef.current) {
  //     didMountRef.current = true;
  //     return;
  //   }

  //   if (!editItem) return;

  //   const profileEditType = [
  //     { en: "Name", es: "Nombre" },
  //     { en: "Email", es: "Correo Electrónico" },
  //     { en: "Password", es: "Contraseña" },
  //     { en: "Phone", es: "Teléfono" },
  //     { en: "Emergency Contact", es: "Contacto de Emergencia" },
  //     { en: "Preferences", es: "Preferencias" },
  //     { en: "Language", es: "Idioma" },
  //     { en: "Birthday", es: "Cumpleaños" },
  //     { en: "Address", es: "Dirección" },
  //     { en: "State ID", es: "ID del Estado" },
  //     { en: "VIN", es: "VIN" },
  //     { en: "License Plate", es: "Matrícula" },
  //     { en: "Push Button Start", es: "Encendido por Botón" },
  //     { en: "Remote Start", es: "Inicio Remoto" },
  //   ];

  //   let englishKeyToUse = baseEnglishKey;

  //   // If baseEnglishKey is not set, find and set it now
  //   if (!baseEnglishKey) {
  //     const matchedObj = profileEditType.find(obj =>
  //       Object.values(obj).includes(editItem)
  //     );
  //     englishKeyToUse = matchedObj ? matchedObj.en : editItem;
  //     setBaseEnglishKey(englishKeyToUse);
  //   }

  //   // Use englishKeyToUse to translate immediately
  //   const matchedObj = profileEditType.find(obj => obj.en === englishKeyToUse);
  //   const translated = matchedObj ? (matchedObj[i18n.language] || englishKeyToUse) : englishKeyToUse;

  //   setLanguageConvert(translated);
  //   setEditItem(englishKeyToUse);

  // }, [i18n.language, editItem, baseEnglishKey]);

  // useEffect(() => {
  //   if (!didMountRef.current) {
  //     didMountRef.current = true;
  //     return;
  //   }

  //   if (!editItem) return;

  //   let englishKeyToUse = baseEnglishKey;

  //   if (!baseEnglishKey) {
  //     englishKeyToUse = langConversionHelper.profileConversion2(editItem, i18n.language);
  //     setBaseEnglishKey(englishKeyToUse);
  //   }

  //   const translated = langConversionHelper.translateProfileKey(englishKeyToUse, i18n.language);

  //   setLanguageConvert(translated);
  //   setEditItem(englishKeyToUse);
  // }, [i18n.language, editItem, baseEnglishKey]);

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
  const handleLocalSubmit = status => {
    setSubmitting(status);
  };
  return <StyledRoot>
    <div className={"root"}>
      <Grid container sx={{
        flexDirection: "row",
        justifyContent: "center"
      }}>
        <Grid>
          <Paper className={"paper"} elevation={2}>
            <Grid container spacing={1} sx={{
              flexDirection: "column"
            }}>
              <Grid>
                <Grid container sx={{
                  flexDirection: "row"
                }}>
                  <Grid size={{
                    xs: 10
                  }}>
                    <BlueTextTypography>
                      {t("profile.update")} {languageConvert}
                    </BlueTextTypography>
                  </Grid>
                  <Grid style={{
                    textAlign: "right"
                  }} size={{
                    xs: 2
                  }}>
                    <CustomButton disabled={submitting} variant="contained" startIcon={<CloseIcon style={{
                      fontSize: "1.5em",
                      marginLeft: 13
                    }} />} style={{
                      width: 36,
                      height: 36
                    }} onClick={() => editCancel()} />
                  </Grid>
                </Grid>
              </Grid>
              {{
                VIN: <EditVIN vehicle={vehicle} carouselIndex={carouselIndex} saveUpdates={handleVehicleUpdate} submitting={submitting} localSubmit={handleLocalSubmit} />,
                "License Plate": <EditLicensePlate vehicle={vehicle} carouselIndex={carouselIndex} saveUpdates={handleVehicleUpdate} submitting={submitting} />,
                "Push Button Start": <EditPushStart vehicle={vehicle} carouselIndex={carouselIndex} saveUpdates={handleVehicleUpdate} submitting={submitting} />,
                "Remote Start": <EditRemoteStart vehicle={vehicle} carouselIndex={carouselIndex} saveUpdates={handleVehicleUpdate} submitting={submitting} />
              }[langConversionHelper.profileConversion(editItem, i18n.language)]}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </div>
  
    </StyledRoot>;
}
EditVehicleInformation.propTypes = {
  vehicle: PropTypes.array.isRequired,
  editItem: PropTypes.string.isRequired,
  editCancel: PropTypes.func.isRequired,
  saveVehicle: PropTypes.func.isRequired,
  carouselIndex: PropTypes.number,
  setEditItem: PropTypes.func
};
function mapStateToProps(state) {
  return {
    vehicle: state.vehicle
  };
}
const mapDispatchToProps = {
  saveVehicle
};
export default connect(mapStateToProps, mapDispatchToProps)(EditVehicleInformation);

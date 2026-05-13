import React from "react";
import { useForm } from "react-hook-form";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { toast } from "react-toastify";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { SquareButtonSmall } from "../../_helpers/customMUI";
import { LifeSafer } from "@/_helpers/BrandConstants";
import { enrolleeService } from "@/_services";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import SendIcon from "@mui/icons-material/Send";

const CodeInput = ({
  profile,
  submitting,
  setSubmitting,
  setStep,
  handleProfileUpdate,
  setDeviceTypeLists,
  setSelectedDeviceType,
}) => {
  const cookies = new Cookies();
  const { t } = useTranslation();
  const { register, errors, handleSubmit } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      enrollmentCode: profile[0].enrollmentCode,
    },
  });
  const brand = cookies.get("lsEnrollmentReferral") || LifeSafer;

  const handleSkip = () => {
    setSubmitting(true);
    setStep(2);
    setSubmitting(false);
  };

  const onSubmit = (data) => {
    setSubmitting(false);
    let nextStep = 3; //skip step 2 (state select)
    enrolleeService
      .validateCode(data.enrollmentCode, brand)
      .then((user) => {
        if (Object.entries(user).length === 0) {
          badCall();
        } else {
          // Convert Device Types & Program Types to an array
          let updatedData = {
            DeviceTypes: user.deviceTypes.split(","),
            ProgramTypes: user.programTypes.split(","),
          };
          setDeviceTypeLists(updatedData?.DeviceTypes)
          cookies.set("lifesaferInstallApt", updatedData, {
            path: "/",
            sameSite: "strict",
          });
          if (updatedData.DeviceTypes.length === 1) {
            nextStep = 4; //if only one device, skip step 3 too
            checkDeviceType(updatedData.DeviceTypes[0]);
          }

          //save the enrollment code to the client's profile
          // updateProfile(user.enrollmentCodeId, updatedData);
          updateProfile(user.enrollmentCodeId);

          setStep(nextStep);
          setSubmitting(false);
        }
      })
      .catch(() => {
        badCall();
      });
  };

  const checkDeviceType = (deviceType) => {
    let clientTypeId = 1;
    if (deviceType === "IID" || deviceType === "Interlock") {
      clientTypeId = 1;
    } else if (deviceType === "PAM" || deviceType === "Portable") {
      clientTypeId = 5;
    } else if (deviceType === "ISA" || deviceType === "Speed") {
      clientTypeId = 6;
    }

    setSelectedDeviceType(clientTypeId);
  };

  const updateProfile = (enrollmentCodeId) => {
    // let clientTypeId = 1; //interlock
    // commented for now
    // if (infoFromCode.DeviceTypes.length === 1) {
    //   if (
    //     infoFromCode.DeviceTypes[0] === "IID" ||
    //     infoFromCode.DeviceTypes[0] === "Interlock"
    //   ) {
    //     clientTypeId = 1;
    //   } else if (
    //     infoFromCode.DeviceTypes[0] === "PAM" ||
    //     infoFromCode.DeviceTypes[0] === "Portable"
    //   ) {
    //     clientTypeId = 5;
    //   } else if (
    //     infoFromCode.DeviceTypes[0] === "ISA" ||
    //     infoFromCode.DeviceTypes[0] === "Speed"
    //   ){
    //     clientTypeId = 6;
    //   }
    // } 
    let data = {
      enrollmentCodeID: enrollmentCodeId,
      // clientTypeID: clientTypeId,
    };
    let newData = {
      ...profile[0],
      ...data,
    };

    handleProfileUpdate(newData);
  };

  const badCall = () => {
    toast.error(t("appointments.installCodeInputInvalid"));
    setSubmitting(false);
  };

  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)}>
      <Grid
        container
        direction="column"
        justifyContent="space-around"
        alignItems="center"
      >
        <Grid item>
          <TextField
            variant="outlined"
            margin="normal"
            id="enrollmentCode"
            size="small"
            label={t("appointments.installCodeInputLabel")}
            placeholder={t("appointments.installCodeInputLabel")}
            name="enrollmentCode"
            error={!!errors.enrollmentCode}
            helperText={
              errors.enrollmentCode ? errors.enrollmentCode.message : ""
            }
            autoFocus
            disabled={submitting}
            inputRef={register({
              required: {
                value: true,
                message: t("appointments.installCodeInputRequired"),
              },
              pattern: {
                value: /^[A-Za-z0-9]+$/i,
                message: t("appointments.installCodeInputInvalid"),
              },
            })}
            InputProps={{
              style: {
                paddingRight: 0,
              },
              startAdornment: (
                <LockOutlinedIcon
                  className="inputIco"
                  //style={{ color: brandColors[brand].primary }}
                />
              ),
              endAdornment: (
                <SquareButtonSmall
                  type="submit"
                  size="small"
                  variant="contained"
                  color="primary"
                  disabled={submitting}
                >
                  <SendIcon />
                </SquareButtonSmall>
              ),
            }}
          />
        </Grid>
        <Grid item>
          <div style={{ padding: 10 }}></div>
          <Typography>
            {t("appointments.installNoCode")}
            <Link onClick={() => handleSkip()} style={{ fontWeight: 600 }}>
              {t("appointments.installStep3ButtonLabel")}
            </Link>
          </Typography>
        </Grid>
      </Grid>
    </form>
  );
};

CodeInput.propTypes = {
  profile: PropTypes.array.isRequired,
  submitting: PropTypes.bool.isRequired,
  setSubmitting: PropTypes.func.isRequired,
  setStep: PropTypes.func.isRequired,
  handleProfileUpdate: PropTypes.func.isRequired,
  setDeviceTypeLists: PropTypes.func,
  setSelectedDeviceType:PropTypes.func,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
  };
}

const mapDispatchToProps = {};

export default connect(mapStateToProps, mapDispatchToProps)(CodeInput);

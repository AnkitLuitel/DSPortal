import React, { useState } from "react";
import { useForm } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";

import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

const LossProtection = ({ onNext }) => {
  const [checked, setChecked] = useState(true);
  const { t } = useTranslation();
  const clientData = JSON.parse(sessionStorage.getItem("clientData")) || {};

  const handleChange = (event) => {
    setChecked(event.target.checked);
  };

  const { handleSubmit } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      protectionPlan: true,
    },
  });

  const onSubmit = () => {
    const newData = { protectionPlan: checked };
    const updatedClientData = { ...clientData, ...newData };
    sessionStorage.setItem("clientData", JSON.stringify(updatedClientData));
    onNext();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Grid container direction="column" alignItems="center" sx={{ pt: 1 }}>
        <Grid
          container
          direction="row"
        >
          <Grid item sx={{ pl: 2, border: "2px solid #bbb", borderRadius: 1 }}>
            <FormControlLabel
              control={
                <Checkbox
                  size="large"
                  checked={checked}
                  onChange={handleChange}
                  icon={<VerifiedUserOutlinedIcon />}
                  checkedIcon={<VerifiedUserIcon />}
                  sx={{
                    "&.Mui-checked": { color: "#76BC21" },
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

          <Grid
            container
            alignItems="end"
            justifyContent="end"
            direction="column"
            sx={{ mt: 2 }}
          >
            <Grid item>
              <Button
                type="submit"
                size="small"
                variant="contained"
                color="primary"
                sx={{ height: 35, width: "90px" }}
                endIcon={<ChevronRightIcon />}
              >
                {t('buttons.nextButton')}
              </Button>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </form>
  );
};

LossProtection.propTypes = {
  onNext: PropTypes.func.isRequired,
};

export default LossProtection;

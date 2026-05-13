import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import makeStyles from "@mui/styles/makeStyles";
import { useTranslation } from "react-i18next";

const useStyles = makeStyles(() => ({
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
}));

const UploadStatusInfo = () => {
  const classes = useStyles();
  const { t } = useTranslation();

  return (
    <Box maxWidth={420} mx="auto" sx={{ mt: 2 }}>
      <Grid>
        <Typography
          className={classes.cardHeader}
          style={{
            fontSize: 24,
            fontWeight: "bold",
            textAlign: "left",
          }}
        >
          {t('quote.transparentPricingSupport')}
        </Typography>
        <Typography
          sx={{
            fontSize: "16px",
            mt: 1,
          }}
        >
          {t('quote.uploadStatusDescription')}
        </Typography>
      </Grid>
      <Paper
        elevation={0}
        sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: 1.5,
          p: 1,
          borderRadius: 2,
          backgroundColor: "#E9F3FF",
          mt: 4,
        }}
      >
        <CheckCircleOutlineIcon
          sx={{ color: "success.main", fontSize: 26, mt: "2px" }}
        />
        <Typography
          sx={{
            fontSize: "18px",
          }}
        >
          {t('quote.uploadStatusDescription2')}
        </Typography>
      </Paper>
    </Box>
  );
};

export default UploadStatusInfo;

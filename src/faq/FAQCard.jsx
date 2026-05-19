import React from "react";
import { styled } from "@mui/material/styles";
import faqData from "./FAQDataEn";
import faqDataAU from "./FAQDataAUEn";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router-dom";
import { Tooltip } from "@mui/material";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import InfoIcon from "@mui/icons-material/Info";
import { CustomHomeButton } from "../_helpers/customMUI";
const pseudoRandomQuestion = max => {
  let date = new Date();
  return Math.floor(date.getMinutes() / 60 * max);
};
const componentStyles = theme => ({
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600
  },
  labelTypo: {
    fontSize: 20,
    textDecoration: "underline",
    marginTop: 0,
    marginBottom: 2
  },
  qaLead: {
    fontSize: 16,
    fontWeight: 600
  },
  qaTypo: {
    fontSize: 16
  },
  customIcon: {
    color: "#1c355e",
    height: 200,
    width: 200,
    opacity: 0.1
  },
  FAQLink: {
    textDecoration: "none",
    color: "black"
  },
  cardSpace: {
    [theme.breakpoints.up("sm")]: {
      margin: 24
    },
    [theme.breakpoints.down("sm")]: {
      marginBottom: 24
    }
  },
  paper: {
    padding: theme.spacing(2),
    textAlign: "left",
    height: 280,
    width: 320
  },
  faqText: {
    marginTop: -200,
    transform: "translate(0%, 0%)",
    overflow: "hidden",
    fontSize: "0.875rem",
    textAlign: "center",
    "&::before": {
      content: '""',
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      opacity: 0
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
let FAQCard = () => {
  const {
    t
  } = useTranslation();
  const countryCode = sessionStorage.getItem("LSCountryCode");
  let randomQuestionIndex;
  let randomQuestion;
  let faqDataArray;
  if (countryCode === 'AU') {
    randomQuestionIndex = pseudoRandomQuestion(faqDataAU.length);
    randomQuestion = faqDataAU[randomQuestionIndex];
    faqDataArray = 'faqDataAU';
  } else {
    randomQuestionIndex = pseudoRandomQuestion(faqData.length);
    randomQuestion = faqData[randomQuestionIndex];
    faqDataArray = 'faqData';
  }
  return <StyledRoot>
    <div>
      <Grid className={"cardSpace"}>
        <Paper className={"paper"} elevation={2}>
          <Grid container sx={{
            flexDirection: "column"
          }}>
            <Grid>
              <Typography className={"cardHeader"}>
                {t("home.frequentlyAskedQuestions")}
              </Typography>
            </Grid>
            <Grid style={{
              marginTop: 0,
              textAlign: "center"
            }}>
              <InfoIcon className={"customIcon"} />
              <Tooltip title="Click to read more" placement="top" arrow>
                <RouterLink to={{
                  pathname: `/faq/${randomQuestion.id}`
                }} className={"FAQLink"}>
                  <div className={"faqText"}>
                    <p className={"labelTypo"}>{t("faqs.tipOfTheDay")}</p>
                    <p style={{
                      marginBottom: 0
                    }}>
                      <span className={"qaLead"}>Q:</span>
                      <span className={"qaTypo"}>
                        {" "}
                        {t(`faqs.${faqDataArray}.${randomQuestion.id}.question`)}
                      </span>
                    </p>
                    <p style={{
                      marginTop: 0,
                      marginBottom: 0
                    }}>
                      <span className={"qaLead"}>A:</span>
                      <span className={"qaTypo"}>
                        {" "}
                        {t(`faqs.${faqDataArray}.${randomQuestion.id}.answer`).slice(0, 60) + "..."}
                      </span>
                    </p>
                  </div>
                </RouterLink>
              </Tooltip>
              <RouterLink to={{
                pathname: "faq"
              }}>
                <CustomHomeButton>{t("faqs.button")}</CustomHomeButton>
              </RouterLink>
            </Grid>
          </Grid>
        </Paper>
      </Grid>
    </div>
  
    </StyledRoot>;
};
export default FAQCard;

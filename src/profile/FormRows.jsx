import React from "react";
import { styled } from "@mui/material/styles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { styledSlots, resolveStyledSlots } from "../_helpers/styledSlots";
const CustomButton = styled(Button)(({
  theme
}) => styledSlots(resolveStyledSlots({
  root: {
    minWidth: 10,
    borderRadius: 45
  }
}, theme)));
const componentStyles = theme => ({
  hideSmItem: {
    [theme.breakpoints.down('sm')]: {
      display: "none"
    }
  },
  showXsItem: {
    [theme.breakpoints.up("sm")]: {
      display: "none"
    },
    [theme.breakpoints.down('sm')]: {
      fontSize: 12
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
const FormRows = ({
  items,
  editClick
}) => items.map(({
  label,
  info,
  info2,
  editable
}, i) => {
  return <StyledRoot key={i}>
      <Grid style={{
      padding: 0
    }} size={{
      xs: 12
    }}>
        <Grid container style={{
        minHeight: 56
      }} size={{
        xs: 12
      }} sx={{
        alignItems: "center"
      }}>
          <Grid className={"hideSmItem"} size={{
          xs: 4
        }}>
            <Typography style={{
            fontWeight: 600
          }}>
              {label === undefined ? "" : label}
            </Typography>
          </Grid>
          <Grid className={"showXsItem"} size={{
          xs: 10
        }}>
            <Typography style={{
            fontWeight: 600
          }}>{label}</Typography>
            <Typography noWrap className={"showXsItem"}>
              {info}
            </Typography>
            {info2 === "" ? "" : <Typography noWrap className={"showXsItem"}>
                {info2}
              </Typography>}
          </Grid>
          <Grid className={"hideSmItem"} size={{
          xs: 6
        }}>
            <Typography noWrap>{info}</Typography>
            {info2 === "" ? "" : <Typography noWrap>{info2}</Typography>}
          </Grid>
          <Grid style={{
          textAlign: "right"
        }} size={{
          xs: 2
        }}>
            {editable === false ? "" : <CustomButton variant="contained" color="secondary" startIcon={<ArrowForwardIosIcon style={{
            fontSize: "1.5em",
            marginLeft: 15
          }} />} style={{
            width: 36,
            height: 36
          }} onClick={() => editClick(label)} />}
          </Grid>
        </Grid>
        <Divider style={{
        backgroundColor: "rgba(28,53,94,0.5)"
      }} />
      </Grid>
    
    </StyledRoot>;
});
export default FormRows;

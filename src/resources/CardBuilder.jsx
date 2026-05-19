import React from "react";
import { styled } from "@mui/material/styles";
import PropTypes from "prop-types";
import ReactPlayer from "react-player/youtube";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
const componentStyles = theme => ({
  paper: {
    padding: theme.spacing(2),
    textAlign: "left",
    height: 360,
    width: 320
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20
  },
  cardSpace: {
    [theme.breakpoints.up("sm")]: {
      margin: 24
    },
    [theme.breakpoints.down('sm')]: {
      marginBottom: 24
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
function CardBuilder({
  videoItems
}) {
  return <StyledRoot>
    <>
      {videoItems.map((videoItem, index) => {
        return <Grid key={index} className={"cardSpace"}>
            <Paper className={"paper"} elevation={2}>
              <Grid container sx={{
              flexDirection: "column"
            }}>
                <Grid>
                  <Typography className={"cardHeader"} style={videoItem.cardTitle.length > 27 ? {
                  fontSize: 19
                } : {}}>
                    {videoItem.cardTitle}
                  </Typography>
                </Grid>
                <Grid style={{
                paddingTop: 10,
                paddingBottom: 10
              }}>
                  <ReactPlayer className="reactPlayer" url={videoItem.videoURL} width={290} height={200} controls={true} />
                </Grid>
                <Grid>
                  <Typography>{videoItem.description}</Typography>
                </Grid>
              </Grid>
            </Paper>
          </Grid>;
      })}
    </>
  
    </StyledRoot>;
}
CardBuilder.propTypes = {
  videoItems: PropTypes.array.isRequired,
  map: PropTypes.func
};
export default CardBuilder;

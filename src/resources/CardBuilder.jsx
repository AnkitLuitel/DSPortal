import React from "react";
import PropTypes from "prop-types";
import ReactPlayer from "react-player/youtube";

import makeStyles from '@mui/styles/makeStyles';
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

const useStyles = makeStyles((theme) => ({
  paper: {
    padding: theme.spacing(2),
    textAlign: "left",
    height: 360,
    width: 320,
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
  },
  cardSpace: {
    [theme.breakpoints.up("sm")]: {
      margin: 24,
    },
    [theme.breakpoints.down('sm')]: {
      marginBottom: 24,
    },
  },
}));

function CardBuilder({ videoItems }) {
  const classes = useStyles();

  return (
    <>
      {videoItems.map((videoItem, index) => {
        return (
          <Grid item key={index} className={classes.cardSpace}>
            <Paper className={classes.paper} elevation={2}>
              <Grid container direction="column">
                <Grid item>
                  <Typography
                    className={classes.cardHeader}
                    style={
                      videoItem.cardTitle.length > 27 ? { fontSize: 19 } : {}
                    }
                  >
                    {videoItem.cardTitle}
                  </Typography>
                </Grid>
                <Grid item style={{ paddingTop: 10, paddingBottom: 10 }}>
                  <ReactPlayer
                    className="reactPlayer"
                    url={videoItem.videoURL}
                    width={290}
                    height={200}
                    controls={true}
                  />
                </Grid>
                <Grid item>
                  <Typography>{videoItem.description}</Typography>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        );
      })}
    </>
  );
}

CardBuilder.propTypes = {
  videoItems: PropTypes.array.isRequired,
  map: PropTypes.func,
};

export default CardBuilder;
